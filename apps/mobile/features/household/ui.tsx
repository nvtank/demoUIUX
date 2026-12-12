import React from 'react';
import {Image,Pressable,ScrollView,StyleSheet,Text,TextInput,View,ActivityIndicator,KeyboardAvoidingView,Platform} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {BlurView} from 'expo-blur';
import {ArrowLeft,ChevronRight,Gift,Home,ScanLine,Users,UserRound,Leaf,MapPin,Truck,Wallet,Package,Bell,Trophy,MessageCircle,Check,SlidersHorizontal,ShoppingBag,BookOpen,Camera,Clock,CircleHelp,Heart,Menu} from 'lucide-react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
const icons={leaf:Leaf,home:Home,gift:Gift,scan:ScanLine,people:Users,user:UserRound,pin:MapPin,truck:Truck,wallet:Wallet,box:Package,bell:Bell,trophy:Trophy,chat:MessageCircle,check:Check,settings:SlidersHorizontal,shop:ShoppingBag,book:BookOpen,camera:Camera,clock:Clock,help:CircleHelp,heart:Heart,menu:Menu};
export type IconName=keyof typeof icons;
import {RefreshControl} from 'react-native';
import Animated,{useAnimatedStyle,useSharedValue,withTiming,ZoomIn} from 'react-native-reanimated';
import {palette as p,type} from '../../design-system/figma';
import {queries} from '../../services/session';
import {feedback} from '../../services/device';
import {Spot,useGuide} from './spotlight';
export const c={ink:p.ink,green:p.action,mint:p.mint,muted:p.body,border:p.line};
export const Display=React.createContext({dark:false,large:1,contrast:false,reduceMotion:false});
export const fmt=(n:unknown)=>Number(n||0).toLocaleString('vi-VN');
export function Icon({name,size=22}:{name:IconName,size?:number}){const I=icons[name];return <I size={size} color={c.green} strokeWidth={1.8}/>;}
export function Label({children,muted=false,big=false}:{children:React.ReactNode,muted?:boolean,big?:boolean}){const d=React.useContext(Display);return <Text style={{color:d.dark?(muted?'#BFDBD0':'#F5FFF8'):muted&&!d.contrast?c.muted:c.ink,fontSize:(big?20:muted?14:16)*d.large,lineHeight:(big?27:21)*d.large,fontFamily:muted?type.Body.fontFamily:type.Row.fontFamily}}>{children}</Text>}
export function Hero({tag,title,sub}:{tag:string,title:string,sub?:string}){return <LinearGradient colors={[p.deep,p.forest]} start={{x:0,y:0}} end={{x:1,y:1}} style={s.hero}><View style={s.disk}/><View style={[s.disk,{right:-30,top:76,width:128,height:128}]}/><Text style={{color:'#D5ED9B',fontSize:10,fontWeight:'700'}}>{tag.toUpperCase()}</Text><Text style={{color:'white',fontSize:29,lineHeight:35,fontWeight:'800'}}>{title}</Text>{!!sub&&<Text style={{fontSize:14,color:'#D8EFE5',lineHeight:20}}>{sub}</Text>}</LinearGradient>}
export function Row({title,sub,icon='leaf',onPress,art}:{title:string,sub?:string,icon?:IconName,onPress?:()=>void,art?:boolean}){const d=React.useContext(Display);const surface={backgroundColor:d.dark?'#1C3930':'white'};const kids=<><View style={[s.tile,art&&{width:68,height:68,backgroundColor:'#C7E4B4'}]}><Icon name={icon}/></View><View style={{flex:1,gap:2}}><Label>{title}</Label>{!!sub&&<Label muted>{sub}</Label>}</View>{!!onPress&&<ChevronRight size={19} color={c.green}/>}</>;return onPress?<Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>[s.row,surface,pressed&&{opacity:.72}]}>{kids}</Pressable>:<View style={[s.row,surface]}>{kids}</View>}
export function Card({children}:{children:React.ReactNode}){const d=React.useContext(Display);return <View style={[s.card,d.dark&&{backgroundColor:'#1C3930'}]}>{children}</View>}
export function Note({children}:{children:React.ReactNode}){return <Text style={{backgroundColor:c.mint,color:'#215947',fontSize:14,lineHeight:20,padding:14,borderRadius:14}}>{children}</Text>}
export function Button({title,onPress,secondary=false,disabled=false}:{title:string,onPress:()=>void,secondary?:boolean,disabled?:boolean}){const scale=useSharedValue(1);const motion=useAnimatedStyle(()=>({transform:[{scale:scale.value}]}));const d=React.useContext(Display);
 return <Animated.View style={motion}><Pressable disabled={disabled} accessibilityRole="button" onPressIn={()=>{if(!d.reduceMotion)scale.value=withTiming(.975,{duration:90})}} onPressOut={()=>{scale.value=withTiming(1,{duration:110})}} onPress={()=>{feedback();onPress()}} style={({pressed})=>[s.button,secondary&&{backgroundColor:'transparent'},(pressed||disabled)&&{opacity:.5}]}><Text style={{...type.Action,color:secondary?c.green:'white'}}>{title}</Text></Pressable></Animated.View>}
