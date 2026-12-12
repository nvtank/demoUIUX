import React,{useState} from 'react';
import {Address} from './address';
import {Capture} from './capture';
import {Spot} from './spotlight';
import {Image,View} from 'react-native';
import {Button,Card,Chips,Field,Hero,Illustration,Label,Note,Row,Stats,c,fmt} from './ui';
import {Entity,PageProps,showDate,states,useData} from './model';
const status=(o:Entity)=>states[o.status]||o.status;
const steps=['Địa điểm','Khối lượng','Thời gian','Xác nhận'];
const slots=['09:00–11:00','13:00–15:00','16:00–18:00'];
function Step({n}:{n:number}){return <><View style={{flexDirection:'row',gap:5}}>{steps.map((x,i)=><View key={x} style={{flex:1,height:4,borderRadius:4,backgroundColor:i<n?c.green:c.border}}/>)}</View><Label muted>BƯỚC {n} / 4 · {steps[n-1].toUpperCase()}</Label></>}
export default function Collections(p:PageProps){
 const {id,go,api,report,run,busy,draft,save}=p;
 const mats=useData<Entity[]>(api,'/materials',[],report);
 const tracking=['022','024','U51','U50'].includes(id);
 const orders=useData<Entity[]>(api,'/orders',[],report,0,tracking?4000:0);
 const addresses=useData<Entity[]>(api,'/addresses',[],report);
 const order=orders.find(o=>o.id===draft.order?.id)||draft.order;
 const messages=useData<Entity[]>(api,id==='U51'&&order?'/orders/'+order.id+'/messages':'',[],report,0,id==='U51'?4000:0);
 const [filter,setFilter]=useState('Tất cả'),[search,setSearch]=useState(''),[weight,setWeight]=useState(String(draft.basket.find(x=>x.material_id===draft.material?.id)?.weight||1)),[note,setNote]=useState(''),[rating,setRating]=useState('5'),[day,setDay]=useState(0),[hour,setHour]=useState(0),[tag,setTag]=useState('');
 const dates=[1,2,3].map(n=>{const date=new Date();date.setDate(date.getDate()+n);return date});
 const dateStrings=dates.map(d=>d.toLocaleDateString('vi-VN',{weekday:'short',day:'2-digit',month:'2-digit'}));
 const basket=draft.basket,total=basket.reduce((sum,x)=>sum+x.weight,0),points=basket.reduce((sum,x)=>sum+x.weight*Number(mats.find(m=>m.id===x.material_id)?.rate||0),0);
 const material=draft.material||mats[0];const numericWeight=Number(weight.replace(',','.'));
 const select=(m:Entity)=>{save({material:m});go('017')};
 const inspect=(o:Entity,index=0)=>{save({order:o});go(o.status==='PENDING'?'022':o.status==='COMPLETED'?['U60','U61','U62'][index%3]:'024')};
 const action=(title:string,next:string,secondary=false)=><Button title={title} onPress={()=>go(next)} secondary={secondary}/>;
 const saveBasket=async(next:string)=>{if(!material||!(numericWeight>0))throw Error('Nhập khối lượng lớn hơn 0.');const item={name:material.name,material_id:material.id,weight:Number(numericWeight.toFixed(3)),note};const updated=[...basket.filter(x=>x.material_id!==item.material_id),item];const cart=await api('/waste-cart','PUT',{revision:draft.revision,items:updated});save({basket:updated,revision:cart.revision});go(next)};
 const list=(list:Entity[])=>list.length?list.map((o,i)=><Row key={o.id} icon="truck" title={'#ECO-'+o.id+' · '+status(o)} sub={showDate(o.scheduled_at)+' · '+o.address+' · '+fmt(o.weight)+' kg'} onPress={()=>inspect(o,i)}/>):<Note>Chưa có lịch thu gom phù hợp.</Note>;
 if(id==='009')return <><Hero tag="AI scan" title="Chạm để quét. Biết cách phân loại." sub="Nhận diện nhựa, giấy và kim loại từ một bức ảnh."/>{action('Mở camera quét rác','012')}<Label>Tác vụ nhanh</Label><Row icon="box" title="Thêm rác thủ công" sub="Chọn vật liệu nếu bạn đã biết loại" onPress={()=>go('016')}/><Row icon="box" title="Giỏ rác của tôi" sub={basket.length+' vật liệu · '+fmt(total)+' kg'} onPress={()=>go('048')}/><Row icon="truck" title="Đặt lịch gom ngay" onPress={()=>go('018')}/></>;
 if(id==='011'||id==='U77'){const visible=orders.filter(o=>id==='U77'?!['COMPLETED','CANCELLED'].includes(o.status):filter==='Tất cả'||o.status==='COMPLETED');return <><Stats items={[[ 'Lịch thu gom',orders.length+' đơn'],['Đã hoàn thành',String(orders.filter(o=>o.status==='COMPLETED').length)]]}/>{id==='011'&&<Chips values={['Tất cả','Đang xử lý','Hoàn thành']} value={filter} set={v=>v==='Đang xử lý'?go('U77'):setFilter(v)}/ >}{list(visible)}{id==='U77'&&action('Về lịch sử','011')}</>}
 if(id==='012')return <><Chips values={['Nhận diện AI','Hướng dẫn']} value="Nhận diện AI" set={v=>{if(v==='Hướng dẫn')go('U56')}}/><Capture {...p}/></>;
 if(id==='U56')return <><Hero tag="Nhận diện vật liệu" title="Quét rõ, phân loại đúng"/><Card><Label>3 bước quét</Label><Label muted>01 · Đặt vật thể trên nền sáng, đơn giản.</Label><Label muted>02 · Đưa vật thể vào khung, giữ máy ổn định.</Label><Label muted>03 · Kiểm tra kết quả, sửa loại rác khi cần.</Label></Card>{action('Mở camera','012')}{action('Phân loại thủ công','016',true)}</>;
 if(id==='013'||id==='014'){
  const scan=draft.scan;
  if(!scan)return <><Note>Chưa có ảnh nhận diện.</Note>{action('Mở camera','012')}</>;
  return <><Image accessibilityLabel="Vật liệu vừa chụp" source={{uri:scan.photo}} style={{width:'100%',height:224,borderRadius:20}}/>
   {id==='013'?<><Hero tag="AI mô phỏng" title="Đã phân tích ảnh"/>{action('Xem kết quả mô phỏng',scan.confidence>=.7?'014':'015')}{action('Chụp lại','012',true)}</>:<>
    <Spot name="G10"><Label muted>AI MÔ PHỎNG · {Math.round(scan.confidence*100)}%</Label><Label big>{scan.material.name}</Label></Spot>
    <Stats items={[[ 'Nhóm vật liệu','Tái chế'],['Điểm dự kiến',fmt(scan.material.rate)+' / kg']]}/>
    <Note>Kiểm tra lại vật liệu trước khi thêm vào giỏ. Kết quả do bộ mô phỏng tạo ra.</Note>
    <Button title="Thêm vào giỏ rác" onPress={()=>select(scan.material)}/>{action('Chọn vật liệu khác','016',true)}{action('Quét lại','012',true)}
   </>}
  </>
 }
 if(id==='015')return <><Illustration kind="bottle"/><Label big>Ảnh hơi tối hoặc bị che khuất</Label><Note>Chụp riêng từng vật thể, giữ camera 20–30 cm.</Note>{action('Quét lại ảnh','012')}{action('Chọn loại rác thủ công','016',true)}</>;
 if(id==='U78'||id==='U79')return <><Hero tag="Phân loại rác" title={id==='U78'?'Rác hữu cơ':'Rác nguy hại'} sub={id==='U78'?'Thức ăn thừa, rau củ, lá cây':'Pin, bóng đèn, chất thải điện tử'}/><Note>{id==='U78'?'Hãy phân loại hữu cơ riêng để xử lý phù hợp.':'Sử dụng điểm tiếp nhận chuyên biệt phù hợp.'}</Note>{action('Về phân loại','016')}</>;
 if(id==='016')return <><Spot name="G11"><Field label="Tìm vật liệu" placeholder="Chai nhựa, hộp giấy, lon..." value={search} set={setSearch}/></Spot><Chips values={['Tái chế','Hữu cơ','Nguy hại']} value="Tái chế" set={v=>v==='Tái chế'?setSearch(''):go(v==='Hữu cơ'?'U78':'U79')}/><Label>Những loại có thể thu gom</Label>{mats.filter(m=>m.name.toLowerCase().includes(search.toLowerCase())).map(m=><Row key={m.id} title={m.name} sub={fmt(m.rate)+' Eco-Coins / kg'} icon="box" onPress={()=>select(m)}/>)}<Note>Pin và rác điện tử cần đưa đến điểm tiếp nhận chuyên biệt.</Note></>;
 if(id==='017')return <><Illustration kind="bottle"/><Label big>{material?.name}</Label><Chips values={mats.map(m=>m.name)} value={material?.name} set={name=>save({material:mats.find(m=>m.name===name)})}/><Spot name="G12"><Field label="Khối lượng ước tính (kg)" value={weight} set={setWeight} number/></Spot><Field label="Ghi chú cho Ve Ve" value={note} set={setNote}/><Stats items={[[ 'Điểm dự kiến',fmt(numericWeight*Number(material?.rate||0))],['Khối lượng',fmt(numericWeight)+' kg']]}/><Button title="Lưu & đặt lịch thu gom" disabled={busy||draft.revision===undefined||!material||!(numericWeight>=.001&&numericWeight<=99999)} onPress={()=>run(()=>saveBasket('018'))}/><Button title="Lưu vào giỏ rác" secondary disabled={busy||draft.revision===undefined||!material||!(numericWeight>=.001&&numericWeight<=99999)} onPress={()=>run(()=>saveBasket('048'))}/></>;
 if(id==='048'||id==='019')return <>{id==='019'?<Step n={2}/>:<Hero tag="Sẵn sàng cho vòng đời mới" title={fmt(total)+' kg'} sub={basket.length+' loại vật liệu · '+fmt(points)+' Eco-Coins dự kiến'}/ >}{basket.map(x=><Row key={x.material_id} icon="box" title={x.name+' · '+fmt(x.weight)+' kg'} sub={x.note} onPress={()=>select(mats.find(m=>m.id===x.material_id)||{id:x.material_id,name:x.name})}/>)}{!basket.length&&<Note>Thêm vật liệu để ước tính khối lượng và đặt lịch gom.</Note>}<Row title="Thêm vật liệu khác" icon="box" onPress={()=>go('016')}/><Spot name={id==='019'?'G16':'G13'}><Stats items={[[ 'Điểm dự kiến',fmt(points)],['Tổng khối lượng',fmt(total)+' kg']]}/></Spot>{basket.map(x=><Button key={'delete'+x.material_id} secondary title={'Xóa '+x.name} disabled={busy} onPress={()=>run(async()=>{
   const items=basket.filter(i=>i.material_id!==x.material_id);
   const cart=await api('/waste-cart','PUT',{revision:draft.revision,items});save({basket:items,revision:cart.revision});
 })}/>)}<Button title={id==='019'?'Tiếp tục chọn khung giờ':'Đặt lịch thu gom'} disabled={!basket.length} onPress={()=>go(id==='019'?'020':'018')}/></>;
 if(id==='018')return <><Step n={1}/><Address {...p} addresses={addresses}/></>;
 if(id==='020')return <><Step n={3}/><Chips values={dateStrings} value={dateStrings[day]} set={d=>setDay(dateStrings.indexOf(d))}/><Label>Khung giờ còn trống</Label>{slots.map((slot,i)=>{
  const row=<Row icon={hour===i?'check':'clock'} title={slot} sub={hour===i?'Đã chọn':'Có thể đặt lịch'} onPress={()=>setHour(i)}/>;
  return hour===i?<Spot name="G17" key={slot}>{row}</Spot>:<React.Fragment key={slot}>{row}</React.Fragment>;
 })}<Note>{draft.address} · {fmt(total)} kg</Note><Button title="Tiếp tục xác nhận" onPress={()=>{const d=dates[day];d.setHours([9,13,16][hour],0,0,0);save({slot:d.toISOString()});go('021')}}/></>;
 if(id==='021')return <><Step n={4}/><Spot name="G18"><Card><Label big>Thông tin thu gom</Label><Label>{p.session.name}</Label><Label muted>{draft.address}</Label><Label>{fmt(total)} kg · {basket.map(x=>x.name).join(', ')}</Label><Label muted>{showDate(draft.slot||'')}</Label></Card></Spot><Hero tag="Điểm dự kiến" title={fmt(points)+' Eco-Coins'}/><Button title="Xác nhận đặt gom" disabled={busy||draft.revision===undefined||!draft.address||!draft.slot||!basket.length} onPress={()=>run(async()=>{const o=await api('/orders','POST',{address:[draft.address,draft.note].filter(Boolean).join(' · '),scheduled_at:draft.slot,items:basket,cartRevision:draft.revision});save({order:o,basket:[],revision:(draft.revision??0)+1});go('022')})}/>{action('Chỉnh sửa thông tin','018',true)}</>;
 if(id==='U82')return <><Hero tag="Đã hủy yêu cầu" title={'#ECO-'+(order?.id||'')} sub="Điểm không bị ảnh hưởng."/><Note>Có thể đặt lịch mới khi bạn sẵn sàng.</Note>{action('Đặt lịch mới','018')}{action('Về trang chủ','008',true)}</>;
 if(id==='U81')return <><Hero tag="Cảm ơn bạn" title="Đánh giá đã được gửi" sub="Một lời khen, thêm động lực cho Ve Ve."/>{action('Về lịch sử thu gom','011')}</>;
 if(!order)return <><Note>Chọn một đơn từ lịch sử thu gom.</Note>{action('Mở lịch sử','011')}</>;
 const oid='/orders/'+order.id;
 if(id==='023'){const reasons=['Tôi muốn đổi thời gian','Chưa đủ khối lượng rác','Tôi đã nhập sai địa chỉ','Lý do khác'];return <><Label>ĐƠN #ECO-{order.id}</Label>{reasons.map(v=><Row key={v} title={v} icon={v===tag?'check':'clock'} onPress={()=>setTag(v)}/>)}<Field label="Ghi chú (không bắt buộc)" value={note} set={setNote}/><Button title="Xác nhận hủy đơn" disabled={busy||!tag||order.status!=='PENDING'} onPress={()=>run(async()=>{await api(oid+'/cancel','POST',{reason:tag,note});go('U82')})}/>{action('Giữ lại lịch thu gom','022',true)}</>}
 if(id==='025')return <><Row icon="user" title={order.shipper_name||'Đối tác Ve Ve'}/><Stats items={[[ 'Đơn hoàn thành','#'+order.id],['Đã thu gom',fmt(order.weight)+' kg']]}/><Label>Một lời khen, thêm động lực</Label><Spot name="G21"><Chips values={['1','2','3','4','5']} value={rating} set={setRating}/></Spot><Chips values={['Đúng giờ','Thân thiện','Cân minh bạch']} value={tag} set={setTag}/><Field label="Chia sẻ trải nghiệm" value={note} set={setNote} multi/><Button title="Gửi đánh giá" disabled={busy||order.status!=='COMPLETED'} onPress={()=>run(async()=>{await api(oid+'/review','POST',{rating:Number(rating),comment:[tag,note].filter(Boolean).join(' · ')});go('U81')})}/></>;
 if(id==='U50')return <><Hero tag={'Đơn #ECO-'+order.id} title={order.shipper_name||'Đối tác Ve Ve'} sub="Thông tin liên hệ chuyến thu gom"/><Note>Liên hệ mô phỏng. Bạn có thể gửi lời nhắn cho Ve Ve trong ứng dụng.</Note>{action('Nhắn tin','U51')}{action('Quay lại theo dõi đơn','024',true)}</>;
 if(id==='U51')return <><Row title={order.shipper_name||'Đối tác Ve Ve'} icon="user" sub={'Đơn #ECO-'+order.id}/>{messages.map(m=><Note key={m.id}>{m.message}</Note>)}<Field label="Tin nhắn" value={note} set={setNote} multi/><Button title="Gửi tin nhắn" disabled={!note.trim()||busy} onPress={()=>run(async()=>{await api(oid+'/messages','POST',{message:note.trim()});save({message:note});go('U52')})}/></>;
 if(id==='U52')return <><Hero tag="Tin nhắn đã gửi" title={draft.message||'Đã gửi tin nhắn'}/>{action('Về đơn đang theo dõi','024')}{action('Nhắn tin tiếp','U51',true)}</>;
 if(['U60','U61','U62'].includes(id))return <><Hero tag="Thu gom hoàn tất" title={fmt(order.weight)+' kg'} sub={'#ECO-'+order.id}/><Card><Label>Thông tin thu gom</Label><Label muted>{showDate(order.scheduled_at)} · {order.address}</Label>{(order.items||[]).map((i:Entity)=><Label key={i.material_id}>{i.name} · {fmt(i.weight)} kg</Label>)}</Card>{action('Về lịch sử thu gom','011')}{action('Đánh giá Ve Ve','025',true)}</>;
 return <><Spot name="G19"><Illustration kind={order.status==='PENDING'?'map':'route'}/></Spot><Label muted>Lộ trình GPS mô phỏng</Label><Hero tag={'ĐƠN #ECO-'+order.id} title={status(order)} sub={order.status==='PENDING'?'Đang tìm người thu gom phù hợp trong bán kính 3 km.':order.address}/><Card><Label>Thông tin chuyến</Label><Label muted>{showDate(order.scheduled_at)}</Label><Label muted>{order.shipper_name||'Đang chờ Ve Ve nhận đơn'}</Label></Card>{order.shipper_id&&<><Spot name="G20" style={{gap:12}}><Row title="Liên hệ Ve Ve" icon="user" onPress={()=>go('U50')}/>{action('Nhắn tin','U51')}</Spot></>}{order.status==='COMPLETED'&&action('Đánh giá sau thu gom','025')}{order.status==='PENDING'&&action('Hủy yêu cầu thu gom','023',true)}{action('Về lịch sử thu gom','011',true)}</>
}
