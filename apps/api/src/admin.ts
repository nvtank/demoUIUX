import { Router, type Request, type Response } from 'express';
import type { PoolClient } from 'pg';
import { z } from 'zod';
import { db, fail, tx } from './db.js';

const admin=Router();
admin.use((req,_res,next)=>req.user?.role==='admin'?next():next(Object.assign(new Error('Yêu cầu quyền quản trị.'),{status:403})));
const word=z.string().trim().min(1).max(240);
const bodyText=z.string().trim().min(1).max(3000);
const natural=z.number().int().nonnegative().max(1000000000);
const id=z.coerce.number().int().positive().max(2147483647);
const sql={
 users:"SELECT id,name,email,phone,active,created_at FROM users WHERE role='user'",
 shippers:`SELECT u.id,u.name,u.email,u.phone,u.approved,u.approval_status,u.online,u.active,u.created_at,u.rejection_reason,
 (SELECT count(*)::int FROM orders o WHERE o.shipper_id=u.id AND o.status IN ('ACCEPTED','IN_PROGRESS','COLLECTED')) active_orders,
 (SELECT count(*)::int FROM orders o WHERE o.shipper_id=u.id AND o.status='COMPLETED') completed_orders FROM users u WHERE u.role='shipper'`,
 orders:`SELECT o.id,o.address,o.scheduled_at,o.status,o.created_at,o.station_id,o.shipper_id,o.user_id, u.name user_name,
 sh.name shipper_name,st.name station_name,
 COALESCE((SELECT json_agg(json_build_object('name',m.name,'weight',i.weight,'rate',i.rate,'material_id',m.id) ORDER BY m.id) FROM order_items i JOIN materials m ON m.id=i.material_id WHERE i.order_id=o.id),'[]') items
 FROM orders o JOIN users u ON u.id=o.user_id LEFT JOIN users sh ON sh.id=o.shipper_id LEFT JOIN stations st ON st.id=o.station_id`,
 stations:`SELECT s.*,EXISTS(SELECT 1 FROM station_dispatches d WHERE d.station_id=s.id AND d.finished_at IS NULL) dispatched FROM stations s`,
 dispatches:'SELECT d.*,s.name FROM station_dispatches d JOIN stations s ON s.id=d.station_id',
 inventory:'SELECT m.id,m.name,m.rate,COALESCE(SUM(i.weight),0) weight FROM materials m LEFT JOIN inventory i ON i.material_id=m.id GROUP BY m.id',
 products:'SELECT p.*,c.name category FROM products p LEFT JOIN categories c ON c.id=p.category_id',
 categories:'SELECT id,name FROM categories',
 vouchers:'SELECT v.*,(SELECT count(*)::int FROM redemptions r WHERE r.voucher_id=v.id) redeemed FROM vouchers v',
 posts:'SELECT p.*,u.name FROM posts p JOIN users u ON u.id=p.user_id',
 campaigns:'SELECT c.*,v.name voucher FROM admin_campaigns c JOIN vouchers v ON c.voucher_id=v.id',
 withdrawals:'SELECT w.*,u.name FROM withdrawals w JOIN users u ON u.id=w.shipper_id',
 notifications:'SELECT id,title,body,target,audience,send_at,recipients FROM admin_broadcasts',
 audit:'SELECT a.id,a.action,a.created_at,u.name FROM audit_logs a LEFT JOIN users u ON u.id=a.actor_id',
 inspections:'SELECT i.*,m.name material,s.name station FROM material_inspections i JOIN materials m ON m.id=i.material_id JOIN stations s ON s.id=i.station_id',
 settings:'SELECT id,value FROM admin_preferences',
 incidents:'SELECT i.*,u.name FROM incidents i JOIN users u ON u.id=i.user_id',
} as const;
for(const [key,query] of Object.entries(sql)){
 admin.get('/'+key,async(req,res)=>{
 const {page,limit,q}=z.object({page:z.coerce.number().int().min(1).max(100000).default(1),limit:z.coerce.number().int().min(1).max(500).default(100),q:z.string().trim().max(150).default('')}).parse(req.query);
 const result=await db.query('SELECT * FROM ('+query+') AS item WHERE ($1=\'\' OR to_jsonb(item)::text ILIKE $2) ORDER BY id DESC LIMIT $3 OFFSET $4',[q,'%'+q+'%',limit,(page-1)*limit]);
 res.json(result.rows);
 });
}
admin.get('/stats',async(req,res)=>{
 const period=z.enum(['Hôm nay','Tuần này','Tháng này']).default('Tháng này').parse(req.query.period);
 const unit={'Hôm nay':'day','Tuần này':'week','Tháng này':'month'}[period];
 res.json((await db.query(`WITH completed AS (SELECT DISTINCT order_id FROM order_history WHERE status='COMPLETED' AND created_at>=date_trunc($1,now()))
 SELECT (SELECT count(*) FROM users WHERE role='user') users,(SELECT count(*) FROM users WHERE role='shipper') shippers,
 (SELECT count(*) FROM stations) stations,(SELECT count(*) FROM orders) orders,(SELECT count(*) FROM completed) completed,
 (SELECT COALESCE(sum(weight),0) FROM order_items i JOIN completed c ON i.order_id=c.order_id) total_weight,
 (SELECT count(*) FROM withdrawals WHERE status='PENDING') pending_withdrawals`,[unit])).rows[0]);
});
admin.get('/growth',async(req,res)=>{
 const months=z.coerce.number().int().min(1).max(24).default(6).parse(req.query.months);
 res.json((await db.query(`SELECT to_char(m,'MM/YY') month,count(u.id) FILTER(WHERE role='user') households,count(u.id) FILTER(WHERE role='shipper') shippers
 FROM generate_series(date_trunc('month',now())-($1::int-1)*interval '1 month',date_trunc('month',now()),interval '1 month') m
 LEFT JOIN users u ON u.created_at>=m AND u.created_at<m+interval '1 month' GROUP BY m ORDER BY m`,[months])).rows);
});
type Mutation=(client:PoolClient,req:Request)=>Promise<any>;
function mutate(action:string,handler:Mutation){
 return async(req:Request,res:Response)=>{
 const result=await tx(async client=>{
 const row=await handler(client,req);
 if(!row)fail(404,'Không tìm thấy bản ghi hoặc trạng thái đã thay đổi.');
 await client.query('INSERT INTO audit_logs(actor_id,action) VALUES($1,$2)',[req.user.id,action+' · '+String(row?.id??'')]);
 return row;
 });
 res.status(req.method==='POST'?201:200).json(result);
 };
}
admin.post('/stations',mutate('Tạo điểm thu',async(c,req)=>{
 const v=z.object({name:word,address:bodyText,capacity:z.number().positive().max(100000),material:word,sensor_code:word}).parse(req.body);
 return (await c.query('INSERT INTO stations(name,address,capacity,material,sensor_code,fill_level) VALUES($1,$2,$3,$4,$5,0) RETURNING *',[v.name,v.address,v.capacity,v.material,v.sensor_code])).rows[0];
}));
admin.post('/stations/:id/dispatch',mutate('Điều phối xe',async(c,req)=>{
 const v=z.object({vehicle:word}).parse(req.body),n=id.parse(req.params.id);
 const r=await c.query('INSERT INTO station_dispatches(station_id,actor_id,vehicle) SELECT id,$2,$3 FROM stations WHERE id=$1 ON CONFLICT DO NOTHING RETURNING *',[n,req.user.id,v.vehicle]);
 if(!r.rowCount)fail(409,'Điểm thu đã được điều phối hoặc không tồn tại.');return r.rows[0];
}));
admin.post('/dispatches/:id/complete',mutate('Đối soát điểm thu',async(c,req)=>{
 const r=(await c.query('UPDATE station_dispatches SET finished_at=now() WHERE id=$1 AND finished_at IS NULL RETURNING *',[id.parse(req.params.id)])).rows[0];
 if(r)await c.query('UPDATE stations SET fill_level=4,updated_at=now() WHERE id=$1',[r.station_id]);return r;
}));
for(const decision of ['approve','reject']){
 admin.post('/shippers/:id/'+decision,mutate(decision==='approve'?'Phê duyệt đối tác':'Từ chối đối tác',async(c,req)=>{
 const approved=decision==='approve',reason=approved?null:bodyText.parse(req.body.reason);
 const r=(await c.query("UPDATE users SET approved=$2,approval_status=$3,rejection_reason=$4 WHERE id=$1 AND role='shipper' AND NOT approved AND approval_status='PENDING' RETURNING id,name,email,approved,approval_status",[id.parse(req.params.id),approved,approved?'APPROVED':'REJECTED',reason])).rows[0];
 if(r)await c.query('INSERT INTO notifications(user_id,title,body) VALUES($1,$2,$3)',[r.id,approved?'Đã duyệt hồ sơ Ve Ve':'Đã từ chối hồ sơ',reason??'Bạn có thể bắt đầu nhận đơn thu gom.']);return r;
 }));
}
admin.patch('/users/:id',mutate('Cập nhật tài khoản hộ',async(c,req)=>{
 const active=z.boolean().parse(req.body.active);return (await c.query("UPDATE users SET active=$2 WHERE id=$1 AND role='user' RETURNING id,name,active",[id.parse(req.params.id),active])).rows[0];
}));
admin.post('/categories',mutate('Thêm danh mục',async(c,req)=>(await c.query('INSERT INTO categories(name) VALUES($1) RETURNING *',[word.parse(req.body.name)])).rows[0]));
const productForm=z.object({name:word,category_id:id,price:natural,stock:natural});
const voucherForm=z.object({name:word,brand:word,cost:natural.positive(),stock:natural,category:word,active:z.boolean().default(true)});
for(const create of [true,false]){
 admin[create?'post':'patch'](create?'/products':'/products/:id',mutate('Cập nhật sản phẩm',async(c,req)=>{
 const v=productForm.parse(req.body),values=[v.name,v.category_id,v.price,v.stock];
 const query=create?'INSERT INTO products(name,category_id,price,stock) VALUES($1,$2,$3,$4)':'UPDATE products SET name=$1,category_id=$2,price=$3,stock=$4 WHERE id=$5';
 return (await c.query(query+' RETURNING *',create?values:[...values,id.parse(req.params.id)])).rows[0];
 }));
 admin[create?'post':'patch'](create?'/vouchers':'/vouchers/:id',mutate('Cập nhật voucher',async(c,req)=>{
 const v=voucherForm.parse(req.body),values=[v.name,v.brand,v.cost,v.stock,v.category,v.active];
 const query=create?'INSERT INTO vouchers(name,brand,cost,stock,category,active) VALUES($1,$2,$3,$4,$5,$6)':'UPDATE vouchers SET name=$1,brand=$2,cost=$3,stock=$4,category=$5,active=$6 WHERE id=$7';
 return (await c.query(query+' RETURNING *',create?values:[...values,id.parse(req.params.id)])).rows[0];
 }));
}
admin.post('/campaigns',mutate('Lên lịch chiến dịch',async(c,req)=>{
 const v=z.object({name:word,voucher_id:id,starts_at:z.coerce.date(),ends_at:z.coerce.date(),points:natural.positive(),quantity:natural.positive(),audience:z.enum(['Tất cả hộ','Thành viên mới','Cấp 3+'])}).parse(req.body);
 if(v.ends_at<=v.starts_at)fail(400,'Ngày kết thúc phải sau ngày bắt đầu.');
 return (await c.query('INSERT INTO admin_campaigns(name,voucher_id,starts_at,ends_at,points,quantity,audience,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',[v.name,v.voucher_id,v.starts_at,v.ends_at,v.points,v.quantity,v.audience,req.user.id])).rows[0];
}));
admin.post('/notifications',mutate('Lên lịch thông báo',async(c,req)=>{
 const v=z.object({title:word,body:bodyText,target:z.enum(['Chợ quà xanh','Trang chủ','Lịch sử thu gom']),audience:z.enum(['Hộ gia đình','Ve Ve','Tất cả']),send_at:z.coerce.date()}).parse(req.body);
 const targetRole=v.audience==='Ve Ve'?'shipper':v.audience==='Hộ gia đình'?'user':'all';
 const r=await c.query("INSERT INTO notifications(user_id,title,body,created_at) SELECT id,$1,$2,$3 FROM users WHERE active AND role IN ('user','shipper') AND ($4='all' OR role=$4)",[v.title,v.body,v.send_at,targetRole]);
 return (await c.query('INSERT INTO admin_broadcasts(title,body,target,audience,send_at,recipients,actor_id) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',[v.title,v.body,v.target,v.audience,v.send_at,r.rowCount,req.user.id])).rows[0];
}));
admin.patch('/posts/:id',mutate('Kiểm duyệt bài viết',async(c,req)=>(await c.query('UPDATE posts SET hidden=$2 WHERE id=$1 RETURNING id,title,hidden',[id.parse(req.params.id),z.boolean().parse(req.body.hidden)])).rows[0]));
admin.patch('/settings/:key',mutate('Lưu cấu hình',async(c,req)=>{
 const key=z.enum(['station_name','hours','fill_threshold','iot_sync','email_report']).parse(req.params.key);
 const val=key==='fill_threshold'?String(z.coerce.number().int().min(1).max(100).parse(req.body.value)):key==='iot_sync'||key==='email_report'?z.enum(['true','false']).parse(req.body.value):word.parse(req.body.value);
 return (await c.query('UPDATE admin_preferences SET value=$2 WHERE id=$1 RETURNING *',[key,val])).rows[0];
}));
admin.put('/settings',mutate('Cấu hình trạm',async(c,req)=>{
 const v=z.object({station_name:word,hours:word,fill_threshold:z.coerce.number().int().min(1).max(100)}).parse(req.body);
 for(const [key,value] of Object.entries(v))await c.query('UPDATE admin_preferences SET value=$2 WHERE id=$1',[key,String(value)]);
 return {id:'station_name',...v};
}));
export default admin;

