export type Session = {id:number;role:string;name:string;token:string};
export type Api = (path:string,method?:string,body?:unknown)=>Promise<any>;
export type ScreenProps = {id:string;go:(id:string)=>void;back:()=>void;api:Api;session:Session;logout:()=>void};