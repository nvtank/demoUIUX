import pg from 'pg';
export const db = new pg.Pool({connectionString:process.env.DATABASE_URL,max:Number(process.env.PGPOOL_MAX??10)});
db.on('error',(error)=>console.error('Database connection interrupted',error.name));
export async function tx<T>(work:(client:pg.PoolClient)=>Promise<T>) {
 const client=await db.connect();
 const onErr=(error:Error)=>console.error('Database client error',error.name);
 client.on('error',onErr);
 try { await client.query('BEGIN'); const value=await work(client); await client.query('COMMIT'); return value; }
 catch(error){try{await client.query('ROLLBACK')}catch{}throw error}
 finally {client.off('error',onErr);client.release()}
}
export function fail(status:number,message:string):never { throw Object.assign(new Error(message),{status}) }
declare global { namespace Express { interface Request { user:{id:number;role:string} } } }

