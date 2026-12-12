import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as wait } from "node:timers/promises";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
async function port() {
  const tcp = createServer();
  tcp.listen(0, "127.0.0.1");
  await once(tcp, "listening");
  const number = tcp.address().port;
  await new Promise((r) => tcp.close(r));
  return number;
}
export async function fixture(t, {postgres=false}={}) {
  const dataDir = await mkdtemp(join(tmpdir(), "ecoloop-test-"));
  const portDb = await port(),
    portApi = await port();
  const password = "Demo-" + randomBytes(8).toString("hex");
  const env = {
    ...process.env,
    NODE_ENV: "test",
    PGPOOL_MAX: "1",
    DEMO_MODE: "true",
    DEMO_PASSWORD: password,
    DB_FILES: join(root, "database"),
    JWT_SECRET: randomBytes(32).toString("hex"),
    DATABASE_URL:
      "postgres://postgres:postgres@127.0.0.1:" + portDb + "/postgres",
    PORT: String(portApi),
  };
  // Prisma's native engine uses the real PostgreSQL wire protocol.
  // Bind only to loopback, allocate a random port and never touch a developer database.
  if(postgres){
    const secret=randomBytes(24).toString('hex');
    const docker=(...args)=>execFileSync('docker',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
    const cid=docker('run','-d','--rm','-e','POSTGRES_PASSWORD='+secret,'-p','127.0.0.1::5432','postgres:16-alpine');
    t.after(()=>{docker('stop','-t','2',cid)});
    const port=docker('port',cid,'5432/tcp').split(':').at(-1);
    env.DATABASE_URL='postgres://postgres:'+secret+'@127.0.0.1:'+port+'/postgres';
    for(let i=0;i<100;i++){
      try{docker('exec',cid,'pg_isready','-h','127.0.0.1','-U','postgres');break}
      catch{if(i===99)throw Error('PostgreSQL startup timeout');await wait(250)}
    }
  }
  let embedded,
    socket,
    child,
    logs = "";
  function node(entry, args = []) {
    const p = spawn(
      process.execPath,
      [join(root, "apps/api/dist", entry + ".js"), ...args],
      { env, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] },
    );
    p.stdout.on("data", (d) => {
      logs += d;
    });
    p.stderr.on("data", (d) => {
      logs += d;
      if (process.env.TEST_DEBUG) process.stderr.write(d);
    });
    return p;
  }
  async function stop() {
    if (child && child.exitCode === null && child.signalCode === null) {
      const exit = once(child, "exit");
      child.kill();
      await exit;
    }
    child = undefined;
    if (socket) {
      await socket.stop();
      socket = undefined;
    }
    if (embedded) {
      await embedded.close();
      embedded = undefined;
    }
  }
  t.after(async () => {
    await stop();
    await rm(dataDir, { recursive: true, force: true });
  });
  async function start() {
    if(!postgres){
    embedded = await PGlite.create(dataDir);
    socket = new PGLiteSocketServer({
      db: embedded,
      host: "127.0.0.1",
      port: portDb,
      maxConnections: 20,
    });
    await socket.start();
    }
    const setup = node("setup", ["--seed"]);
    const [code] = await once(setup, "exit");
    if (code !== 0) throw Error("Migration/seed failed: " + logs.slice(-5000));
    child = node("server");
    for (let i = 0; i < 160; i++) {
      if (child.exitCode !== null)
        throw Error("API exited: " + logs.slice(-5000));
      try {
        if ((await fetch("http://127.0.0.1:" + portApi + "/health")).ok) return;
      } catch {}
      await wait(50);
    }
    throw Error("API health timeout: " + logs.slice(-5000));
  }
  await start();
  async function request(path, session, method = "GET", body) {
    const r = await fetch("http://127.0.0.1:" + portApi + "/api" + path, {
      method,
      headers: {
        "content-type": "application/json",
        ...(session ? { authorization: "Bearer " + session.token } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const value = await r.json();
    return { status: r.status, value };
  }
  return {
    password,
    request,
    restart: async () => {
      await stop();
      await start();
    },
    diagnostics: () => logs,
  };
}
