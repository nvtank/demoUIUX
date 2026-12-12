import React,{useCallback,useEffect,useRef} from 'react';
import {Pressable,Text,View} from 'react-native';
import Animated,{ZoomIn,useReducedMotion,FadeInDown} from 'react-native-reanimated';
import {Check} from 'lucide-react-native';
import {useRouter} from 'expo-router';
import {palette as p,type} from '../design-system/figma';
import {feedback} from '../services/device';

export default function AuthSuccess({registered}:{registered:boolean}){
 const router=useRouter(),done=useRef(false),reduce=useReducedMotion();
 const finish=useCallback(()=>{
   if(done.current)return;
   done.current=true;
   router.replace('/user/008');
 },[router]);
 useEffect(()=>{feedback(true);const timer=setTimeout(finish,2200);return()=>clearTimeout(timer)},[finish]);
 return <View style={{flex:1,justifyContent:'center',alignItems:'center',padding:24,backgroundColor:'#D1DCD7'}}>
  <Animated.View entering={reduce?undefined:ZoomIn.springify().damping(17)} style={{width:'100%',maxWidth:390,minHeight:350,padding:24,borderRadius:28,alignItems:'center',backgroundColor:p.paper,elevation:8,shadowColor:p.deep,shadowOpacity:.16,shadowRadius:18}}>
   {registered&&!reduce&&Array.from({length:12},(_,i)=><Animated.View key={i} entering={FadeInDown.delay(i*35).duration(400)} style={{position:'absolute',width:6,height:10,borderRadius:2,top:22+i%3*22,left:(5+i*8+'%') as '5%',backgroundColor:[p.leaf,p.accent,p.sun][i%3],transform:[{rotate:i*37+'deg'}]}}/>)}
   <View style={{backgroundColor:p.action,borderRadius:50,width:94,height:94,borderWidth:12,borderColor:p.mint,alignItems:'center',justifyContent:'center'}}>
    <Check color="white" size={36} strokeWidth={3}/>
   </View>
   <Text style={{...type.Title,color:p.ink,marginTop:18,textAlign:'center'}}>{registered?'Đăng ký thành công!':'Chào mừng trở lại!'}</Text>
   <Text style={{...type.Body,color:p.body,marginTop:10,textAlign:'center'}}>{registered?'Tài khoản EcoLoop của bạn đã sẵn sàng.':'Một ngày xanh mới đang chờ bạn.'}</Text>
   <View style={{flex:1}}/>
   <Pressable accessibilityRole="button" onPress={finish} style={{width:'100%',minHeight:54,borderRadius:18,backgroundColor:p.action,justifyContent:'center',alignItems:'center'}}><Text style={{...type.Action,color:'white'}}>Vào trang chủ</Text></Pressable>
  </Animated.View>
 </View>
}
