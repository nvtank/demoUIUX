import {validPhoto} from './media.js';
import { Router } from 'express';
import { z } from 'zod';
import { db,fail,tx } from './db.js';
import type pg from 'pg';
export const workflow=Router();
const items=z.array(z.object({material_id:z.number().int().positive(),weight:z.coerce.number().min(0.001).max(99999)})).min(1).max(100);
async function saveItems(c:pg.PoolClient,id:number,rows:z.infer<typeof items>){
 if(new Set(rows.map(r=>r.material_id)).size!==rows.length)fail(422,'Vật liệu bị lặp');
 const previous=await c.query('SELECT material_id,rate FROM order_items WHERE order_id=$1',[id]);
 await c.query('DELETE FROM order_items WHERE order_id=$1',[id]);
 for(const row of rows){
 const result=await c.query('INSERT INTO order_items SELECT $1,id,$2,COALESCE($4::int,rate) FROM materials WHERE id=$3',[id,row.weight,row.material_id,previous.rows.find(r=>r.material_id===row.material_id)?.rate]);
 if(!result.rowCount)fail(422,'Vật liệu không tồn tại');
 }
}
const orderSelect=`SELECT o.id,o.user_id,o.shipper_id,o.station_id,o.address,o.scheduled_at,o.status,o.created_at,(o.evidence IS NOT NULL) AS has_evidence,u.name user_name,s.name shipper_name,coalesce((select sum(weight) from order_items where order_id=o.id),0) weight,
 (select json_agg(json_build_object('material_id',i.material_id,'name',m.name,'weight',i.weight,'rate',i.rate)) from order_items i join materials m on m.id=i.material_id where i.order_id=o.id) items FROM orders o join users u on u.id=o.user_id left join users s on s.id=o.shipper_id`;
