import express from 'express';
import {waste} from './waste.js';
import {operations} from './operations.js';
import {spec} from './openapi.js';
import type {Response, Request} from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {household} from './household.js';
import {z,ZodError} from 'zod';
import {db,tx,fail} from './db.js';
import {workflow} from './workflow.js';
import {commerce} from './commerce.js';
import {account} from './account.js';
import admin from './admin.js';
const secret=z.string().min(32).parse(process.env.JWT_SECRET);
const app=express();
app.disable('x-powered-by');
const origins=(process.env.CORS_ORIGINS??'http://localhost:8081').split(',').map(s=>s.trim());
app.use(cors({origin:origins,credentials:true}));
app.use((req,res,next)=>{
 const start=Date.now();
 res.set('Cache-Control','no-store');
 res.on('finish',()=>console.info(JSON.stringify({event:'request',method:req.method,route:req.route?.path??'unknown',status:res.statusCode,ms:Date.now()-start})));
 if(req.headers.origin && !origins.includes(req.headers.origin))fail(403,'Nguồn yêu cầu không được phép');
 next();
});
app.get('/openapi.json',(_req,res)=>res.json(spec));
const cookie={httpOnly:true,sameSite:'strict' as const,secure:process.env.NODE_ENV==='production',path:'/api'};
function respond(req:Request,res:Response,u:{id:number;name:string;role:string}){
 const identity=session(u);
 if(req.get('X-EcoLoop-Client')==='web'){
   res.cookie('eco_session',identity.token,{...cookie,maxAge:8*3600*1000});
   identity.token='';
 }
 res.json(identity);
}

app.use(express.json({limit:'5mb'}));
app.use((req,_res,next)=>{req.body??={};next()});
app.get('/health',async(_req,res)=>{await db.query('SELECT 1');res.json({status:'ok'})});
const auth=express.Router();
const attempts=new Map<string,{count:number,until:number}>();
setInterval(()=>{for(const [key,bucket] of attempts)if(bucket.until<=Date.now())attempts.delete(key)},60000).unref();
auth.use((req,res,next)=>{
 const key=req.ip??'unknown',now=Date.now();
 let bucket=attempts.get(key);
 if(!bucket||bucket.until<=now){bucket={count:0,until:now+60000};attempts.set(key,bucket)}
 if(++bucket.count>30){res.set('Retry-After','60').status(429).json({error:'Vui lòng thử lại sau một phút'});return}
 next();
});
auth.post('/logout',(_req,res)=>res.clearCookie('eco_session',cookie).json({ok:true}));
const password=z.string().min(8).max(72).refine(s=>Buffer.byteLength(s)<=72);
function session(u:{id:number,name:string,role:string}){return {id:u.id,name:u.name,role:u.role,token:jwt.sign({sub:String(u.id)},secret,{expiresIn:'8h',algorithm:'HS256'})}}
auth.post('/login',async(req,res)=>{const input=z.object({email:z.string().trim().min(1).max(254),password:z.string().max(128)}).parse(req.body);
 const {rows:[u]}=await db.query('SELECT * FROM users WHERE (email=lower($1) OR phone=$1) AND active',[input.email]);
 if(!u||u.demo&&process.env.NODE_ENV==='production'||!await bcrypt.compare(input.password,u.password_hash))fail(401,'Thông tin đăng nhập chưa đúng');
 respond(req,res,u);});
