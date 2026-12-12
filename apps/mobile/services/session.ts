import {create} from 'zustand';
import {Platform} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import {QueryClient} from '@tanstack/react-query';
import type {Session,Api} from '../types';

const key='ecoloop.session.v1';
const web=Platform.OS==='web';
export const queries=new QueryClient({defaultOptions:{queries:{retry:1,staleTime:0,gcTime:60000},mutations:{retry:0}}});
export const useIdentity=create<{session:Session|null;ready:boolean}>(()=>({session:null,ready:false}));

function baseUrl(){
 const configured=process.env.EXPO_PUBLIC_API_URL;
 if(web&&configured&&/^http:\/\/(localhost|127\.0\.0\.1):/.test(configured)&&['localhost','127.0.0.1'].includes(window.location.hostname)){
   const url=new URL(configured);
   url.hostname=window.location.hostname;
   return url.toString().replace(/\/$/,'');
 }
 if(configured)return configured.replace(/\/$/,'');
 const host=web?window.location.hostname:Constants.expoConfig?.hostUri?.split(':')[0];
 if(!host||(!web&&['localhost','127.0.0.1'].includes(host)))throw Error('Cấu hình EXPO_PUBLIC_API_URL bằng địa chỉ LAN của máy chạy API.');
 return 'http://'+host+':4000/api';
}
export async function remember(session:Session|null){
 if(web){
   if(!session)await api('/auth/logout','POST');
 }else if(session)await SecureStore.setItemAsync(key,JSON.stringify(session));
 else await SecureStore.deleteItemAsync(key);
 queries.clear();
 useIdentity.setState({session,ready:true});
}
export async function restore(){
 try{
   if(web){
     try{sessionStorage.removeItem(key)}catch{/* private mode */}
     const session=await api('/session');
     useIdentity.setState({session,ready:true});
   }else{
     const raw=await SecureStore.getItemAsync(key);
     useIdentity.setState({session:raw?JSON.parse(raw):null,ready:true});
   }
 }catch{useIdentity.setState({session:null,ready:true})}
}
export const api:Api=async(path,method='GET',body)=>{
 const session=useIdentity.getState().session;
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),20000);
 try{
  const response=await fetch(baseUrl()+path,{method,signal:controller.signal,credentials:web?'include':'omit',
   headers:{'Content-Type':'application/json',...(web?{'X-EcoLoop-Client':'web'}:session?{Authorization:'Bearer '+session.token}:{})},
   body:body===undefined?undefined:JSON.stringify(body)});
  const value=await response.json();
  if(!response.ok){
   if(response.status===401&&session&&!path.startsWith('/auth/')&&session===useIdentity.getState().session){
     if(!web)await SecureStore.deleteItemAsync(key);
     queries.clear();useIdentity.setState({session:null,ready:true});
   }
   throw Error(value.error||'Không thể kết nối EcoLoop');
  }
  if(method!=='GET'&&!path.startsWith('/auth/'))void queries.invalidateQueries();
  return value;
 }finally{clearTimeout(timer)}
};
export const home=(role:string)=>role==='admin'?'A078':role==='shipper'?'S051':'008';
export const roleFor=(id:string)=>id.startsWith('A')?'admin':id.startsWith('S')?'shipper':'user';
