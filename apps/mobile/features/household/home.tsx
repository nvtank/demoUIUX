import React,{useContext,useEffect,useState} from 'react';
import {Image,Pressable,Text,View,StyleSheet} from 'react-native';
import Animated,{FadeInDown,useReducedMotion} from 'react-native-reanimated';
import {Gesture,GestureDetector} from 'react-native-gesture-handler';
import {LinearGradient} from 'expo-linear-gradient';
import {ChevronRight} from 'lucide-react-native';
import {type,palette as p} from '../../design-system/figma';
import {Display,Icon,Label,Row,fmt} from './ui';
import {Spot} from './spotlight';
import {Entity,voucherSteps,PageProps,useData} from './model';

const actions=[['012','Quét rác','scan'],['048','Giỏ rác','box'],['031','Voucher','gift'],['011','Lịch sử','clock']] as const;
export function offerArt(name:string){
 if(/15%|giỏ/i.test(name))return require('../../assets/photos/groceries.jpg');
 if(/túi/i.test(name))return require('../../assets/photos/bag.jpg');
 if(/ống/i.test(name))return require('../../assets/photos/bamboo.jpg');
 return require('../../assets/photos/coffee.jpg');
}
function Counter({amount}:{amount:number}){
 const deviceReduced=useReducedMotion(),display=useContext(Display),reduced=deviceReduced||display.reduceMotion;
 const [value,setValue]=useState(reduced?amount:0);
 useEffect(()=>{
   if(reduced||!amount){setValue(amount);return}
   let tick=0;
   const timer=setInterval(()=>{tick++;setValue(Math.round(amount*(1-(1-tick/12)**3)));if(tick>=12)clearInterval(timer)},30);
   return()=>clearInterval(timer);
 },[amount,reduced]);
 return <Text style={{...type.Balance,color:'white'}}>{fmt(value)}</Text>
}
type HomeProps=Pick<PageProps,'go'|'save'|'api'|'report'>&{me:Entity;orders:Entity[];address:string;vouchers:Entity[]};
export function Home({go,save,me,orders,address,vouchers,api,report}:HomeProps){
 const d=useContext(Display);
 const wallet=useData<Entity[]>(api,'/wallet',[],report);
 const credit=wallet.find(t=>t.order_id&&Number(t.amount)>0);
 const now=new Date();
 const month=orders.filter(o=>o.status==='COMPLETED'&&new Date(o.scheduled_at).getMonth()===now.getMonth()&&new Date(o.scheduled_at).getFullYear()===now.getFullYear());
 const [offer,setOffer]=useState(0);
 const current=vouchers[offer%vouchers.length];
 const swipe=Gesture.Pan().activeOffsetX([-20,20]).failOffsetY([-16,16]).runOnJS(true).onEnd(e=>{
   if(vouchers.length&&Math.abs(e.translationX)>40)setOffer(i=>(i+(e.translationX<0?1:-1)+vouchers.length)%vouchers.length);
 });
 return <>
  <Pressable accessibilityRole="button" onPress={()=>go('041')} style={[s.row,{minHeight:42}]}>
   <View style={[s.tile,{width:30,height:30}]}><Icon name="pin" size={17}/></View>
   <Text numberOfLines={1} style={{...type.SmallBold,flex:1,color:d.dark?p.mint:p.deep}}>{address||'Thêm địa chỉ của bạn'}</Text>
   <ChevronRight color={p.action} size={20}/>
  </Pressable>
  <Spot name="G02">
   <Animated.View entering={d.reduceMotion?undefined:FadeInDown.duration(240)}>
    <Pressable onPress={()=>go('033')} accessibilityRole="button" style={s.hero}>
     <Image source={require('../../assets/photos/city.jpg')} style={{position:'absolute',right:0,height:'100%',width:'65%'}}/>
     <LinearGradient style={StyleSheet.absoluteFill} start={{x:0,y:0}} end={{x:1,y:0}} colors={[p.deep,p.deep,'#07443100']} locations={[0,.35,1]}/>
     <Text style={{...type.Micro,color:p.leaf}}>VÍ ECO-COINS</Text>
     {me.balance===undefined?<View style={{height:40,borderRadius:10,backgroundColor:'#ffffff22',width:108}}/>:<Counter amount={Number(me.balance)}/>}
     <Text style={{...type.Label,color:p.onDark}}>{credit?'+'+fmt(credit.amount)+' điểm lần gần nhất':'Tích điểm từ mỗi lần thu gom'}</Text>
     <View style={[s.row,{marginTop:14,borderRadius:24,paddingHorizontal:15,minHeight:36,alignSelf:'flex-start',backgroundColor:'white'}]}>
      <Text style={{...type.Label,color:p.deep}}>Xem giao dịch</Text><ChevronRight color={p.deep} size={15}/>
     </View>
    </Pressable>
   </Animated.View>
  </Spot>
  <View style={[s.row,{marginVertical:8}]}>
   {actions.map(([id,title,icon])=><Pressable key={id} accessibilityRole="button" style={{flex:1,gap:6,alignItems:'center'}} onPress={()=>go(id)}>
    <View style={[s.tile,id==='012'&&{backgroundColor:p.leaf}]}><Icon name={icon}/></View>
    <Text style={{...type.Label,color:d.dark?p.mint:p.deep}}>{title}</Text>
   </Pressable>)}
  </View>
  <Pressable accessibilityRole="button" onPress={()=>go('018')} style={[s.row,s.panel,{backgroundColor:p.mint}]}>
   <View style={[s.tile,{width:40,height:40,backgroundColor:'white'}]}><Icon name="truck"/></View>
   <View style={{flex:1}}><Text style={{...type.Action,color:p.deep}}>Đặt lịch thu gom</Text><Text style={{...type.Small,color:p.body}}>Chọn giờ Ve Ve ghé nhà bạn.</Text></View>
   <ChevronRight color={p.action}/>
  </Pressable>
  <View style={[s.row,{marginVertical:12,justifyContent:'space-between'}]}><Label>Tác động của bạn</Label><Pressable accessibilityRole="button" hitSlop={10} onPress={()=>go('038')}><Text style={{...type.SmallBold,color:p.action}}>Chia sẻ</Text></Pressable></View>
  <View style={s.row}>
   {[[ 'Đã tái chế',fmt(month.reduce((sum,o)=>sum+Number(o.weight),0))+' kg','Tháng này'],['Lượt thu gom',String(month.length).padStart(2,'0'),'Xem lịch sử']].map(([k,v,l])=><Pressable key={k} accessibilityRole="button" style={[s.panel,{flex:1,gap:4}]} onPress={()=>go('011')}><Text style={{...type.Label,color:p.body}}>{k}</Text><Text style={{...type.Title,color:p.ink}}>{v}</Text><Text style={{...type.Detail,color:p.forest}}>{l}</Text></Pressable>)}
  </View>
  <Row title="Thử thách xanh" icon="trophy" sub="Xem nhiệm vụ cộng đồng" onPress={()=>go('036')}/>
  <Label big>Ưu đãi dành cho bạn</Label>
  {current&&<GestureDetector gesture={swipe}><View collapsable={false}><Pressable style={[s.panel,s.row]} onPress={()=>{save({voucher:current});go(voucherSteps(current)[0])}}>
   <Image source={offerArt(current.name)} style={{width:80,height:80,borderRadius:14}}/>
   <View style={{flex:1,gap:4}}><Text style={{...type.Section,color:p.ink}}>{current.name}</Text><Text style={{...type.Body,color:p.forest}}>{current.brand} · {fmt(current.cost)} điểm</Text></View>
  </Pressable></View></GestureDetector>}
  <Row title="Tất cả ưu đãi" icon="gift" onPress={()=>go('026')}/>
  <Row title="Mua sắm đồ dùng" icon="shop" onPress={()=>go('U-shop')}/>
  <Label big>Sống xanh mỗi ngày</Label>
  <Image source={require('../../assets/photos/sorting.jpg')} style={{width:'100%',height:140,borderRadius:18}}/>
  <Row title="Cẩm nang phân loại" icon="book" onPress={()=>go('009')}/>
  <Row title="3 bước để chai nhựa sẵn sàng tái chế" icon="leaf" onPress={()=>go('037')}/>
 </>
}
const s=StyleSheet.create({
 row:{flexDirection:'row',gap:10,alignItems:'center'},
 tile:{borderRadius:16,width:48,height:48,alignItems:'center',justifyContent:'center',backgroundColor:p.wash},
 hero:{backgroundColor:p.deep,borderRadius:22,minHeight:178,padding:20,justifyContent:'center',overflow:'hidden',gap:3},
 panel:{padding:12,borderRadius:18,backgroundColor:p.wash}
});
