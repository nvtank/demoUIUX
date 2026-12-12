import React,{useEffect,useState} from 'react';
import {Modal,Pressable,ScrollView,View} from 'react-native';
import type {ScreenProps} from '../types';
import {useIsFocused} from '@react-navigation/native';
import {useReducedMotion} from 'react-native-reanimated';
import {Spotlight} from './household/spotlight';
import Account from './household/account';
import Collections from './household/collections';
import Community from './household/community';
import Rewards from './household/rewards';
import {useAccount,useAction} from './household/model';
import {titles} from './household/titles';
import {Button,Frame,Label,Row,Display} from './household/ui';
const groups={rewards:new Set(['010','026','027','028','029','030','031','032','033','U63','U64','U65','U66','U67','U68','U69','U70','U71','U72','U73','U74','U75','U76','U-shop','U-cart','U-shop-orders']),community:new Set(['008','034','035','036','037','038','U57','U-post']),account:new Set(['039','040','041','042','043','044','045','U53','U53C','U54','U55','U58','U59','U80','U-notifications'])};
const modalIds=new Set(['023','029','030','U50','U52','U53C','U54','U55','U57','U58','U59','U64','U65','U68','U69','U72','U73','U75','U76','U77','U78','U79','U80','U81','U82']);
const tabIds:Record<string,string>={'008':'008','009':'012','010':'026','011':'008','016':'012','026':'026','027':'026','031':'026','033':'026','034':'034','035':'034','037':'034','039':'039','043':'039'};
export default function User(props:ScreenProps){return <Content key={props.session.id+':'+props.id} {...props}/>}
function Content(props:ScreenProps){
 const {id,go,session,api}=props;const account=useAccount(session.id);const handle=useAction();const [drawer,setDrawer]=useState(false);const focused=useIsFocused(),reduce=useReducedMotion();
 useEffect(()=>{if(!focused)return;let active=true;Promise.all([api('/preferences'),api('/waste-cart')]).then(([prefs,cart])=>{
 if(active)account.save({display:prefs,basket:cart.items,revision:cart.revision})
 }).catch(e=>{if(active)handle.report(e.message)});return()=>{active=false}},[session.id,focused]);
 const page={...props,...account,...handle};
 const isRewards=groups.rewards.has(id),isCommunity=groups.community.has(id),isAccount=groups.account.has(id);const body=isRewards?<Rewards {...page}/>:isCommunity?<Community {...page}/>:isAccount?<Account {...page}/>:<Collections {...page}/>;
 const title=id==='008'?'Chào '+session.name.trim().split(/\s+/).pop()+'!':titles[id]||'EcoLoop';
 const group=isRewards?'Rewards':id==='008'?'ECOLOOP  /  HẢI CHÂU':id==='009'||id==='011'?'Trang chủ':isCommunity?'Community':isAccount?'Account':Number(id)>=12&&Number(id)<=17?'Quét rác':'Thu gom';
 const pref=account.draft.display||{};const display={dark:pref.theme==='Tối',large:parseInt(pref.fontScale||'100',10)/100,contrast:!!pref['Tăng tương phản'],reduceMotion:reduce||!!pref['Giảm hiệu ứng chuyển động']};
 return <Display.Provider value={display}><Spotlight uid={session.id} route={id}><Frame title={title} group={group} back={props.back} go={go} tab={tabIds[id]} modal={modalIds.has(id)} busy={handle.busy} error={handle.error} menu={()=>setDrawer(true)}>{body}</Frame></Spotlight><Modal visible={drawer} transparent animationType={display.reduceMotion?"none":"slide"} onRequestClose={()=>setDrawer(false)}><View style={{flex:1,flexDirection:'row',backgroundColor:'#15392F55'}}><Pressable accessibilityLabel="Đóng menu" style={{flex:1}} onPress={()=>setDrawer(false)}/><ScrollView style={{maxWidth:330,width:'82%',backgroundColor:'white'}} contentContainerStyle={{padding:20,paddingTop:48,gap:10}}><Label big>Góc xanh của tôi</Label>{[['Thông báo','U-notifications'],['Giỏ rác của tôi','048'],['Ví voucher','031'],['Cửa hàng xanh','U-shop'],['Đơn mua của tôi','U-shop-orders'],['Tài khoản','039'],['Trợ giúp','043']].map(([title,dest])=><Row key={dest} title={title} onPress={()=>{setDrawer(false);go(dest)}}/>)}<Button title="Đóng menu" secondary onPress={()=>setDrawer(false)}/></ScrollView></View></Modal></Display.Provider>
}