export function Field({label,value,set,placeholder='',number=false,multi=false}:{label:string,value:string,set:(v:string)=>void,placeholder?:string,number?:boolean,multi?:boolean}){const border=useSharedValue<string>(c.border);const style=useAnimatedStyle(()=>({borderColor:border.value}));
 const d=React.useContext(Display);
 return <Animated.View style={[s.field,{backgroundColor:'white'},style]}><Text style={s.small}>{label}</Text><TextInput onFocus={()=>{border.value=withTiming(c.green,{duration:d.reduceMotion?0:120})}} onBlur={()=>{border.value=withTiming(c.border,{duration:d.reduceMotion?0:120})}} accessibilityLabel={label} multiline={multi} keyboardType={number?'decimal-pad':'default'} placeholder={placeholder} placeholderTextColor={c.muted} value={value} onChangeText={set} style={{fontSize:16,color:c.ink,paddingVertical:4,minHeight:multi?72:30}}/></Animated.View>}
export function Chips({values,value,set}:{values:string[],value:string,set:(v:string)=>void}){return <View style={{flexDirection:'row',gap:7,flexWrap:'wrap'}}>{values.map(v=><Pressable accessibilityRole="button" accessibilityState={{selected:v===value}} key={v} onPress={()=>set(v)} style={[s.chip,v===value&&{backgroundColor:c.green}]}><Text style={{fontWeight:'700',fontSize:12,color:v===value?'white':c.green}}>{v}</Text></Pressable>)}</View>}
export function Stats({items}:{items:[string,string][]}){return <View style={{flexDirection:'row',gap:10}}>{items.map(([caption,v])=><View key={caption} style={[s.card,{flex:1}]}><Text style={s.small}>{caption}</Text><Label big>{v}</Label></View>)}</View>}
export function Illustration({kind}:{kind:'bottle'|'map'|'route'|'qr'}){const images={bottle:require('../../assets/household/bottle.png'),map:require('../../assets/household/map.png'),route:require('../../assets/household/route.png'),qr:require('../../assets/household/qr.png')};return <Image accessible accessibilityLabel={{bottle:'Minh họa chai nhựa',map:'Bản đồ minh họa Đà Nẵng',route:'Lộ trình minh họa',qr:'Mã QR minh họa'}[kind]} source={images[kind]} resizeMode={kind==='qr'?'contain':'stretch'} style={{width:kind==='qr'?166:'100%',height:kind==='qr'?166:158,alignSelf:'center',borderRadius:kind==='qr'?0:18}}/>}
const tabs=[['008','Trang chủ','home'],['026','Đổi thưởng','gift'],['012','Quét rác','scan'],['034','Cộng đồng','people'],['039','Cá nhân','user']] as const;
export function Frame({title,group,back,go,tab,modal,children,busy,error,menu}:{title:string,group:string,back:()=>void,go:(id:string)=>void,tab?:string,modal?:boolean,children:React.ReactNode,busy:boolean,error:string,menu:()=>void}){
 const d=React.useContext(Display),inset=useSafeAreaInsets(),guide=useGuide();
 const [refreshing,setRefreshing]=React.useState(false);
 const [navWidth,setNavWidth]=React.useState(0);
 const target=React.useRef(0);
 const x=useSharedValue(0);
 const indicator=useAnimatedStyle(()=>({transform:[{translateX:x.value}]}));
 const home=group==='ECOLOOP  /  HẢI CHÂU';
 const scroll=guide.scroll;
 const refresh=async()=>{setRefreshing(true);try{await queries.refetchQueries({type:'active'})}finally{setRefreshing(false)}};
 const index=tabs.findIndex(t=>t[0]===tab);
 React.useEffect(()=>{
   target.current=(index+.5)*navWidth/5-22;
   x.value=target.current;
 },[index,navWidth,x]);
 return <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{flex:1,backgroundColor:modal?'#CEDBD5':d.dark?'#102B22':'#fff',paddingTop:inset.top,paddingBottom:inset.bottom,justifyContent:'center'}}>
  <Animated.View entering={modal&&!d.reduceMotion?ZoomIn.springify().damping(18):undefined} style={[s.page,d.dark&&{backgroundColor:'#102B22'},modal&&s.dialog]}>
   <View style={s.head}>
    {!home&&<Pressable accessibilityLabel="Quay lại" onPress={back} style={s.iconButton}><ArrowLeft color={c.green} size={21}/></Pressable>}
    <View style={{flex:1}}><Text style={{...type.Micro,color:d.dark?p.leaf:c.green}}>{group.toUpperCase()}</Text>
     <Text accessibilityRole="header" style={{...(home?type.Hero:type.Title),color:d.dark?'#F3FFF8':c.ink,fontSize:(home?28:23)*d.large,lineHeight:(home?33:28)*d.large}}>{title}</Text>
    </View>
    {guide.available&&<Pressable accessibilityRole="button" accessibilityLabel="Mở hướng dẫn" style={[s.iconButton,{borderRadius:24}]} onPress={guide.open}><Icon name="help" size={20}/></Pressable>}
    {home&&<Pressable accessibilityLabel="Mở menu" hitSlop={7} onPress={menu}><Icon name="menu" size={20}/></Pressable>}
   </View>
   <ScrollView ref={scroll} onLayout={guide.updateLayout} onScroll={e=>guide.onScroll(e.nativeEvent.contentOffset.y)}
    onContentSizeChange={(_width,height)=>guide.onContentSize(height)} scrollEventThrottle={16}
    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.green}/>}
    keyboardShouldPersistTaps="handled" contentContainerStyle={{gap:12,padding:24,paddingTop:6,paddingBottom:tab?108:24}}>
    {busy&&<ActivityIndicator color={c.green}/>}
    {!!error&&<Text accessibilityRole="alert" style={{color:'#9F332C',backgroundColor:'#FFEDEA',borderRadius:12,padding:12}}>{error}</Text>}
    {children}
   </ScrollView>
   {tab&&<Spot name="G03" fixed style={{position:'absolute',left:15,right:15,bottom:9}}>
    <BlurView intensity={88} tint="light" style={s.nav} onLayout={e=>setNavWidth(e.nativeEvent.layout.width)}>
     {navWidth>0&&index>=0&&<Animated.View pointerEvents="none" style={[indicator,{position:'absolute',top:10,left:0,width:44,height:36,borderRadius:16,backgroundColor:p.mint}]}/>}
     {tabs.map(([id,label,icon],i)=><Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{selected:tab===id}} key={id}
      onPressIn={()=>{if(!d.reduceMotion)x.value=withTiming((i+.5)*navWidth/5-22,{duration:120})}}
      onPressOut={()=>{x.value=target.current}}
      onPress={()=>{feedback();if(tab!==id||id==='012'||!home&&id==='008')go(id);else scroll.current?.scrollTo({y:0,animated:!d.reduceMotion})}}
      style={{flex:1,alignItems:'center',gap:3,justifyContent:'flex-end'}}>
      <View style={[{padding:7,borderRadius:24},id==='012'&&{backgroundColor:p.leaf,padding:12}]}><Icon name={icon} size={21}/></View>
      <Text numberOfLines={1} style={{...type.Micro,fontSize:10,color:tab===id?c.green:c.muted}}>{label}</Text>
     </Pressable>)}
    </BlurView>
   </Spot>}
  </Animated.View>
 </KeyboardAvoidingView>
}
const s=StyleSheet.create({page:{width:'100%',maxWidth:640,alignSelf:'center',flex:1,backgroundColor:'white'},dialog:{maxWidth:460,maxHeight:'86%',borderRadius:22,width:'94%',flexGrow:0,flexShrink:1,flexBasis:'auto',overflow:'hidden'},head:{paddingHorizontal:24,paddingTop:12,paddingBottom:12,flexDirection:'row',alignItems:'center',gap:12},iconButton:{backgroundColor:p.wash,width:48,height:48,borderRadius:16,alignItems:'center',justifyContent:'center'},hero:{padding:20,borderRadius:22,gap:8,overflow:'hidden',minHeight:116,justifyContent:'center'},disk:{position:'absolute',width:190,height:190,borderRadius:110,backgroundColor:'#8ADD85',opacity:.2,right:-56,top:-62},row:{borderColor:c.border,borderWidth:1,borderRadius:16,backgroundColor:'white',padding:12,flexDirection:'row',alignItems:'center',gap:12,minHeight:60},tile:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',backgroundColor:c.mint},card:{padding:16,borderWidth:1,borderColor:c.border,borderRadius:18,gap:5},button:{minHeight:54,alignItems:'center',justifyContent:'center',padding:10,borderRadius:15,backgroundColor:c.green},field:{paddingHorizontal:14,paddingVertical:8,borderColor:c.border,borderWidth:1,borderRadius:15},small:{fontSize:12,color:c.muted},chip:{borderRadius:20,paddingHorizontal:12,paddingVertical:9,backgroundColor:c.mint},nav:{overflow:'hidden',flexDirection:'row',backgroundColor:'#FFFFFFE8',borderWidth:1,borderColor:c.border,borderRadius:26,paddingVertical:8,elevation:7,shadowColor:'#123B2F',shadowOpacity:.12,shadowRadius:10,shadowOffset:{width:0,height:4}}});

