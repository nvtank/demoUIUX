import {Router} from 'express';
import {z} from 'zod';
import {db,fail} from './db.js';
export const household=Router();
import {validPhoto} from './media.js';
const image=z.string().max(1600000).refine(validPhoto);
household.get('/avatar',async(req,res)=>res.json((await db.query('SELECT avatar FROM users WHERE id=$1',[req.user.id])).rows[0]));
household.put('/avatar',async(req,res)=>{await db.query('UPDATE users SET avatar=$2 WHERE id=$1',[req.user.id,image.parse(req.body.avatar)]);res.json({saved:true})});
household.post('/support-feedback',async(req,res)=>{const data=z.object({message:z.string().trim().min(1).max(4000),attachment:image.optional()}).parse(req.body);res.status(201).json((await db.query('INSERT INTO feedback(user_id,message,attachment) VALUES($1,$2,$3) RETURNING id',[req.user.id,data.message,data.attachment||null])).rows[0])});
household.patch('/addresses/:id',async(req,res)=>{const address=z.string().trim().min(3).max(400).parse(req.body.address);const r=await db.query('UPDATE addresses SET address=$3 WHERE id=$1 AND user_id=$2 RETURNING *',[req.params.id,req.user.id,address]);if(!r.rowCount)fail(404,'Địa chỉ không tồn tại');res.json(r.rows[0])});
household.delete('/addresses/:id',async(req,res)=>{const r=await db.query('DELETE FROM addresses WHERE id=$1 AND user_id=$2',[req.params.id,req.user.id]);if(!r.rowCount)fail(404,'Địa chỉ không tồn tại');res.json({deleted:true})});
household.get('/leaderboard',async(req,res)=>{const period=z.enum(['week','month','area']).default('week').parse(req.query.period);const result=await db.query(`SELECT u.id,u.name,SUM(i.weight) weight,COUNT(DISTINCT o.id)::int collections FROM users u JOIN orders o ON u.id=o.user_id JOIN order_items i ON i.order_id=o.id WHERE o.status='COMPLETED' AND ($1='area' OR o.scheduled_at>=date_trunc(CASE WHEN $1='month' THEN 'month' ELSE 'week' END,now())) GROUP BY u.id ORDER BY weight DESC,u.id LIMIT 30`,[period]);res.json(result.rows)});

