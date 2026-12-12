import {test,expect} from '@playwright/test';
import express from 'express';
import {resolve} from 'node:path';
import {once} from 'node:events';
const origin=process.env.ECOLOOP_TEST_WEB_URL||'http://127.0.0.1:8081';
const api=process.env.ECOLOOP_TEST_API_URL||'http://127.0.0.1:4000/api';
const password=process.env.ECOLOOP_TEST_PASSWORD||'EcoLoop-demo-2026';
let server;
test.beforeAll(async()=>{
 if(process.env.ECOLOOP_TEST_WEB_URL)return;
 const app=express(),root=resolve('apps/mobile/dist');
 app.use(express.static(root));app.use((_req,res)=>res.sendFile(resolve(root,'index.html')));
 server=app.listen(8081,'127.0.0.1');
 await once(server,'listening');
});
test.afterAll(()=>server?.close());
test.use({viewport:{width:390,height:884},locale:'vi-VN'});
test.setTimeout(75000);
async function expectGuideTarget(page,id){
 const target=page.getByTestId('guide-target-'+id);
 const highlight=page.getByTestId('guide-highlight');
 const card=page.getByTestId('guide-card');
 await expect.poll(async()=>{
  const [control,outline,tooltip]=await Promise.all([target.boundingBox(),highlight.boundingBox(),card.boundingBox()]);
  if(!control||!outline||!tooltip)return false;
  const overlap=tooltip.y<outline.y+outline.height&&tooltip.y+tooltip.height>outline.y;
  const coversNav=id!=='G03'||(outline.x<control.x&&outline.y<control.y
   &&outline.x+outline.width>control.x+control.width&&outline.y+outline.height>control.y+control.height);
  return Math.abs(outline.x-control.x)<=5&&Math.abs(outline.y-control.y)<=5
   &&Math.abs(outline.width-control.width)<=9&&Math.abs(outline.height-control.height)<=9&&!overlap&&coversNav;
 }).toBe(true);
}
for(const [role,path,marker] of [['user','/user/008','VÍ ECO-COINS'],['shipper','/shipper/S051','Đang nhận đơn'],['admin','/admin/A078','Giám sát Ve Ve']]){
 test('demo '+role,async({page},info)=>{
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log('Rendering error',e.message.slice(0,400))});
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/session'))console.log('HTTP',r.status(),new URL(r.url()).pathname)});
  const capture=async name=>{await page.waitForTimeout(550);await page.screenshot({path:info.outputPath(name+'.png')})};
  try{
   await page.goto(origin+'/user/003');
   await page.getByLabel('Email hoặc số điện thoại',{exact:true}).fill(role+'@ecoloop.demo',{timeout:12000});
   await page.getByLabel('Mật khẩu',{exact:true}).fill(password);
   await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
   await expect(page).toHaveURL(origin+path,{timeout:13000});
   await expect(page.getByText(marker,{exact:true}).first()).toBeVisible({timeout:12000});
   const cookies=await page.context().cookies(api+'/session');
   expect(cookies.some(c=>c.name==='eco_session'&&c.httpOnly)).toBeTruthy();
   if(role==='user'){
    await page.getByText('Bắt đầu',{exact:true}).click({timeout:6000});
    await expect(page.getByText('Ví Eco-Coins của bạn')).toBeVisible();
    await expectGuideTarget(page,'G02');
    await capture('guide');
    await page.getByRole('button',{name:'Tiếp tục',exact:true}).click();
    await expectGuideTarget(page,'G03');
    await page.getByRole('button',{name:'Quay lại',exact:true}).click();
    await expectGuideTarget(page,'G02');
    await page.getByText('Bỏ qua',{exact:true}).click();
    await page.reload();
    await expect(page.getByText(marker,{exact:true})).toBeVisible();
    await expect(page.getByText('Chào mừng đến EcoLoop!')).toHaveCount(0);
    const me=await page.request.get(api+'/me');
    expect(me.ok()).toBeTruthy();
    const balance=(await me.json()).balance;
    await expect(page.getByText(balance.toLocaleString('vi-VN'),{exact:true}).first()).toBeVisible({timeout:8000});
   }
   await capture(role);
   if(role==='user'){
    await page.getByRole('tab',{name:'Quét rác'}).click({timeout:6000});
    await expect(page).toHaveURL(origin+'/user/012');
    await expect(page.getByRole('button',{name:'Chọn ảnh từ thư viện',exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Mở hướng dẫn'}).click();
    await expect(page.getByText('Đưa vật vào khung',{exact:true})).toBeVisible();
    await expectGuideTarget(page,'G04');
    await page.getByRole('button',{name:'Tiếp tục',exact:true}).click();
    await expectGuideTarget(page,'G09');
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('guide-card')).toHaveCount(0);
    await capture('camera');
    await page.getByText('Phân loại thủ công',{exact:true}).click();
    await page.getByText('Nhựa PET',{exact:true}).first().click({timeout:8000});
    const press=async name=>page.getByRole('button',{name,exact:true}).last().click({timeout:8000});
    await page.getByLabel('Khối lượng ước tính (kg)',{exact:true}).fill('2.75');
    await press('Lưu & đặt lịch thu gom');
    await page.getByLabel('Địa chỉ thu gom',{exact:true}).fill('24 Nguyễn Thị Minh Khai, Hải Châu');
    await press('Xác nhận vị trí này');
    await press('Tiếp tục chọn khung giờ');
    await page.setViewportSize({width:320,height:568});
    await page.getByText('13:00–15:00',{exact:true}).click();
    await page.getByRole('button',{name:'Mở hướng dẫn'}).click();
    await expect(page.getByTestId('guide-target-G17')).toContainText('13:00–15:00');
    await expectGuideTarget(page,'G17');
    await page.keyboard.press('Escape');
    await page.setViewportSize({width:390,height:884});
    await press('Tiếp tục xác nhận');
    const created=page.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/orders'),{timeout:15000});
    await press('Xác nhận đặt gom');
    const order=await created;
    expect(order.status()).toBe(201);
    await expect(page).toHaveURL(origin+'/user/022');
    const orderBody=await order.json();
    const jobs=await page.request.get(api+'/orders');
    const record=(await jobs.json()).find(j=>j.id===(orderBody.id));
    expect(Number(record.weight)).toBe(2.75);
    expect(record.status).toBe('PENDING');
    await capture('booking');
   }
   expect(errors).toEqual([]);
  }finally{await capture('last-'+role)}
 });
}
