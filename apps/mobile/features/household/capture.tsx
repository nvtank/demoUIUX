import React,{useRef,useState} from 'react';
import {Image,View} from 'react-native';
import {CameraView,useCameraPermissions} from 'expo-camera';
import {useIsFocused} from '@react-navigation/native';
import {useRouter} from 'expo-router';
import {Button,Label,Note,Row,c} from './ui';
import {Spot} from './spotlight';
import {PageProps} from './model';
import {pickPhoto,compressPhoto,feedback} from '../../services/device';

export function Capture({api,save,run,busy,go}:PageProps){
 const camera=useRef<CameraView>(null);
 const [permission,request]=useCameraPermissions();
 const focused=useIsFocused(),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 const [preview,setPreview]=useState('');
 const router=useRouter();
 const take=(library:boolean)=>run(async()=>{
   let photo:string|undefined;
   if(library)photo=await pickPhoto();
   else{
    const shot=await camera.current?.takePictureAsync({quality:.75});
    if(!shot?.uri)throw Error('Không lấy được ảnh. Thử chọn từ thư viện.');
    photo=await compressPhoto(shot.uri);
   }
   if(!photo)return;
   setPreview(photo);
   try{
    const scan=await api('/scans','POST',{photo});
    save({scan:{...scan,photo},material:scan.material});
    feedback(true);
    router.push('/user/013');
   }finally{setPreview('')}
 });
 return <>
  <Spot name="G04">
   <View style={{height:220,backgroundColor:c.mint,borderRadius:20,overflow:'hidden',justifyContent:'center',alignItems:'center'}}>
    {preview?<Image source={{uri:preview}} style={{height:'100%',width:'100%'}}/>:
     focused&&permission?.granted&&!failed?<CameraView ref={camera} facing="back" style={{width:'100%',height:'100%'}} onCameraReady={()=>setReady(true)} onMountError={()=>setFailed(true)}/>:
     <View style={{padding:22,gap:10}}><Label>{failed?'Camera không khả dụng':'Cho phép dùng camera để quét rác'}</Label>
      {!failed&&permission?.canAskAgain&&<Button title="Cho phép camera" onPress={()=>run(async()=>{await request()})}/>}
      <Label muted>Cũng có thể chọn ảnh từ thư viện bên dưới.</Label></View>}
    {ready&&!failed&&<View pointerEvents="none" style={{position:'absolute',top:16,bottom:16,left:34,right:34,borderRadius:18,borderWidth:2,borderColor:'#C6EE8A'}}/>}
   </View>
  </Spot>
  <Label>Đưa một vật thể vào khung</Label>
  <Label muted>Đặt trên nền đơn giản, đủ ánh sáng và giữ điện thoại ổn định.</Label>
  <Note>AI mô phỏng. Ảnh được lưu trong tài khoản khi nhận diện. Ve Ve sẽ xác nhận vật liệu khi thu gom.</Note>
  <Row icon="box" title="Phân loại thủ công" sub="Chọn loại rác nếu không tiện chụp" onPress={()=>go('016')}/>
  <Spot name="G09"><Button title={preview?'Đang nhận diện…':'Chụp & nhận diện'} disabled={busy||!ready||failed} onPress={()=>take(false)}/></Spot>
  <Button title="Chọn ảnh từ thư viện" secondary disabled={busy} onPress={()=>take(true)}/>
 </>
}