auth.post('/register',async(req,res)=>{
 const input=z.object({name:z.string().trim().min(2).max(100),email:z.string().email().max(254),phone:z.string().regex(/^\+?\d{8,15}$/),password,partner:z.boolean().default(false)}).parse(req.body);
 const hash=await bcrypt.hash(input.password,12);
 const user=await tx(async c=>{const {rows:[u]}=await c.query("INSERT INTO users(email,name,phone,password_hash,role) VALUES(lower($1),$2,$3,$4,$5) RETURNING id,name,role",[input.email,input.name,input.phone,hash,input.partner?'shipper':'user']);await c.query('INSERT INTO wallets(user_id) VALUES($1)',[u.id]);return u});
 respond(req,res.status(201),user);
});
const digest=(value:string)=>createHash('sha256').update(value).digest();
auth.post('/recovery',async(req,res)=>{
 if(process.env.NODE_ENV==='production'||process.env.DEMO_MODE!=='true')fail(403,'Khôi phục mô phỏng chỉ dành cho bản demo');
 const email=z.string().email().parse(req.body.email);
 const {rows:[u]}=await db.query('SELECT id FROM users WHERE email=lower($1) AND demo AND active',[email]);if(!u)fail(403,'Chọn tài khoản trình diễn EcoLoop');
 const ticket=randomBytes(32).toString('hex'),otp=String(randomBytes(4).readUInt32BE()%1000000).padStart(6,'0');
 await db.query("INSERT INTO recovery(ticket,user_id,otp,expires_at) VALUES($1,$2,$3,now()+interval '5 minutes')",[digest(ticket),u.id,digest(otp)]);
 res.json({ticket,demo_code:otp});
});
auth.post('/reset',async(req,res)=>{
 if(process.env.NODE_ENV==='production'||process.env.DEMO_MODE!=='true')fail(403,'Mô phỏng đã tắt');
 const p=z.object({ticket:z.string().length(64),otp:z.string().length(6),password}).parse(req.body);
 await tx(async c=>{const {rows:[r]}=await c.query('SELECT * FROM recovery WHERE ticket=$1 AND expires_at>now() FOR UPDATE',[digest(p.ticket)]);
 if(!r||!timingSafeEqual(r.otp,digest(p.otp)))fail(422,'Mã không hợp lệ hoặc đã hết hạn');
 await c.query('UPDATE users SET password_hash=$2 WHERE id=$1 AND demo',[r.user_id,await bcrypt.hash(p.password,12)]);await c.query('DELETE FROM recovery WHERE user_id=$1',[r.user_id]);});res.json({ok:true});
});
app.use('/api/auth',auth);
app.use('/api',async(req,res,next)=>{let id:number;
 try{const payload=jwt.verify((req.headers.authorization??req.headers.cookie?.match(/(?:^|; *)eco_session=([^;]+)/)?.[1]??'').replace(/^Bearer /,''),secret,{algorithms:['HS256']});id=Number(payload.sub);if(!Number.isSafeInteger(id))throw Error()}catch{fail(401,'Vui lòng đăng nhập')}
 const {rows:[u]}=await db.query('SELECT id,role,demo,name FROM users WHERE id=$1 AND active',[id]);if(!u||u.demo&&process.env.NODE_ENV==='production')fail(401,'Tài khoản không khả dụng');req.user=u;next()});
app.use('/api/admin',(req,res,next)=>{if(req.user.role!=='admin')fail(403,'Chỉ dành cho quản trị');next()});
app.get('/api/session',(req,res)=>res.json({...req.user,token:''}));
app.use('/api',workflow,account,commerce,household,waste,operations);
app.use('/api/admin',admin);
app.use((_req,res)=>res.status(404).json({error:'Không tìm thấy tài nguyên'}));
app.use(((err,req,res,next)=>{const status=err instanceof ZodError?422:err.status??({23505:409,23503:422,23514:422,'22P02':422} as Record<string,number>)[err.code]??500;
 if(status>=500)console.error(JSON.stringify({event:'api_error',code:err.code??err.name}));
 res.status(status).json({error:err instanceof ZodError?'Vui lòng kiểm tra thông tin đã nhập':err.code==='23505'?'Dữ liệu đã tồn tại':err.type?'Dữ liệu không hợp lệ':err.status?err.message:status===500?'Không thể xử lý yêu cầu':'Dữ liệu không hợp lệ'});
}) as express.ErrorRequestHandler);
app.listen(Number(process.env.PORT??4000),'0.0.0.0');