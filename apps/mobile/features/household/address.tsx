import React from 'react';
import {Controller,useForm} from 'react-hook-form';
import {z} from 'zod';
import {addressFromLocation} from '../../services/device';
import {Button,Field,Illustration,Note,Row} from './ui';
import {Entity,PageProps} from './model';
import {Spot} from './spotlight';

const schema=z.object({address:z.string().trim().min(3).max(300),note:z.string().trim().max(90)});
export function Address({addresses,draft,save,run,go}:PageProps&{addresses:Entity[]}){
 const {control,setValue,handleSubmit,formState:{isDirty}}=useForm({defaultValues:{address:draft.address||String(addresses[0]?.address||''),note:draft.note||''}});
 const [error,setError]=React.useState('');
 const initial=addresses[0]?.address;
 React.useEffect(()=>{if(!isDirty&&!draft.address&&initial)setValue('address',initial)},[initial,draft.address,isDirty,setValue]);
 const choose=(value:string)=>setValue('address',value,{shouldDirty:true});
 const submit=handleSubmit(v=>{
   const result=schema.safeParse(v);
   if(!result.success){setError('Nhập địa chỉ từ 3 đến 300 ký tự và chỉ dẫn tối đa 90 ký tự.');return}
   save(result.data);go('019');
 });
 return <>
  <Spot name="G14"><Controller control={control} name="address" render={({field})=><Field label="Địa chỉ thu gom" value={field.value} set={field.onChange} placeholder="Số nhà, đường, quận, thành phố"/>}/></Spot>
  <Spot name="G15"><Illustration kind="map"/></Spot>
  <Button secondary title="Dùng vị trí hiện tại" onPress={()=>run(async()=>choose(await addressFromLocation()))}/>
  <Note>Bản đồ minh họa. Kiểm tra địa chỉ hoặc tọa độ trước khi xác nhận.</Note>
  {addresses.map(a=><Row key={a.id} title={a.address} icon="pin" onPress={()=>choose(a.address)}/>)}
  <Controller control={control} name="note" render={({field})=><Field label="Chỉ dẫn thêm" value={field.value} set={field.onChange}/>}/>
  {!!error&&<Note>{error}</Note>}
  <Button title="Xác nhận vị trí này" onPress={()=>void submit()}/>
 </>
}
