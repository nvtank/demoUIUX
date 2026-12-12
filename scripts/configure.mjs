import {randomBytes} from 'node:crypto';
import {existsSync,writeFileSync} from 'node:fs';
import {isIPv4} from 'node:net';
const ip=process.argv[2]||'127.0.0.1';
if(!isIPv4(ip)) throw Error('Cần địa chỉ IPv4 của máy chạy Docker.');
const random=()=>randomBytes(32).toString('hex');
const path='apps/mobile/.env';
if(!existsSync('.env')){
  writeFileSync('.env',['POSTGRES_DB=ecoloop','POSTGRES_USER=ecoloop','POSTGRES_PASSWORD='+random(),
    'JWT_SECRET='+random(),'DEMO_MODE=true','DEMO_PASSWORD=EcoLoop-demo-2026',
    'CORS_ORIGINS=http://localhost:8081,http://127.0.0.1:8081,http://'+ip+':8081'].join('\n')+'\n',{flag:'wx',mode:0o600});
}
if(!existsSync(path))writeFileSync(path,'EXPO_PUBLIC_API_URL=http://'+ip+':4000/api\n',{flag:'wx'});
else console.log('Đã có '+path+', giữ nguyên. Kiểm tra IP nếu bạn đổi mạng.');
