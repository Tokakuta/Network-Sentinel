import type {Device,Status} from './model.ts';

// The fictional probe sits upstream of the lab gateway. Status means reachability
// from that probe, not whether an endpoint is powered on or can talk locally.
export const parentId=(id:string):string|null=>{
 if(id==='demo-1')return null;
 if(id==='demo-5')return 'demo-1';
 if(['demo-7','demo-8','demo-9'].includes(id)||Number(id.slice(5))>=13)return 'demo-11';
 return 'demo-5';
};
export const infraIds=['demo-1','demo-5','demo-11'];
export function resolveTopology(devices:Device[]):Device[]{
 const byId=new Map(devices.map(d=>[d.id,d]));
 return devices.map(d=>{
  const local=d.localStatus??d.status;
  let p=parentId(d.id),blockedBy:string|null=null;
  while(p){const upstream=byId.get(p);if(!upstream)break;if((upstream.localStatus??upstream.status)==='offline')blockedBy=p;p=parentId(p)}
  const status:Status=local==='unknown'?'unknown':local==='offline'||blockedBy?'offline':'online';
  return {...d,localStatus:local,blockedBy:local==='online'?blockedBy:null,status,latencyMs:status==='online'?d.latencyMs:null};
 });
}
export function parentName(d:Device,devices:Device[]){return devices.find(p=>p.id===parentId(d.id))?.name??'Upstream monitoring probe'}
