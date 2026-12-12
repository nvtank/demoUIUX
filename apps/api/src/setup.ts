import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import {db,tx} from './db.js';
const root=path.resolve(process.env.DB_FILES??'../../database');
try {
 await tx(async c=>{
 await c.query('SELECT pg_advisory_xact_lock(5204801)');
 await c.query('CREATE TABLE IF NOT EXISTS schema_migrations(name text PRIMARY KEY,applied_at timestamptz DEFAULT now())');
 for(const file of (await fs.readdir(path.join(root,'migrations'))).filter(n=>n.endsWith('.sql')).sort()){
 if((await c.query('SELECT 1 FROM schema_migrations WHERE name=$1',[file])).rowCount)continue;
 await c.query((await fs.readFile(path.join(root,'migrations',file),'utf8')).replace(/^\uFEFF/,''));
 await c.query('INSERT INTO schema_migrations(name) VALUES($1)',[file]);
 }
 });
 if(process.argv.includes('--seed')){
 if(process.env.NODE_ENV==='production'||process.env.DEMO_MODE!=='true')throw Error('Demo seed disabled');
 const password=process.env.DEMO_PASSWORD;if(!password||password.length<8)throw Error('Set DEMO_PASSWORD (8+ characters)');
 await tx(async c=>{
 await c.query('SELECT pg_advisory_xact_lock(5204802)');
 await c.query('CREATE TABLE IF NOT EXISTS demo_seeds(version int PRIMARY KEY)');
   if(!(await c.query('SELECT 1 FROM demo_seeds WHERE version=1')).rowCount){
    for(const [role,name,phone] of [['user','Nguyễn Thái Sơn','0912345678'],['shipper','Trần Minh Hải','0912345679'],['admin','Lê Minh Anh','0912345680']]){
     const {rows:[u]}=await c.query('INSERT INTO users(email,name,phone,password_hash,role,approved,online,demo) VALUES($1,$2,$3,$4,$5,true,$6,true) RETURNING id',[role+'@ecoloop.demo',name,phone,await bcrypt.hash(password,12),role,role==='shipper']);
     await c.query('INSERT INTO wallets(user_id,balance) VALUES($1,$2)',[u.id,role==='user'?2450:0]);
    }
    await c.query((await fs.readFile(path.join(root,'seeds','001_demo.sql'),'utf8')).replace(/^\uFEFF/,''));
    await c.query('INSERT INTO demo_seeds VALUES(1)');
   }
   if(!(await c.query('SELECT 1 FROM demo_seeds WHERE version=2')).rowCount){
    await c.query((await fs.readFile(path.join(root,'seeds','002_admin.sql'),'utf8')).replace(/^\uFEFF/,''));
    await c.query('INSERT INTO demo_seeds VALUES(2)');
   }
   if(!(await c.query('SELECT 1 FROM demo_seeds WHERE version=3')).rowCount){
    await c.query('INSERT INTO iot_devices(station_id) SELECT id FROM stations ON CONFLICT DO NOTHING');
    await c.query('INSERT INTO iot_readings(device_id,fill_level,battery,temperature) SELECT d.id,s.fill_level,s.battery,s.temperature FROM iot_devices d JOIN stations s ON d.station_id=s.id');
    await c.query('INSERT INTO demo_seeds VALUES(3)');
   }
  });
 }
} finally {await db.end()}


