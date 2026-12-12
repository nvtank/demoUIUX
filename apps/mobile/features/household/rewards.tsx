import React,{useState} from 'react';
import QRCode from 'react-native-qrcode-svg';
import {Spot} from './spotlight';
import {offerArt} from './home';
import {Image,Pressable,View} from 'react-native';
import {Button,Card,Chips,Field,Hero,Illustration,Label,Note,Row,Stats,fmt} from './ui';
import {Entity,PageProps,showDate,useData,voucherSteps} from './model';
const categories=['Tất cả','Xanh','Mua sắm','Đồ dùng'];
export default function Rewards({id,go,api,report,draft,save,run,busy}:PageProps){
 const [version,setVersion]=useState(0),[query,setQuery]=useState(''),[filter,setFilter]=useState(id==='027'?draft.category||'Xanh':'Tất cả'),[scenario,setScenario]=useState('Thành công'),[product,setProduct]=useState<Entity>(),[confirmation,setConfirmation]=useState('');
 const market=id.startsWith('U-');
 const me=useData<Entity>(api,market?'':'/me',{},report,version);
 const vouchers=useData<Entity[]>(api,market?'':'/vouchers',[],report,version);
 const redemptions=useData<Entity[]>(api,market?'':'/redemptions',[],report,version);
 const wallet=useData<Entity[]>(api,id==='033'?'/wallet':'',[],report);
 const products=useData<Entity[]>(api,id==='U-shop'?'/products':'',[],report,version);
 const cart=useData<Entity[]>(api,market?'/cart':'',[],report,version);
 const purchases=useData<Entity[]>(api,id==='U-shop-orders'?'/shop-orders':'',[],report);
 const balance=Number(me.balance||0),v=draft.voucher||vouchers[0],receipt=redemptions.find(r=>r.id===draft.receipt?.id)??draft.receipt;
 const [using,setUsing]=useState(false);
 const [detail,confirm,success,code]=voucherSteps(v);
 const action=(title:string,next:string,secondary=false)=><Button title={title} onPress={()=>go(next)} secondary={secondary}/>;
 const open=(v:Entity)=>{save({voucher:v});go(voucherSteps(v)[0])};
 const offers=(list:Entity[])=>list.length?list.map(v=><Pressable key={v.id} accessibilityRole="button" style={{flexDirection:'row',alignItems:'center',borderWidth:1,borderRadius:18,borderColor:'#DBEAE1',gap:12,padding:12}} onPress={()=>open(v)}><Image source={offerArt(v.name)} style={{width:72,height:72,borderRadius:14}}/><View style={{flex:1}}><Label>{v.name}</Label><Label muted>{v.brand} · {fmt(v.cost)} Eco-Coins</Label></View></Pressable>):<Note>Chưa có ưu đãi phù hợp.</Note>;
 const setQuantity=(p:Entity,qty:number)=>run(async()=>{await api('/cart/'+p.id,'PUT',{quantity:qty});setVersion(n=>n+1);setConfirmation(qty?'Đã cập nhật giỏ hàng.':'Đã xóa sản phẩm khỏi giỏ.');setProduct(undefined)});
 if(id==='U-shop'){const filtered=products.filter(p=>(filter==='Tất cả'||filter===p.category)&&p.name.toLowerCase().includes(query.toLowerCase()));return <><Hero tag="EcoLoop Market" title="Mua sắm đồ dùng" sub="Chọn đồ tái sử dụng cho ngôi nhà của bạn."/><Field label="Tìm sản phẩm" value={query} set={setQuery}/><Chips values={['Tất cả',...new Set(products.map(p=>String(p.category)))]} value={filter} set={setFilter}/>{confirmation&&<Note>{confirmation}</Note>}{filtered.map(p=><Row key={p.id} art icon="shop" title={p.name} sub={fmt(p.price)+'đ · Còn '+p.stock+' sản phẩm'} onPress={()=>setProduct(p)}/>)}{product&&<Card><Label big>{product.name}</Label><Label muted>{product.category} · {fmt(product.price)}đ</Label><Button title="Thêm vào giỏ hàng" disabled={busy||!product.stock} onPress={()=>setQuantity(product,(cart.find(i=>i.product_id===product.id)?.quantity||0)+1)}/></Card>}{!filtered.length&&<Note>Không tìm thấy sản phẩm.</Note>}{action('Giỏ hàng ('+cart.reduce((s,i)=>s+i.quantity,0)+')','U-cart')}{action('Đơn mua của tôi','U-shop-orders',true)}</>}
 if(id==='U-cart')return <>{cart.map(p=><Card key={p.id}><Label>{p.name}</Label><Label muted>{fmt(p.price)}đ × {p.quantity}</Label><View style={{flexDirection:'row',gap:12}}><Button title="−" disabled={busy} onPress={()=>setQuantity(p,p.quantity-1)}/><Button title="+" disabled={busy||p.quantity>=p.stock} onPress={()=>setQuantity(p,p.quantity+1)}/></View></Card>)}{!cart.length&&<Note>Giỏ hàng của bạn đang trống.</Note>}<Stats items={[[ 'Tổng tiền',fmt(cart.reduce((s,p)=>s+p.price*p.quantity,0))+'đ']]}/><Label>Kịch bản thanh toán mô phỏng</Label><Chips values={['Thành công','Đang chờ','Thất bại']} value={scenario} set={setScenario}/><Button title="Thanh toán mô phỏng" disabled={busy||!cart.length} onPress={()=>run(async()=>{await api('/checkout','POST',{scenario:({'Thành công':'success','Đang chờ':'pending','Thất bại':'failed'} as Record<string,string>)[scenario]});go('U-shop-orders')})}/>{action('Tiếp tục mua sắm','U-shop',true)}</>;
 if(id==='U-shop-orders')return <>{purchases.map(o=><Row key={o.id} icon="shop" title={'Đơn mua #'+o.id+' · '+fmt(o.total)+'đ'} sub={showDate(o.created_at)+' · '+o.status}/>)}{!purchases.length&&<Note>Bạn chưa có đơn mua nào.</Note>}{action('Đến cửa hàng','U-shop')}</>;
 if(id==='033'){const rows=wallet.filter(t=>filter==='Tất cả'||(filter==='Tích điểm'?t.amount>0:t.amount<0));return <><Hero tag="Số dư khả dụng" title={fmt(balance)+' Eco-Coins'}/><Chips values={['Tất cả','Tích điểm','Đổi điểm']} value={filter} set={setFilter}/>{rows.map(t=><Row key={t.id} icon={t.amount>0?'leaf':'gift'} title={t.description+' · '+(t.amount>0?'+':'')+fmt(t.amount)} sub={showDate(t.created_at)}/>)}{!rows.length&&<Note>Chưa có giao dịch trong mục này.</Note>}</>}
 if(['026','027','010'].includes(id)){const ordered=[...vouchers].sort((a,b)=>a.cost-b.cost);return <><Spot name="G05"><Hero tag={id==='027'?'Lựa chọn bền vững':'Điểm xanh, quà hay'} title={id==='026'?fmt(balance)+' Eco-Coins':id==='010'?'Sống xanh có thưởng.':'Đổi điểm xanh.'} sub="Tái chế đều tay, đổi quà mỗi ngày."/></Spot><Spot name="G22" style={{gap:12}}><Field label="Tìm ưu đãi" placeholder="Cà phê, mua sắm, đồ dùng..." value={query} set={setQuery}/><Chips values={categories} value={filter} set={setFilter}/></Spot>{id==='026'&&<Row title="Ưu đãi theo sở thích" sub="Khám phá danh mục xanh" icon="gift" onPress={()=>{save({category:filter==='Tất cả'?'Xanh':filter});go('027')}}/>}<Label>{id==='027'?'Danh mục '+filter+' · Điểm thấp → cao':'Được yêu thích tuần này'}</Label>{offers(ordered.filter(v=>(filter==='Tất cả'||(filter==='Xanh'&&v.category==='Ăn uống')||v.category===filter)&&(v.name+' '+v.brand).toLowerCase().includes(query.toLowerCase())))}{action('Ví voucher của tôi','031')}{action('Lịch sử Eco-Coins','033',true)}</>}
 if(['031','U75','U76'].includes(id)){const state=id==='U75'?'USED':id==='U76'?'EXPIRED':'ACTIVE';const rows=redemptions.filter(r=>r.status===state);return <><Spot name="G24"><Chips values={['Có thể dùng','Đã dùng','Hết hạn']} value={id==='U75'?'Đã dùng':id==='U76'?'Hết hạn':'Có thể dùng'} set={k=>go(k==='Đã dùng'?'U75':k==='Hết hạn'?'U76':'031')}/></Spot><Label>{rows.length} voucher</Label>{rows.map(r=><Row key={r.id} art icon="gift" title={r.name} sub={r.brand+' · '+r.code} onPress={state==='ACTIVE'?()=>{const selected=vouchers.find(v=>v.id===r.voucher_id)||r;save({voucher:selected,receipt:r});go(voucherSteps(selected)[3])}:undefined}/>)}{!rows.length&&<Note>Chưa có voucher trong mục này.</Note>}{action('Khám phá ưu đãi','026')}</>}
 if(!v)return <Note>Chọn ưu đãi từ chợ quà xanh.</Note>;
 if(['032','U66','U70','U74'].includes(id)){
   if(!receipt?.code)return <>{action('Mở ví voucher','031')}</>;
   const valid=receipt.status==='ACTIVE'&&Date.parse(receipt.expires_at)>Date.now();
   return <><Label muted>{valid?'CHƯA SỬ DỤNG':receipt.status==='USED'?'ĐÃ DÙNG':'HẾT HẠN'}</Label><Label big>{receipt.name||v.name}</Label>
    {valid&&<Spot name="G25"><View style={{padding:18,alignSelf:'center',backgroundColor:'white'}}><QRCode value={receipt.code} size={180}/></View><Label>{receipt.code}</Label></Spot>}
    <Note>Hạn dùng {new Date(receipt.expires_at).toLocaleString('vi-VN')} · {receipt.brand||v.brand}</Note>
    {valid&&(using?<Card><Label>Dùng voucher này ngay?</Label><Note>Thao tác xác nhận tại quầy chỉ là mô phỏng. Mã sẽ được đánh dấu đã dùng trong ví và không thể dùng lần hai.</Note>
      <Button title="Xác nhận đã sử dụng" disabled={busy} onPress={()=>run(async()=>{
       const used=await api('/redemptions/'+receipt.id+'/use','POST',{code:receipt.code});
       save({receipt:used});setVersion(n=>n+1);go('U75')
      })}/><Button title="Hủy" secondary onPress={()=>setUsing(false)}/></Card>:<Button title="Dùng tại quầy (mô phỏng)" onPress={()=>setUsing(true)}/>)}
    {action('Quay lại ví voucher','031',true)}</>
 }
 if(['030','U65','U69','U73'].includes(id))return <><Hero tag="Quà xanh đã sẵn sàng" title="Đổi quà thành công!" sub={v.name}/><Card><Label>Giao dịch thành công</Label><Label muted>{fmt(v.cost)} Eco-Coins · {receipt?.code}</Label></Card>{action('Mở mã voucher',code)}{action('Mở ví voucher của tôi','031',true)}</>;
 if(['029','U64','U68','U72'].includes(id))return <><Row title={v.name} sub={v.brand} art icon="gift"/><Card><Label>Chi tiết đổi điểm</Label><Label muted>Số dư hiện tại · {fmt(balance)} Eco-Coins</Label><Label muted>Điểm sử dụng · −{fmt(v.cost)}</Label><Label>Số dư sau khi đổi · {fmt(balance-v.cost)}</Label></Card><Note>Voucher sẽ được lưu ngay vào Ví voucher của tôi.</Note><Button title={'Xác nhận đổi '+fmt(v.cost)+' điểm'} disabled={busy||balance<v.cost} onPress={()=>run(async()=>{const r=await api('/vouchers/'+v.id+'/redeem','POST');save({receipt:r});go(success)})}/>{action('Quay lại chi tiết',detail,true)}</>;
 return <><Hero tag={v.brand+' · Ưu đãi độc quyền'} title={v.name}/><Spot name="G23" style={{gap:12}}><Card><Label>Thông tin ưu đãi</Label><Label muted>Điểm cần đổi</Label><Label>{fmt(v.cost)} Eco-Coins</Label><Label muted>Thương hiệu · {v.brand}</Label></Card><Label>Điều kiện sử dụng</Label><Label muted>Mỗi tài khoản đổi một lần. Xuất trình mã tại cửa hàng tham gia.</Label></Spot><Button title={balance<v.cost?'Chưa đủ Eco-Coins':'Đổi với '+fmt(v.cost)+' Eco-Coins'} disabled={!v.stock||balance<v.cost||redemptions.some(r=>r.voucher_id===v.id)} onPress={()=>go(confirm)}/>{action('Về chợ quà xanh','026',true)}</>
}


