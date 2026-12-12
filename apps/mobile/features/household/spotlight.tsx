import React,{createContext,useCallback,useContext,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {AccessibilityInfo,BackHandler,Keyboard,Platform,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useIsFocused} from '@react-navigation/native';
import {guideKey,placement,stepsFor} from './guides';
import {palette as p,type} from '../../design-system/figma';

type Box={x:number;y:number;w:number;h:number;radius:number};
type Anchor={view:View;fixed:boolean};
type ContextValue={
 register:(key:string,anchor:Anchor|null)=>void;
 scroll:React.RefObject<ScrollView|null>;
 onScroll:(offset:number)=>void;
 onContentSize:(height:number)=>void;
 updateLayout:()=>void;
 available:boolean;open:()=>void;
};
const context=createContext<ContextValue|null>(null);
export function useGuide(){return useContext(context)!}
export function Spot({name,children,style,fixed=false}:{name:string;children:React.ReactNode;style?:React.ComponentProps<typeof View>['style'];fixed?:boolean}){
 const {register,updateLayout}=useGuide();
 const assign=useCallback((view:View|null)=>register(name,view?{view,fixed}:null),[name,fixed,register]);
 return <View testID={'guide-target-'+name} style={style} collapsable={false} ref={assign} onLayout={updateLayout}>{children}</View>;
}
const shade='#081611A3';
const gutter=12;
const separation=16;

export function Spotlight({route,uid,children}:{route:string;uid:number;children:React.ReactNode}){
 const focused=useIsFocused(),insets=useSafeAreaInsets();
 const root=useRef<View>(null),heading=useRef<View>(null),scroll=useRef<ScrollView>(null);
 const anchors=useRef(new Map<string,Anchor>()),offset=useRef(0),contentHeight=useRef(0);
 const measure=useRef<()=>void>(undefined),frame=useRef<number>(undefined);
 const [size,setSize]=useState({width:0,height:0});
 const [index,setIndex]=useState(-1),[cardHeight,setCardHeight]=useState(0);
 const [result,setResult]=useState<{id:string;box?:Box}>();
 const steps=useMemo(()=>stepsFor(route),[route]),step=focused?steps[index]:undefined;
 const updateLayout=useCallback(()=>{
   if(!measure.current||frame.current!==undefined)return;
   frame.current=requestAnimationFrame(()=>{frame.current=undefined;measure.current?.()});
 },[]);
 const register=useCallback((name:string,anchor:Anchor|null)=>{
   if(anchor)anchors.current.set(name,anchor);
   else anchors.current.delete(name);
   updateLayout();
 },[updateLayout]);
 const onScroll=useCallback((y:number)=>{offset.current=y;updateLayout()},[updateLayout]);
 const onContentSize=useCallback((height:number)=>{contentHeight.current=height;updateLayout()},[updateLayout]);
 const open=useCallback(()=>{Keyboard.dismiss();setResult(undefined);setIndex(0)},[]);
 const value=useMemo(()=>({register,scroll,onScroll,onContentSize,updateLayout,open,available:!!steps.length}),[steps,open,register,onScroll,onContentSize,updateLayout]);
 const key=guideKey(uid);
 useEffect(()=>{
   if(route!=='008'||!focused)return;
   let active=true;
   AsyncStorage.getItem(key).then(seen=>{if(active&&!seen)open()}).catch(()=>{});
   return()=>{active=false};
 },[key,route,focused,open]);
 const close=useCallback(()=>{
   setIndex(-1);
   setResult(undefined);
   if(route==='008')void AsyncStorage.setItem(key,'seen').catch(()=>{});
 },[key,route]);
 useEffect(()=>{
   if(!step)return;
   if(Platform.OS==='web'){
     const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')close()};
     document.addEventListener('keydown',onKey);
     return()=>document.removeEventListener('keydown',onKey);
   }
   const sub=BackHandler.addEventListener('hardwareBackPress',()=>{close();return true});
   return()=>sub.remove();
 },[step,close]);

 const {width,height}=size;
 const safeTop=insets.top+gutter,safeBottom=height-insets.bottom-gutter;
 useLayoutEffect(()=>{
   if(!step||!width||!height)return;
   let active=true,revision=0;
   let requestedOffset:number|undefined;
   const id=step.id;
   const setBox=(box?:Box)=>setResult(previous=>{
     const old=previous?.box;
     if(previous?.id===id&&old?.x===box?.x&&old?.y===box?.y&&old?.w===box?.w&&old?.h===box?.h&&old?.radius===box?.radius)return previous;
     return {id,box};
   });
   measure.current=()=>{
     const version=++revision;
     const anchor=anchors.current.get(id);
     if(!anchor){setBox();return}
     root.current?.measureInWindow((rootX,rootY)=>{
       if(!active||version!==revision)return;
       anchor.view.measureInWindow((x,y,w,h)=>{
         if(!active||version!==revision)return;
         const draw=(top:number,bottom:number,scrollHeight?:number)=>{
           if(!active||version!==revision)return;
           const targetY=y-rootY;
           const topEdge=anchor.fixed?top:Math.max(safeTop,top);
           const bottomEdge=anchor.fixed?bottom:Math.min(safeBottom,bottom);
           const available=bottomEdge-topEdge;
           if(scrollHeight&&available>0&&h>0){
             const targetHeight=Math.min(h,Math.max(0,available-8));
             const visibleY=Math.max(topEdge+4,Math.min(targetY,bottomEdge-targetHeight-4));
             const nextOffset=Math.max(0,Math.min(Math.max(0,contentHeight.current-scrollHeight),offset.current+targetY-visibleY));
             if(Math.abs(offset.current-nextOffset)>2&&(requestedOffset===undefined||Math.abs(requestedOffset-nextOffset)>2)){
               requestedOffset=nextOffset;
               scroll.current?.scrollTo({y:nextOffset,animated:false});
               updateLayout();
               return;
             }
           }
           const left=Math.max(0,Math.round(x-rootX-4)),right=Math.min(width,Math.round(x-rootX+w+4));
           const start=Math.max(topEdge,Math.round(targetY-4)),end=Math.min(bottomEdge,Math.round(targetY+h+4));
           setBox(right>left&&end>start?{x:left,y:start,w:right-left,h:end-start,radius:anchor.fixed?30:18}:undefined);
         };
         const viewport=scroll.current?.getNativeScrollRef();
         if(anchor.fixed||!viewport){draw(0,height);return}
         viewport.measureInWindow((_x,scrollY,_w,scrollHeight)=>{
           const scrollTop=scrollY-rootY;
           const nav=anchors.current.get('G03');
           if(nav)nav.view.measureInWindow((_navX,navY)=>draw(scrollTop,Math.min(scrollTop+scrollHeight,navY-rootY-4),scrollHeight));
           else draw(scrollTop,scrollTop+scrollHeight,scrollHeight);
         });
       });
     });
   };
   updateLayout();
   return()=>{
     active=false;
     measure.current=undefined;
     if(frame.current!==undefined)cancelAnimationFrame(frame.current);
     frame.current=undefined;
   };
 },[step,width,height,safeTop,safeBottom,updateLayout]);

 const ready=!!step&&result?.id===step.id;
 const box=ready?result?.box:undefined;
 const availableAbove=box?box.y-safeTop-separation:0;
 const availableBelow=box?safeBottom-box.y-box.h-separation:0;
 const room=Math.max(0,safeBottom-safeTop);
 const maxCardHeight=box?Math.min(room,Math.max(160,availableAbove,availableBelow)):room;
 const card=cardHeight?Math.min(maxCardHeight,cardHeight):maxCardHeight;
 const top=box?placement(box.y,box.h,height,card,insets.top,insets.bottom):Math.max(safeTop,(height-card)/2);
 useEffect(()=>{
   if(!ready)return;
   const id=requestAnimationFrame(()=>{
     const title=heading.current;
     if(Platform.OS==='web') (title as unknown as HTMLElement|null)?.focus();
     else if(title)AccessibilityInfo.sendAccessibilityEvent(title,'focus');
   });
   return()=>cancelAnimationFrame(id);
 },[ready,step]);
 return <context.Provider value={value}>
  <View ref={root} collapsable={false} style={{flex:1}} onLayout={e=>{
    const {width,height}=e.nativeEvent.layout;
    setSize(s=>s.width===width&&s.height===height?s:{width,height});
  }}>
   <View style={{flex:1}} accessibilityElementsHidden={!!step} importantForAccessibility={step?'no-hide-descendants':'auto'}>{children}</View>
   {step&&<View style={StyleSheet.absoluteFill} accessibilityViewIsModal role="dialog" aria-modal>
     {box?<View style={StyleSheet.absoluteFill}>
       <View style={{height:box.y,backgroundColor:shade}}/>
       <View style={{flexDirection:'row',height:box.h}}>
        <View style={{width:box.x,backgroundColor:shade}}/>
        <View testID="guide-highlight" style={{width:box.w,borderColor:p.leaf,borderWidth:2,borderRadius:box.radius}}/>
        <View style={{flex:1,backgroundColor:shade}}/>
       </View>
       <View style={{flex:1,backgroundColor:shade}}/>
      </View>:<View style={[StyleSheet.absoluteFill,{backgroundColor:shade}]}/>}
     <View testID="guide-card" onLayout={e=>setCardHeight(e.nativeEvent.layout.height)}
      style={[s.card,{top,width:Math.min(390,width-32),maxHeight:maxCardHeight,opacity:ready?1:0}]} pointerEvents={ready?'auto':'none'}>
      <View style={s.row}><Text style={{...type.Micro,flex:1,color:p.action}}>{route==='008'?'BẮT ĐẦU':'HƯỚNG DẪN'}  ·  {index+1}/{steps.length}</Text>
       <Pressable accessibilityRole="button" onPress={close} style={[s.button,{paddingHorizontal:16}]}><Text style={s.link}>Bỏ qua</Text></Pressable>
      </View>
      <ScrollView style={{flexShrink:1}}>
       <View ref={heading} collapsable={false} accessible accessibilityRole="header" tabIndex={Platform.OS==='web'?-1:undefined}>
        <Text style={{...type.Subhead,color:p.ink}}>{step.title}</Text>
       </View>
       <Text style={{...type.Body,color:p.body,marginTop:6}}>{step.body}</Text>
      </ScrollView>
      <View style={s.row}>{steps.map((item,i)=><View key={item.id} style={{flex:1,height:4,borderRadius:4,backgroundColor:i<=index?p.action:p.line}}/>)}</View>
      <View style={s.row}>
       <Pressable accessibilityRole="button" disabled={!index} onPress={()=>setIndex(index-1)} style={[s.button,{flex:1,opacity:index?1:.5}]}><Text style={s.link}>Quay lại</Text></Pressable>
       <Pressable accessibilityRole="button" onPress={()=>index===steps.length-1?close():setIndex(index+1)} style={[s.button,{flex:1.75,backgroundColor:p.action}]}><Text style={{...type.Action,color:'white'}}>{step.next}</Text></Pressable>
      </View>
     </View>
    </View>}
  </View>
 </context.Provider>;
}
const s=StyleSheet.create({
 card:{position:'absolute',alignSelf:'center',borderRadius:24,backgroundColor:p.paper,paddingHorizontal:18,paddingVertical:12,gap:8},
 row:{flexDirection:'row',alignItems:'center',gap:8},
 button:{alignItems:'center',justifyContent:'center',backgroundColor:p.wash,minHeight:44,borderRadius:16},
 link:{...type.SmallBold,color:p.deep}
});
