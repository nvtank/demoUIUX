import {create} from 'zustand';
import {Platform} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type {Session,Api} from '../types';
const key='ecoloop.session.v1';
export const useIdentity=create<{session:Session|null;ready:boolean}>(()=>({session:null,ready:false}));
export async function remember(session:Session|null){
 if(Platform.OS==='web'){if(session)sessionStorage.setItem(key,JSON.stringify(session));else sessionStorage.removeItem(key)}
 else if(session)await SecureStore.setItemAsync(key,JSON.stringify(session));else await SecureStore.deleteItemAsync(key);
 useIdentity.setState({session,ready:true});
}
export async function restore(){try{const raw=Platform.OS==='web'?sessionStorage.getItem(key):await SecureStore.getItemAsync(key);useIdentity.setState({session:raw?JSON.parse(raw):null,ready:true})}catch{useIdentity.setState({session:null,ready:true})}}
export const api:Api=async(path,method='GET',body)=>{
 const base=process.env.EXPO_PUBLIC_API_URL||(Platform.OS==='android'?'http://10.0.2.2:4000/api':'http://localhost:4000/api');
 const session=useIdentity.getState().session;
 const response=await fetch(base.replace(/\/$/,'')+path,{method,headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.token}:{})},body:body===undefined?undefined:JSON.stringify(body)});
 const value=await response.json();
 if(!response.ok){if(response.status===401&&session)await remember(null);throw Error(value.error||'Không thể kết nối EcoLoop')}
 return value;
};
export const home=(role:string)=>role==='admin'?'A078':role==='shipper'?'S051':'008';
export const roleFor=(id:string)=>id.startsWith('A')?'admin':id.startsWith('S')?'shipper':'user';
