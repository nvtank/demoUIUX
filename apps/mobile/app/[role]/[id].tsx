import React from 'react';
import {Redirect,useLocalSearchParams,useRouter} from 'expo-router';
import {ActivityIndicator} from 'react-native';
import {api,remember,roleFor,useIdentity,home} from '../../services/session';
import User from '../../features/user';
import Shipper from '../../features/shipper';
import Admin from '../../features/admin';
import Auth,{authIds} from '../../features/auth';
export default function Page(){
 const {role,id}=useLocalSearchParams<{role:string,id:string}>(),router=useRouter(),{session,ready}=useIdentity();
 const go=(next:string)=>router.push(`/${roleFor(next)}/${next}`);
 const back=()=>router.canGoBack()?router.back():router.replace(session?`/${session.role}/${home(session.role)}`:'/user/001');
 if(!ready)return <ActivityIndicator/>;
 if(role!==roleFor(id))return <Redirect href="/"/>;
 if(authIds.includes(id))return <Auth id={id} go={go} back={back}/>;
 if(!session||role!==session.role)return <Redirect href="/"/>;
 const Component=role==='user'?User:role==='shipper'?Shipper:Admin;
 return <Component {...{id,go,back,api,session}} logout={()=>{void remember(null).then(()=>router.replace('/user/001'))}}/>;
}