// Express paths are grouped by method. Public endpoints have no cookie/Bearer requirement.
const paths:Record<string,Record<string,unknown>>={};
const fields={
  string:{type:'string'},number:{type:'number'},photo:{type:'string',description:'JPEG/PNG data URI, at most 1600000 characters'},
  items:{type:'array',items:{type:'object',required:['material_id','weight'],properties:{material_id:{type:'integer'},weight:{type:'number',minimum:0.001},note:{type:'string'}}}}
};
const {string,number,photo,items}=fields;
const samples:Record<string,Record<string,unknown>>={
  'post /auth/login':{email:string,password:{type:'string',format:'password'}},
  'post /auth/register':{name:string,email:string,phone:string,password:{type:'string',format:'password'}},
  'post /auth/recovery':{email:string},'post /auth/reset':{ticket:string,otp:string,password:string},
  'post /scans':{photo},'put /waste-cart':{revision:{type:'integer'},items},'put /partner-verification':{photo},
  'post /orders':{items,address:string,scheduled_at:{type:'string',format:'date-time'}},
  'post /orders/{id}/collect':{items,evidence:photo},'post /orders/{id}/handover':{station_id:number},
  'post /orders/{id}/messages':{message:string},'post /orders/{id}/review':{rating:number,comment:string},
  'post /redemptions/{id}/use':{code:string},'post /withdrawals':{amount:number},
  'patch /admin/materials/{id}':{rate:number},'post /admin/stations/{id}/readings':{fill_level:number,battery:number,temperature:number}
};
function add(method:string,list:string,prefix=''){
  for(const entry of list.split(' ')){
    const route='/'+prefix+entry;
    const path=route==='/health'?route:'/api'+route;
    const body=samples[method+' '+route];
    const auth=route.startsWith('/auth/')||route==='/health';
    paths[path]??={};
    paths[path][method]={
      tags:[route.split('/')[1]],summary:method.toUpperCase()+' '+route,
      security:auth?[]:[{bearer:[]},{session:[]}],
      parameters:[...route.matchAll(/\{(\w+)\}/g)].map(([,name])=>({name,in:'path',required:true,schema:{type:name==='id'?'integer':'string'}})),
      ...(body?{requestBody:{required:true,content:{'application/json':{schema:{type:'object',properties:body,required:Object.keys(body)}}}}}:{}),
      responses:{'2XX':{description:'Thành công'},'401':{description:'Cần đăng nhập'},'403':{description:'Sai quyền'},'409':{description:'Trạng thái không hợp lệ'},'422':{description:'Sai dữ liệu'}}
    };
  }
}
add('get','health session me preferences materials stations addresses earnings withdrawals wallet notifications challenges posts posts/{id}/comments orders orders/{id}/messages vouchers redemptions products cart shop-orders avatar leaderboard scans/{id} waste-cart');
add('post','auth/login auth/register auth/logout auth/recovery auth/reset scans addresses feedback support-feedback incidents posts posts/{id}/comments posts/{id}/react challenges/{id}/join orders orders/{id}/messages orders/{id}/review orders/{id}/accept orders/{id}/reject orders/{id}/start orders/{id}/collect orders/{id}/handover orders/{id}/cancel withdrawals vouchers/{id}/redeem redemptions/{id}/use checkout');
add('patch','me availability notifications/{id} addresses/{id}');
add('put','preferences avatar cart/{id} waste-cart partner-verification');
add('delete','addresses/{id}');
add('get','stats growth users shippers orders orders/{id}/evidence stations dispatches inventory products categories vouchers posts campaigns withdrawals notifications audit inspections settings incidents stations/{id}/readings shippers/{id}/document','admin/');
add('post','stations stations/{id}/dispatch stations/{id}/readings dispatches/{id}/complete shippers/{id}/approve shippers/{id}/reject categories products vouchers campaigns notifications orders/{id}/verify withdrawals/{id}/approve withdrawals/{id}/reject','admin/');
add('patch','users/{id} products/{id} vouchers/{id} posts/{id} settings/{key} materials/{id}','admin/');
add('put','settings','admin/');
export const spec={openapi:'3.0.3',info:{title:'EcoLoop API',version:'1.1.0'},paths,components:{securitySchemes:{bearer:{type:'http',scheme:'bearer',bearerFormat:'JWT'},session:{type:'apiKey',in:'cookie',name:'eco_session'}}}};
