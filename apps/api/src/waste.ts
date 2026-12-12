import {Router} from 'express';
import {PrismaClient} from '@prisma/client';
import {z} from 'zod';
import {fail} from './db.js';
import {mockRecognition,validPhoto} from './media.js';

const prisma=new PrismaClient();
export const waste=Router();
const item=z.object({
  material_id:z.number().int().positive(),
  weight:z.number().min(0.001).max(99999).transform(v=>Number(v.toFixed(3))),
  note:z.string().trim().max(400).default('')
});
const cartInput=z.object({
  revision:z.number().int().nonnegative(),
  items:z.array(item).max(100).refine(xs=>new Set(xs.map(x=>x.material_id)).size===xs.length)
});
waste.use(['/scans','/waste-cart'],(req,_res,next)=>{
  if(req.user.role!=='user') fail(403,'Chỉ dành cho hộ gia đình');
  next();
});
waste.post('/scans',async(req,res)=>{
  const {photo}=z.object({photo:z.string().refine(validPhoto)}).parse(req.body);
  const materials=await prisma.material.findMany({orderBy:{id:'asc'}});
  if(!materials.length) fail(409,'Danh mục vật liệu trống');
  const prediction=await mockRecognition.classify(photo,materials);
  const scan=await prisma.wasteScan.create({
    data:{user_id:req.user.id,photo,...prediction},
    select:{id:true,provider:true,confidence:true,material:true,created_at:true}
  });
  res.status(201).json(scan);
});
waste.get('/scans/:id',async(req,res)=>{
  const id=z.coerce.number().int().positive().parse(req.params.id);
  const scan=await prisma.wasteScan.findFirst({where:{id,user_id:req.user.id},include:{material:true}});
  if(!scan) fail(404,'Không tìm thấy ảnh');
  res.json(scan);
});
waste.get('/waste-cart',async(req,res)=>{
  const cart=await prisma.wasteCart.findUnique({
    where:{user_id:req.user.id},
    include:{items:{include:{material:true},orderBy:{material_id:'asc'}}}
  });
  res.json({revision:cart?.revision??0,items:cart?.items.map(i=>({
    material_id:i.material_id,name:i.material.name,weight:Number(i.weight),note:i.note
  }))??[]});
});
waste.put('/waste-cart',async(req,res)=>{
  const {items,revision}=cartInput.parse(req.body);
  const user_id=req.user.id;
  await prisma.$transaction(async c=>{
    await c.wasteCart.createMany({data:[{user_id}],skipDuplicates:true});
    const result=await c.wasteCart.updateMany({where:{user_id,revision},data:{revision:{increment:1},updated_at:new Date()}});
    if(!result.count) fail(409,'Giỏ rác đã thay đổi. Mở lại giỏ để cập nhật.');
    const count=await c.material.count({where:{id:{in:items.map(i=>i.material_id)}}});
    if(count!==items.length) fail(422,'Vật liệu không hợp lệ');
    await c.wasteCartItem.deleteMany({where:{user_id}});
    if(items.length) await c.wasteCartItem.createMany({data:items.map(i=>({...i,user_id}))});
  });
  res.json({revision:revision+1});
});
