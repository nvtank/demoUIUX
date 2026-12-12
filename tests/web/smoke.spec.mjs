import {test,expect} from '@playwright/test';
import express from 'express';
import {resolve} from 'node:path';
import {once} from 'node:events';
const origin='http://127.0.0.1:8081';
let server;
test.beforeAll(async()=>{
 const app=express(),root=resolve('apps/mobile/dist');
 app.use(express.static(root));app.use((_req,res)=>res.sendFile(resolve(root,'index.html')));
 server=app.listen(8081,'127.0.0.1');
 await once(server,'listening');
});
test.afterAll(()=>server?.close());
test.use({viewport:{width:390,height:884},locale:'vi-VN'});
test.setTimeout(75000);
for(const [role,path,marker] of [['user','/user/008','VÍ ECO-COINS'],['shipper','/shipper/S051','Đang nhận đơn'],['admin','/admin/A078','Giám sát Ve Ve']]){
 test('demo '+role,async({page},info)=>{
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log('Rendering error',e.message.slice(0,400))});
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/session'))console.log('HTTP',r.status(),new URL(r.url()).pathname)});
  const capture=async name=>{await page.waitForTimeout(550);await page.screenshot({path:info.outputPath(name+'.png')})};
  try{
   await page.goto(origin+'/user/003');
   await page.getByLabel('Email hoặc số điện thoại',{exact:true}).fill(role+'@ecoloop.demo',{timeout:12000});
   await page.getByLabel('Mật khẩu',{exact:true}).fill('EcoLoop-demo-2026');
   await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
   await expect(page).toHaveURL(origin+path,{timeout:13000});
   await expect(page.getByText(marker,{exact:true}).first()).toBeVisible({timeout:12000});
   const cookies=await page.context().cookies('http://127.0.0.1:4000/api/session');
   expect(cookies.some(c=>c.name==='eco_session'&&c.httpOnly)).toBeTruthy();
   if(role==='user'){
    await page.getByText('Bắt đầu',{exact:true}).click({timeout:6000});
    await expect(page.getByText('Ví Eco-Coins của bạn')).toBeVisible();
    await capture('guide');
    await page.getByText('Bỏ qua',{exact:true}).click();
    await page.reload();
    await expect(page.getByText(marker,{exact:true})).toBeVisible();
    await expect(page.getByText('Chào mừng đến EcoLoop!')).toHaveCount(0);
    const me=await page.request.get('http://127.0.0.1:4000/api/me');
    expect(me.ok()).toBeTruthy();
    const balance=(await me.json()).balance;
    await expect(page.getByText(balance.toLocaleString('vi-VN'),{exact:true}).first()).toBeVisible({timeout:8000});
   }
   await capture(role);
   if(role==='user'){
    await page.getByRole('tab',{name:'Quét rác'}).click({timeout:6000});
    await expect(page).toHaveURL(origin+'/user/012');
    await expect(page.getByRole('button',{name:'Chọn ảnh từ thư viện',exact:true})).toBeVisible();
    await capture('camera');
    await page.getByText('Phân loại thủ công',{exact:true}).click();
    await page.getByText('Nhựa PET',{exact:true}).first().click({timeout:8000});
    const press=async name=>page.getByRole('button',{name,exact:true}).last().click({timeout:8000});
    await page.getByLabel('Khối lượng ước tính (kg)',{exact:true}).fill('2.75');
    await press('Lưu & đặt lịch thu gom');
    await page.getByLabel('Địa chỉ thu gom',{exact:true}).fill('24 Nguyễn Thị Minh Khai, Hải Châu');
    await press('Xác nhận vị trí này');
    await press('Tiếp tục chọn khung giờ');
    await press('Tiếp tục xác nhận');
    const created=page.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/orders'),{timeout:15000});
    await press('Xác nhận đặt gom');
    const order=await created;
    expect(order.status()).toBe(201);
    await expect(page).toHaveURL(origin+'/user/022');
    const orderBody=await order.json();
    const jobs=await page.request.get('http://127.0.0.1:4000/api/orders');
    const record=(await jobs.json()).find(j=>j.id===(orderBody.id));
    expect(Number(record.weight)).toBe(2.75);
    expect(record.status).toBe('PENDING');
    await capture('booking');
   }
   expect(errors).toEqual([]);
  }finally{await capture('last-'+role)}
 });
}
