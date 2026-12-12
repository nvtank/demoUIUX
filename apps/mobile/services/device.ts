import * as Picker from 'expo-image-picker';
import {manipulateAsync,SaveFormat} from 'expo-image-manipulator';
import * as Location from 'expo-location';
import {Platform} from 'react-native';
import * as Haptics from 'expo-haptics';

export function feedback(success=false){
 if(Platform.OS!=='web')void (success?Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success):Haptics.selectionAsync()).catch(()=>{});
}
export async function compressPhoto(uri:string){
 const image=await manipulateAsync(uri,[{resize:{width:800}}],{format:SaveFormat.JPEG,base64:true,compress:0.68});
 if(!image.base64||image.base64.length>1599900)throw Error('Ảnh quá lớn, vui lòng chọn ảnh khác.');
 return 'data:image/jpeg;base64,'+image.base64;
}
export async function pickPhoto(camera=false){
 if(camera&&Platform.OS!=='web'&&!(await Picker.requestCameraPermissionsAsync()).granted)
   throw Error('Cần quyền camera. Bạn cũng có thể chọn ảnh có sẵn.');
 const options:Picker.ImagePickerOptions={mediaTypes:['images'],quality:.8};
 const result=camera?await Picker.launchCameraAsync(options):await Picker.launchImageLibraryAsync(options);
 if(result.canceled)return;
 return compressPhoto(result.assets[0].uri);
}
export async function addressFromLocation(){
 if(!(await Location.requestForegroundPermissionsAsync()).granted)throw Error('Chưa cấp quyền vị trí. Bạn có thể nhập địa chỉ thủ công.');
 const {coords}=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});
 if(Platform.OS!=='web'){
   const [a]=await Location.reverseGeocodeAsync(coords).catch(()=>[]);
   if(a?.street)return [a.streetNumber,a.street,a.district,a.city,a.region].filter(Boolean).join(' ');
 }
 return [coords.latitude,coords.longitude].map(x=>x.toFixed(6)).join(', ');
}
