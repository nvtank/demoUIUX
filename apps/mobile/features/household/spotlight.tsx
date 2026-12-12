import React,{createContext,useCallback,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {Modal,Pressable,ScrollView,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useIsFocused} from '@react-navigation/native';
import {guideKey,placement,stepsFor} from './guides';
import {palette as p,type} from '../../design-system/figma';

type Box={x:number;y:number;w:number;h:number};
type ContextValue={
 register:(key:string,view:View|null)=>void;
 scroll:React.RefObject<ScrollView|null>;
 offset:React.MutableRefObject<number>;
 available:boolean;open:()=>void;
};
const context=createContext<ContextValue|null>(null);
export function useGuide(){return useContext(context)!}
export function Spot({name,children,style}:{name:string;children:React.ReactNode;style?:React.ComponentProps<typeof View>['style']}){
 const {register}=useGuide();
 const assign=useCallback((v:View|null)=>register(name,v),[name,register]);
 return <View style={style} collapsable={false} ref={assign}>{children}</View>
}
const shade='#081611A3';
export function Spotlight({route,uid,children}:{route:string;uid:number;children:React.ReactNode}){
 const focused=useIsFocused(),insets=useSafeAreaInsets(),{width,height}=useWindowDimensions();
 const refs=useRef(new Map<string,View>()),scroll=useRef<ScrollView>(null),offset=useRef(0);
 const [index,setIndex]=useState(-1),[box,setBox]=useState<Box>(),[cardHeight,setCardHeight]=useState(230);
 const steps=useMemo(()=>stepsFor(route),[route]),step=steps[index];
 const register=useCallback((name:string,v:View|null)=>{if(v)refs.current.set(name,v);else refs.current.delete(name)},[]);
 const open=useCallback(()=>{setIndex(0)},[]);
 const value=useMemo(()=>({register,scroll,offset,open,available:!!steps.length}),[steps,open,register]);
 const key=guideKey(uid);
 useEffect(()=>{
   if(route!=='008'||!focused)return;
   let active=true;
   AsyncStorage.getItem(key).then(seen=>{if(active&&!seen)open()}).catch(()=>{});
   return()=>{active=false};
 },[key,route,focused,open]);
 const close=()=>{
   setIndex(-1);
   if(route==='008')void AsyncStorage.setItem(key,'seen').catch(()=>{});
 };
 useEffect(()=>{
   setBox(undefined);
   if(!focused||!step||step.id==='G01'||step.id==='G27')return;
   let live=true,retry:ReturnType<typeof setTimeout>|undefined;
   function measure(attempt:number){
    if(!live)return;
    const ref=refs.current.get(step.id)??refs.current.get('primary');
    if(!ref){if(attempt<5)retry=setTimeout(()=>measure(attempt+1),100);return}
    ref.measureInWindow((x,y,w,h)=>{
      if(!live||!w||!h)return;
      const top=insets.top+96,bottom=height-insets.bottom-110;
      if(attempt===0&&step.id!=='G03'&&(y<top||y+Math.min(h,220)>bottom)){
        scroll.current?.scrollTo({y:Math.max(0,offset.current+y-top),animated:false});
        retry=setTimeout(()=>measure(1),120);
        return;
      }
      const left=Math.max(0,x-4),start=Math.max(insets.top,y-4);
      setBox({x:left,y:start,w:Math.max(0,Math.min(w+8,width-left)),h:Math.max(0,Math.min(h+8,height-start-insets.bottom,height*.40))});
    });
   }
   const timer=setTimeout(()=>measure(0),220);
   return()=>{live=false;clearTimeout(timer);clearTimeout(retry)};
 },[step,width,height,focused,insets.top,insets.bottom]);
 const top=box?placement(box.y,box.h,height,cardHeight,insets.top,insets.bottom):Math.max(insets.top,(height-cardHeight)/2);
 return <context.Provider value={value}>{children}
 {step&&focused&&<Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={close}>
   <View style={{flex:1}} accessibilityViewIsModal>
    {box?<View style={StyleSheet.absoluteFill}>
     <View style={{height:box.y,backgroundColor:shade}}/>
     <View style={{flexDirection:'row',height:box.h}}>
      <View style={{width:box.x,backgroundColor:shade}}/>
      <View style={{width:box.w,borderColor:p.leaf,borderWidth:2,borderRadius:22}}/>
      <View style={{flex:1,backgroundColor:shade}}/>
     </View>
     <View style={{flex:1,backgroundColor:shade}}/>
    </View>:<View style={[StyleSheet.absoluteFill,{backgroundColor:shade}]}/>}
    <View onLayout={e=>setCardHeight(e.nativeEvent.layout.height)} style={{position:'absolute',top,width:Math.min(390,width-48),alignSelf:'center',maxHeight:height-insets.top-insets.bottom-24,borderRadius:24,backgroundColor:p.paper,paddingHorizontal:20,paddingVertical:16,gap:9}}>
     <View style={s.row}><Text style={{...type.Micro,flex:1,color:p.action}}>{route==='008'?'BẮT ĐẦU':'HƯỚNG DẪN'}  ·  {index+1}/{steps.length}</Text>
      <Pressable accessibilityRole="button" onPress={close} style={[s.button,{paddingHorizontal:20}]}><Text style={s.link}>Bỏ qua</Text></Pressable>
     </View>
     <ScrollView style={{flexShrink:1}}><Text accessibilityRole="header" style={{...type.Subhead,color:p.ink}}>{step.title}</Text>
     <Text style={{...type.Body,color:p.body,marginTop:6}}>{step.body}</Text></ScrollView>
     <View style={s.row}>{steps.map((item,i)=><View key={item.id} style={{flex:1,height:4,borderRadius:4,backgroundColor:i<=index?p.action:p.line}}/>)}</View>
     <View style={s.row}>
      <Pressable accessibilityRole="button" disabled={!index} onPress={()=>setIndex(index-1)} style={[s.button,{flex:1,opacity:index?1:.5}]}><Text style={s.link}>Quay lại</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={()=>index===steps.length-1?close():setIndex(index+1)} style={[s.button,{flex:1.75,backgroundColor:p.action}]}><Text style={{...type.Action,color:'white'}}>{step.next}</Text></Pressable>
     </View>
    </View>
   </View>
 </Modal>}
 </context.Provider>
}
const s=StyleSheet.create({row:{flexDirection:'row',alignItems:'center',gap:8},button:{alignItems:'center',justifyContent:'center',backgroundColor:p.wash,minHeight:48,borderRadius:16},link:{...type.SmallBold,color:p.deep}});
