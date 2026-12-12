import {createHash} from 'node:crypto';

export function validPhoto(value:string):boolean {
  if(value.length>1_600_000) return false;
  const match=/^data:image\/(jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if(!match) return false;
  const bytes=Buffer.from(match[2],'base64');
  if(bytes.length<32 || bytes.toString('base64')!==match[2]) return false;
  if(match[1]==='png') {
    return bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a'
      && bytes.toString('ascii',12,16)==='IHDR'
      && bytes.toString('ascii',bytes.length-8,bytes.length-4)==='IEND'
      && bytes.readUInt32BE(16)>0 && bytes.readUInt32BE(20)>0
      && bytes.readUInt32BE(16)*bytes.readUInt32BE(20)<=20_000_000;
  }
  if(bytes.readUInt16BE(0)!==0xffd8 || bytes.readUInt16BE(bytes.length-2)!==0xffd9) return false;
  let frame=false;
  for(let i=2;i+4<bytes.length;) {
    if(bytes[i]!==0xff) return false;
    const tag=bytes[i+1], size=bytes.readUInt16BE(i+2);
    if(size<2 || i+size+2>bytes.length) return false;
    if([0xc0,0xc1,0xc2].includes(tag) && size>=8) {
      const pixels=bytes.readUInt16BE(i+5)*bytes.readUInt16BE(i+7);
      frame=pixels>0 && pixels<=20_000_000;
    }
    if(tag===0xda) return frame;
    i+=size+2;
  }
  return false;
}

type Category={id:number;name:string;rate:number};
export interface RecognitionProvider {
  classify(photo:string,materials:Category[]):Promise<{material_id:number;confidence:number;provider:string}>;
}
// Stable for a given photo and catalog. This is a demo, never an inference result.
export const mockRecognition:RecognitionProvider={
  async classify(photo,materials){
    if(!materials.length) throw new Error('Empty catalog');
    const digest=createHash('sha256').update(photo).digest();
    return {material_id:materials[digest[0]%materials.length].id,confidence:(80+digest[1]%18)/100,provider:'mock'};
  }
};
