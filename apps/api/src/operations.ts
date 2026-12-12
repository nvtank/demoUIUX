import {Router} from 'express';
import {z} from 'zod';
import {db,fail,tx} from './db.js';
import {validPhoto} from './media.js';

export const operations=Router();
const id=z.coerce.number().int().positive().max(2147483647);
operations.put('/partner-verification',async(req,res)=>{
  if(req.user.role!=='shipper') fail(403,'Chỉ dành cho Ve Ve');
  const photo=z.string().refine(validPhoto).parse(req.body?.photo);
  await tx(async c=>{
    const result=await c.query("UPDATE users SET approval_status='PENDING',rejection_reason=NULL WHERE id=$1 AND NOT approved",[req.user.id]);
    if(!result.rowCount) fail(409,'Hồ sơ đã được duyệt');
    await c.query('INSERT INTO collector_verifications(user_id,photo) VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET photo=$2,submitted_at=now()',[req.user.id,photo]);
  });
  res.json({saved:true});
});
operations.get('/admin/orders/:id/evidence',async(req,res)=>{
  const {rows}=await db.query('SELECT evidence FROM orders WHERE id=$1',[id.parse(req.params.id)]);
  if(!rows.length) fail(404,'Không tìm thấy đơn');
  res.json({photo:rows[0].evidence});
});
operations.get('/admin/shippers/:id/document',async(req,res)=>{
  const {rows}=await db.query('SELECT photo,submitted_at FROM collector_verifications WHERE user_id=$1',[id.parse(req.params.id)]);
  res.set('Cache-Control','no-store').json(rows[0]??{photo:null});
});
operations.post('/admin/stations/:id/readings',async(req,res)=>{
  if(process.env.DEMO_MODE!=='true'||process.env.NODE_ENV==='production') fail(403,'Mô phỏng đã tắt');
  const station=id.parse(req.params.id);
  const p=z.object({fill_level:z.number().int().min(0).max(100),battery:z.number().int().min(0).max(100),temperature:z.number().min(-30).max(90)}).parse(req.body);
  res.status(201).json(await tx(async c=>{
    const values=[station,p.fill_level,p.battery,p.temperature];
    const changed=await c.query('UPDATE stations SET fill_level=$2,battery=$3,temperature=$4,updated_at=now() WHERE id=$1 RETURNING *',values);
    if(!changed.rowCount) fail(404,'Điểm thu không tồn tại');
    await c.query('INSERT INTO iot_devices(station_id) VALUES($1) ON CONFLICT DO NOTHING',[station]);
    await c.query('INSERT INTO iot_readings(device_id,fill_level,battery,temperature) SELECT id,$2,$3,$4 FROM iot_devices WHERE station_id=$1',values);
    await c.query('INSERT INTO audit_logs(actor_id,action) VALUES($1,$2)',[req.user.id,'IoT demo #'+station+' · '+p.fill_level+'%']);
    return changed.rows[0];
  }));
});
operations.get('/admin/stations/:id/readings',async(req,res)=>{
  res.json((await db.query('SELECT r.* FROM iot_readings r JOIN iot_devices d ON d.id=r.device_id WHERE d.station_id=$1 ORDER BY r.id DESC LIMIT 20',[id.parse(req.params.id)])).rows);
});
operations.patch('/admin/materials/:id',async(req,res)=>{
  const rate=z.number().int().min(1).max(10000).parse(req.body?.rate);
  res.json(await tx(async c=>{
    const r=await c.query('UPDATE materials SET rate=$2 WHERE id=$1 RETURNING *',[id.parse(req.params.id),rate]);
    if(!r.rowCount) fail(404,'Không tìm thấy vật liệu');
    await c.query('INSERT INTO audit_logs(actor_id,action) VALUES($1,$2)',[req.user.id,'Đơn giá '+r.rows[0].name+' · '+rate]);
    return r.rows[0];
  }));
});
