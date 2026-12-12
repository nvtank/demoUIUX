import {useCallback,useEffect,useRef,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {useIdentity} from '../../services/session';
import {useIsFocused} from '@react-navigation/native';
import {create} from 'zustand';
import type {Api,ScreenProps} from '../../types';
export type Entity=Record<string,any>;
export type BasketItem={material_id:number;weight:number;name:string;note:string};
export type Draft={basket:BasketItem[];revision?:number;scan?:Entity;display?:Entity;material?:Entity;order?:Entity;voucher?:Entity;receipt?:Entity;post?:Entity;address?:string;slot?:string;note?:string;message?:string;avatar?:string;attachment?:string;feedback?:string;category?:string};
type DraftStore={accounts:Record<string,Draft>;update:(user:string,values:Partial<Draft>)=>void};
const empty:Draft={basket:[]};
const useDraft=create<DraftStore>(set=>({accounts:{},update:(user,values)=>set(state=>({accounts:{...state.accounts,[user]:{...(state.accounts[user]||empty),...values}}}))}));
export function useAccount(id:number){const key=String(id);const draft=useDraft(s=>s.accounts[key]||empty);const update=useDraft(s=>s.update);return {draft,save:(v:Partial<Draft>)=>update(key,v)}}
export type PageProps=ScreenProps&{draft:Draft;save:(v:Partial<Draft>)=>void;run:(fn:()=>Promise<void>)=>void;busy:boolean;report:(s:string)=>void};
export function useData<T>(api:Api,path:string,initial:T,report:(s:string)=>void,version=0,interval=0){
 const first=useRef(initial);
 const uid=useIdentity(s=>s.session?.id);
 const focused=useIsFocused();
 const result=useQuery<T>({queryKey:[uid,path,version],queryFn:()=>api(path),enabled:!!path&&!!uid&&focused,refetchInterval:interval||false});
 useEffect(()=>{if(result.error)report(result.error.message)},[result.error,report]);
 return result.data??first.current;
}
export function useAction(){const lock=useRef(false);const [busy,setBusy]=useState(false);const [error,report]=useState('');const run=useCallback(async(fn:()=>Promise<void>)=>{if(lock.current)return;lock.current=true;setBusy(true);report('');try{await fn()}catch(e){report(e instanceof Error?e.message:'Vui lòng thử lại.')}finally{lock.current=false;setBusy(false)}},[]);return {busy,error,report,run}}
export const states:Record<string,string>={PENDING:'Đang tìm Ve Ve',ACCEPTED:'Đã nhận',IN_PROGRESS:'Đang thu gom',COLLECTED:'Đã thu gom',HANDED_OVER:'Đã bàn giao',VERIFIED:'Đã xác minh',COMPLETED:'Hoàn thành',CANCELLED:'Đã hủy'};
export const showDate=(v:string)=>v?new Date(v).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
export const voucherSteps=(v?:Entity)=>{const title=(v?.name||'').toLowerCase();return title.includes('15%')?['U63','U64','U65','U66']:title.includes('túi')?['U67','U68','U69','U70']:title.includes('ống')?['U71','U72','U73','U74']:['028','029','030','032']};


