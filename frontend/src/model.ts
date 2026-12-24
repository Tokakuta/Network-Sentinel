import {resolveTopology,infraIds} from './topology.ts';
export type Status='online'|'offline'|'unknown';
export type RuleKind='offline'|'latency'|'discovery';
export type Scenario='status'|'offline'|'recover'|'latency'|'discovery'|'baseline'|'router-outage'|'router-recovery'|'switch-outage'|'switch-recovery'|'ap-outage'|'ap-recovery';
export type Device={id:string;name:string;category:string;address:string|null;status:Status;seen:string;notes:string;latencyMs:number|null;localStatus?:Status;blockedBy?:string|null};
export type Observation={time:string;online:number};
export type EventItem={id:number;tick?:number;time:string;device:string;deviceId?:string;from:Status;to:Status};
export type AlertRule={kind:RuleKind;enabled:boolean;thresholdMs:number|null};
export type AlertItem={id:number;kind:RuleKind;deviceId:string;device:string;time:string;valueMs:number|null;acknowledged:boolean};
export type DeviceSample={tick:number;deviceId:string;status:Status;latencyMs:number|null};
export const SAMPLE_RETENTION=168;
export function snapshot(devices:Device[],tick:number):DeviceSample[]{return devices.map(d=>({tick,deviceId:d.id,status:d.status,latencyMs:d.status==='online'?d.latencyMs:null}))}
export type DemoState={samples?:DeviceSample[];devices:Device[];history:Observation[];events:EventItem[];tick:number;rules:AlertRule[];alerts:AlertItem[]};
export const statusLabel:Record<Status,string>={online:'Online',offline:'Offline',unknown:'Unknown'};
export const ruleLabels:Record<RuleKind,string>={offline:'Device went offline',latency:'High latency',discovery:'New device'};
export const defaultRules=():AlertRule[]=>[{kind:'offline',enabled:true,thresholdMs:null},{kind:'latency',enabled:true,thresholdMs:100},{kind:'discovery',enabled:true,thresholdMs:null}];
const names=[['Home router','Infrastructure','192.0.2.1','online'],['Workstation','Computer','192.0.2.10','online'],['Media server','Server','192.0.2.21','offline'],['Printer','Peripheral',null,'unknown'],['Lab switch','Infrastructure','192.0.2.2','online'],['NAS','Server','192.0.2.30','online'],['Laptop','Computer','192.0.2.41','online'],['Smart display','IoT','192.0.2.52','online'],['Guest device','Computer',null,'unknown'],['Lab VM','Server','192.0.2.61','online'],['Access point','Infrastructure','192.0.2.3','online'],['Backup host','Server','192.0.2.72','offline']] as const;
export function createDemo():DemoState{
 const devices:Device[]=names.map(([name,category,address,status],i)=>({id:`demo-${i+1}`,name,category,address,status,localStatus:status,blockedBy:null,seen:status==='unknown'?'Never':status==='offline'?'15:42':'16:00',notes:'',latencyMs:status==='online'?12+i*2:null}));
 return {devices,samples:snapshot(devices,0),history:[6,7,8,7,9,8,10,9,8].map((online,i)=>({time:`${String(8+i).padStart(2,'0')}:00`,online})),events:[{id:0,time:'15:42',device:'Media server',deviceId:'demo-3',from:'online',to:'offline'}],tick:0,rules:defaultRules(),alerts:[]};
}
export function migrateDemo(state:DemoState):DemoState{const devices=resolveTopology(state.devices.map((d,i)=>({...d,latencyMs:d.latencyMs===undefined?(d.status==='online'?12+i*2:null):d.latencyMs})));return {...state,devices,history:state.history.map((h,i)=>i===state.history.length-1?{...h,online:summary(devices).online}:h),samples:Array.isArray(state.samples)&&state.samples.length?state.samples.filter(s=>s.tick>state.tick-SAMPLE_RETENTION&&s.tick<=state.tick):snapshot(devices,state.tick),rules:Array.isArray(state.rules)?state.rules:defaultRules(),alerts:Array.isArray(state.alerts)?state.alerts:[]}}
export function summary(devices:Device[]){return devices.reduce((a,d)=>({...a,[d.status]:a[d.status]+1}),{online:0,offline:0,unknown:0});}
export function filterDevices(devices:Device[],search:string,status:Status|'all'){const q=search.trim().toLowerCase();return devices.filter(d=>(status==='all'||d.status===status)&&(!q||[d.name,d.category,d.address??'',d.id].some(v=>v.toLowerCase().includes(q))));}
export function updateRule(state:DemoState,kind:RuleKind,patch:Partial<Pick<AlertRule,'enabled'|'thresholdMs'>>):DemoState{
 if(patch.thresholdMs!==undefined&&(kind!=='latency'||patch.thresholdMs===null||!Number.isInteger(patch.thresholdMs)||patch.thresholdMs<10||patch.thresholdMs>1000))throw Error('Latency threshold must be an integer from 10 to 1000 ms');
 return {...state,rules:state.rules.map(r=>r.kind===kind?{...r,...patch}:r)};
}
export function acknowledge(state:DemoState,id:number):DemoState{return {...state,alerts:state.alerts.map(a=>a.id===id?{...a,acknowledged:true}:a)}}
export function acknowledgeAll(state:DemoState):DemoState{return {...state,alerts:state.alerts.map(a=>({...a,acknowledged:true}))}}
export function advanceDemo(raw:DemoState,scenario:Scenario='status'):DemoState{
 const state=migrateDemo(raw),tick=state.tick+1,time=`${String((16+tick)%24).padStart(2,'0')}:00`;
 let devices=state.devices.map(d=>({...d})),alerts=state.alerts,events=state.events;
 const threshold=state.rules.find(r=>r.kind==='latency')?.thresholdMs??100;
 let target:Device|undefined,kind:RuleKind|undefined,value:number|null=null;
 const specific:Partial<Record<Scenario,[string,Status]>>={'router-outage':['demo-1','offline'],'router-recovery':['demo-1','online'],'switch-outage':['demo-5','offline'],'switch-recovery':['demo-5','online'],'ap-outage':['demo-11','offline'],'ap-recovery':['demo-11','online']};
 if(scenario==='baseline'){
  // Explicit lab preparation: restore known devices, never fabricate unknown status.
  devices=devices.map(d=>({...d,localStatus:d.localStatus==='unknown'?'unknown':'online'}));
 } else if(specific[scenario]){
  const [id,next]=specific[scenario]!;
  target=devices.find(d=>d.id===id);
  if(target&&target.localStatus!==next){target.localStatus=next;if(next==='offline'&&target.status==='online')kind='offline'}
 } else if(scenario==='offline'){
  target=devices.find(d=>!infraIds.includes(d.id)&&d.status==='online');
  if(target){target.localStatus='offline';kind='offline'}
 } else if(scenario==='recover'){
  // Repair a root fault, not a downstream symptom.
  target=devices.find(d=>d.localStatus==='offline'&&infraIds.includes(d.id))??devices.find(d=>d.localStatus==='offline'&&!d.blockedBy);
  if(target)target.localStatus='online';
 } else if(scenario==='latency'){
  target=devices.find(d=>d.status==='online'&&(d.latencyMs??0)<=threshold);
  if(target){kind='latency';value=threshold+25}
 } else if(scenario==='discovery'&&devices.length<40&&devices.find(d=>d.id==='demo-11')?.status==='online'){
  const pos=devices.length+1;target={id:`demo-${pos}`,name:`Demo device ${pos}`,category:'Simulated',address:`192.0.2.${100+pos}`,status:'online',localStatus:'online',blockedBy:null,seen:time,notes:'',latencyMs:15};devices.push(target);kind='discovery';
 }
 devices=resolveTopology(devices).map((d,i)=>{
  // Ordinary polling measures stable connectivity; jitter is deterministic and bounded.
  const normal=3+(i%7)*2+(tick+i)%4;
  return {...d,seen:d.status==='online'?time:d.seen,latencyMs:d.status==='online'?(kind==='latency'&&d.id===target?.id?value:normal):null};
 });
 // One actionable alert for the root cause; correlated endpoint transitions remain visible.
 if(kind&&target&&state.rules.find(r=>r.kind===kind)?.enabled)alerts=[{id:tick,kind,deviceId:target.id,device:target.name,time,valueMs:value,acknowledged:false},...alerts].slice(0,100);
 const changed=devices.flatMap((d,i)=>{const prev=state.devices.find(p=>p.id===d.id);return prev?.status===d.status?[]:[{id:tick*100+i+1,tick,time,device:d.name,deviceId:d.id,from:prev?.status??'unknown' as Status,to:d.status}]});
 events=[...changed.reverse(),...events].slice(0,100);
 return {devices,tick,samples:[...(state.samples??snapshot(state.devices,state.tick)).filter(s=>s.tick>tick-SAMPLE_RETENTION),...snapshot(devices,tick)],history:[...state.history.slice(-8),{time,online:summary(devices).online}],events,rules:state.rules,alerts};
}
