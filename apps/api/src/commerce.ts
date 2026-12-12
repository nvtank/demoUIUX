import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db,tx,fail } from './db.js';
export const commerce=Router();
commerce.get('/vouchers',async(req,res)=>{res.json((await db.query('SELECT * FROM vouchers WHERE active ORDER BY id')).rows)});
commerce.get('/redemptions',async(req,res)=>{res.json((await db.query('SELECT v.name,v.brand,v.category,v.cost,r.id,r.user_id,r.voucher_id,r.code,r.created_at,r.expires_at,r.used_at,CASE WHEN r.status=\'ACTIVE\' AND r.expires_at<=now() THEN \'EXPIRED\' ELSE r.status END AS status FROM redemptions r JOIN vouchers v ON v.id=r.voucher_id WHERE r.user_id=$1 ORDER BY r.id DESC',[req.user.id])).rows)});
commerce.post('/redemptions/:id/use',async(req,res)=>{
 if(req.user.role!=='user')fail(403,'Chỉ dành cho hộ gia đình');
 const id=z.coerce.number().int().positive().parse(req.params.id);
 const code=z.string().regex(/^ECO-[0-9A-F]{8,32}$/).parse(req.body?.code);
 const r=await db.query("UPDATE redemptions SET status='USED',used_at=now() WHERE id=$1 AND user_id=$2 AND code=$3 AND status='ACTIVE' AND expires_at>now() RETURNING *",[id,req.user.id,code]);
 if(!r.rowCount)fail(409,'Mã không hợp lệ, đã sử dụng hoặc đã hết hạn');
 res.json(r.rows[0]);
});
commerce.post('/vouchers/:id/redeem',async(req,res)=>{
 if(req.user.role!=='user')fail(403,'Chỉ dành cho hộ gia đình');
 res.status(201).json(await tx(async c=>{
 const id=req.user.id;const {rows:[v]}=await c.query('UPDATE vouchers SET stock=stock-1 WHERE id=$1 AND active AND stock>0 RETURNING *',[req.params.id]);if(!v)fail(409,'Ưu đãi đã hết hoặc ngừng phát hành');
 const debit=await c.query('UPDATE wallets SET balance=balance-$2 WHERE user_id=$1 AND balance>=$2',[id,v.cost]);if(!debit.rowCount)fail(409,'Không đủ Eco-Coins');
 await c.query('INSERT INTO wallet_transactions(user_id,amount,description) VALUES($1,$2,$3)',[id,-v.cost,v.name]);
 const redemption=(await c.query('INSERT INTO redemptions(user_id,voucher_id,code) VALUES($1,$2,$3) ON CONFLICT(user_id,voucher_id) DO NOTHING RETURNING *',[id,v.id,'ECO-'+randomUUID().replaceAll('-','').slice(0,16).toUpperCase()])).rows[0];if(!redemption)fail(409,'Bạn đã đổi ưu đãi này');return redemption;
 }));
});
commerce.get('/products',async(req,res)=>{
 const p=z.object({q:z.string().max(120).default(''),category:z.coerce.number().int().positive().optional(),page:z.coerce.number().int().min(1).max(100000).default(1)}).parse(req.query);
 res.json((await db.query("SELECT p.*,c.name category FROM products p JOIN categories c ON c.id=p.category_id WHERE p.name ILIKE '%'||$1||'%' AND ($2::int IS NULL OR p.category_id=$2) ORDER BY p.id LIMIT 60 OFFSET $3",[p.q,p.category??null,(p.page-1)*60])).rows);
});
commerce.get('/cart',async(req,res)=>{res.json((await db.query('SELECT p.*,i.product_id,i.quantity FROM cart_items i JOIN products p ON p.id=i.product_id WHERE i.user_id=$1 ORDER BY p.id',[req.user.id])).rows)});
commerce.put('/cart/:id',async(req,res)=>{
 if(req.user.role!=='user')fail(403,'Chỉ dành cho hộ gia đình');
 const quantity=z.coerce.number().int().min(0).max(10000).parse(req.body.quantity);
 await tx(async c=>{
 await c.query('SELECT id FROM users WHERE id=$1 FOR UPDATE',[req.user.id]);
 if(quantity===0){await c.query('DELETE FROM cart_items WHERE user_id=$1 AND product_id=$2',[req.user.id,req.params.id]);return}
 const {rows:[p]}=await c.query('SELECT stock FROM products WHERE id=$1',[req.params.id]);if(!p||p.stock<quantity)fail(409,'Số lượng vượt tồn kho');
 await c.query('INSERT INTO cart_items VALUES($1,$2,$3) ON CONFLICT(user_id,product_id) DO UPDATE SET quantity=excluded.quantity',[req.user.id,req.params.id,quantity]);
 });res.json({quantity});
});
commerce.get('/shop-orders',async(req,res)=>{res.json((await db.query('SELECT * FROM shop_orders WHERE user_id=$1 ORDER BY id DESC',[req.user.id])).rows)});
commerce.post('/checkout',async(req,res)=>{
 if(req.user.role!=='user')fail(403,'Chỉ dành cho hộ gia đình');
 const status=z.enum(['success','pending','failed']).parse(req.body.scenario).toUpperCase();
 res.status(201).json(await tx(async c=>{
 const id=req.user.id;await c.query('SELECT id FROM users WHERE id=$1 FOR UPDATE',[id]);
 const {rows}=await c.query('SELECT p.*,i.quantity FROM cart_items i JOIN products p ON i.product_id=p.id WHERE i.user_id=$1 ORDER BY p.id FOR UPDATE OF p',[id]);if(!rows.length)fail(409,'Giỏ hàng trống');
 const total=rows.reduce((sum,p)=>sum+p.price*p.quantity,0);
 const order=(await c.query('INSERT INTO shop_orders(user_id,total,status) VALUES($1,$2,$3) RETURNING *',[id,total,status])).rows[0];
 for(const p of rows){
 if(status!=='FAILED'){if(p.stock<p.quantity)fail(409,'Tồn kho đã thay đổi');await c.query('UPDATE products SET stock=stock-$2 WHERE id=$1',[p.id,p.quantity])}
 await c.query('INSERT INTO shop_items VALUES($1,$2,$3,$4)',[order.id,p.id,p.quantity,p.price]);
 }
 if(status!=='FAILED')await c.query('DELETE FROM cart_items WHERE user_id=$1',[id]);return order;
 }));
});