workflow.get('/orders',async(req,res)=>{
 const {role,id}=req.user;
 const filter=role==='user'?'o.user_id=$1':role==='shipper'?`o.shipper_id=$1 OR (o.status='PENDING' AND EXISTS(select 1 from users where id=$1 and online and approved) AND NOT EXISTS(select 1 from rejections where order_id=o.id and shipper_id=$1))`:'true';
 res.json((await db.query(orderSelect+' WHERE ('+filter+') ORDER BY o.id DESC',role==='admin'?[]:[id])).rows);
});
workflow.post('/orders',async(req,res)=>{
 if(req.user.role!=='user')fail(403,'Chỉ dành cho hộ gia đình');
 const input=z.object({cartRevision:z.number().int().nonnegative().optional(),address:z.string().trim().min(3).max(400),scheduled_at:z.coerce.date().refine(date=>date.getTime()>Date.now()),items}).parse(req.body);
 const result=await tx(async c=>{
 if(input.cartRevision!==undefined){
   const cart=await c.query('UPDATE waste_carts SET revision=revision+1,updated_at=now() WHERE user_id=$1 AND revision=$2',[req.user.id,input.cartRevision]);
   if(!cart.rowCount)fail(409,'Giỏ đã thay đổi hoặc đã được đặt lịch.');
   const removed=await c.query('DELETE FROM waste_cart_items WHERE user_id=$1 RETURNING material_id,weight',[req.user.id]);
   if(removed.rowCount!==input.items.length || !removed.rows.every(i=>input.items.some(r=>r.material_id===i.material_id&&Number(i.weight)===r.weight)))fail(409,'Hãy mở lại giỏ rác trước khi đặt.');
 }
 const {rows:[order]}=await c.query('INSERT INTO orders(user_id,address,scheduled_at) VALUES($1,$2,$3) RETURNING *',[req.user.id,input.address,input.scheduled_at]);
 await saveItems(c,order.id,input.items);
 await c.query("INSERT INTO order_history(order_id,status,actor_id) VALUES($1,'PENDING',$2)",[order.id,req.user.id]);
 return order;
 });res.status(201).json(result);
});
const steps:Record<string,[string,string,string]>={accept:['shipper','PENDING','ACCEPTED'],reject:['shipper','PENDING','PENDING'],start:['shipper','ACCEPTED','IN_PROGRESS'],collect:['shipper','IN_PROGRESS','COLLECTED'],handover:['shipper','COLLECTED','HANDED_OVER'],verify:['admin','HANDED_OVER','COMPLETED'],cancel:['user','PENDING','CANCELLED']};
workflow.post(['/orders/:id/:action','/admin/orders/:id/:action'],async(req,res,next)=>{
 const action=String(req.params.action),step=steps[action];if(!Object.hasOwn(steps,action))return next();
 if(step[0]!==req.user.role)fail(403,'Không có quyền thực hiện');
 const result=await tx(async c=>{
 const id=z.coerce.number().int().positive().parse(req.params.id), actor=req.user.id;
 const {rows:[order]}=await c.query('SELECT * FROM orders WHERE id=$1 FOR UPDATE',[id]);if(!order)fail(404,'Không tìm thấy đơn');
 if(req.user.role==='user'&&order.user_id!==actor || req.user.role==='shipper'&&order.shipper_id&&order.shipper_id!==actor)fail(403,'Đơn ngoài phạm vi truy cập');
 if(order.status!==step[1])fail(409,'Trạng thái đơn đã thay đổi');
 if(action==='accept'||action==='reject'){
 const ok=await c.query('SELECT 1 FROM users WHERE id=$1 AND approved AND online AND NOT EXISTS(SELECT 1 FROM rejections WHERE order_id=$2 AND shipper_id=$1)',[actor,id]);if(!ok.rowCount)fail(409,'Ve Ve chưa sẵn sàng');
 if(action==='reject'){await c.query('INSERT INTO rejections VALUES($1,$2)',[id,actor]);return {id,status:'REJECTED'}}
 await c.query('UPDATE orders SET shipper_id=$2 WHERE id=$1',[id,actor]);
 }
 if(action==='collect'){await saveItems(c,id,items.parse(req.body.items));await c.query('UPDATE orders SET evidence=$2 WHERE id=$1',[id,z.string().refine(validPhoto).parse(req.body.evidence)]);}
 if(action==='handover'){
 const station=await c.query('SELECT id FROM stations WHERE $1::int IS NULL OR id=$1 ORDER BY id LIMIT 1',[req.body?.station_id??null]);if(!station.rowCount)fail(422,'Chọn điểm thu hợp lệ');
 await c.query('UPDATE orders SET station_id=$2 WHERE id=$1',[id,station.rows[0].id]);
 }
 if(action==='verify'){
 if(req.body?.items)await saveItems(c,id,items.parse(req.body.items));
 await c.query("INSERT INTO order_history(order_id,status,actor_id) VALUES($1,'VERIFIED',$2)",[id,actor]);
 const {rows:[{reward}]}=await c.query('SELECT floor(sum(weight*rate))::int reward FROM order_items WHERE order_id=$1',[id]);
 await c.query('UPDATE wallets SET balance=balance+$1 WHERE user_id=$2',[reward,order.user_id]);
 await c.query("INSERT INTO wallet_transactions(user_id,order_id,amount,description) VALUES($1,$2,$3,'Hoàn tất thu gom')",[order.user_id,id,reward]);
 await c.query('INSERT INTO earnings(shipper_id,order_id,amount) VALUES($1,$2,$3)',[order.shipper_id,id,10000+reward*2]);
 await c.query('INSERT INTO inventory SELECT $2,material_id,weight FROM order_items WHERE order_id=$1 ORDER BY material_id ON CONFLICT(station_id,material_id) DO UPDATE SET weight=inventory.weight+excluded.weight',[id,order.station_id]);
 await c.query("INSERT INTO audit_logs(actor_id,action) VALUES($1,$2)",[actor,'Kiểm kho #'+id]);
 }
 const {rows:[updated]}=await c.query('UPDATE orders SET status=$2 WHERE id=$1 RETURNING *',[id,step[2]]);
 await c.query('INSERT INTO order_history(order_id,status,actor_id) VALUES($1,$2,$3)',[id,step[2],actor]);
 await c.query("INSERT INTO notifications(user_id,title,body) VALUES($1,'Cập nhật thu gom',$2)",[order.user_id,'#'+id+' · '+step[2]]);
 return updated;
 });res.json(result);
});
workflow.post('/withdrawals',async(req,res)=>{
 if(req.user.role!=='shipper')fail(403,'Chỉ dành cho Ve Ve');
 const amount=z.coerce.number().int().min(100000).max(100000000).parse(req.body.amount);
 res.status(201).json(await tx(async c=>{
 const id=req.user.id;await c.query('SELECT id FROM users WHERE id=$1 FOR UPDATE',[id]);
 const {rows:[r]}=await c.query("SELECT coalesce((SELECT sum(amount) FROM earnings WHERE shipper_id=$1),0)-coalesce((SELECT sum(amount) FROM withdrawals WHERE shipper_id=$1 AND status!='REJECTED'),0) available",[id]);
 if(Number(r.available)<amount)fail(409,'Số dư khả dụng không đủ');
 return (await c.query('INSERT INTO withdrawals(shipper_id,amount) VALUES($1,$2) RETURNING *',[id,amount])).rows[0];
 }));
});
workflow.post('/admin/withdrawals/:id/:action',async(req,res)=>{
 if(req.user.role!=='admin')fail(403,'Chỉ dành cho quản trị');
 const action=z.enum(['approve','reject']).parse(req.params.action);
 res.json(await tx(async c=>{const r=await c.query("UPDATE withdrawals SET status=$2 WHERE id=$1 AND status='PENDING' RETURNING *",[req.params.id,action==='approve'?'APPROVED':'REJECTED']);if(!r.rowCount)fail(409,'Yêu cầu đã xử lý');
 await c.query('INSERT INTO audit_logs(actor_id,action) VALUES($1,$2)',[req.user.id,action+' withdrawal '+req.params.id]);return r.rows[0]}));
});
