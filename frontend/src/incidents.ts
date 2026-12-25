import type {Device,DemoState} from './model.ts';
export type Incident={id:string;kind:'outage'|'latency';severity:'critical'|'major'|'warning';root:Device;affected:Device[];title:string;description:string};
const infrastructure=new Set(['demo-1','demo-5','demo-11']);
/** Current synthetic conditions, independent of alert acknowledgement and retention. */
export function activeIncidents(devices:Device[],threshold:number):Incident[]{
 const outages:Incident[]=devices.filter(d=>d.localStatus==='offline'||(d.localStatus===undefined&&d.status==='offline'&&!d.blockedBy)).map(root=>{
  const affected=devices.filter(d=>d.id!==root.id&&d.status==='offline'&&d.blockedBy===root.id);
  return {id:`outage:${root.id}`,kind:'outage',severity:root.id==='demo-1'?'critical':infrastructure.has(root.id)?'major':'warning',root,affected,title:`${root.name} unavailable`,description:affected.length?`${affected.length} downstream device${affected.length===1?'':'s'} unreachable through this fault.`:'No additional downstream devices attributed to this fault.'};
 });
 const latency:Incident[]=devices.filter(d=>d.status==='online'&&d.latencyMs!==null&&d.latencyMs>threshold).map(root=>({id:`latency:${root.id}`,kind:'latency',severity:'warning',root,affected:[],title:`${root.name} high latency`,description:`${root.latencyMs} ms measured · ${threshold} ms threshold. Still reachable.`}));
 const rank={critical:0,major:1,warning:2};
 return [...outages,...latency].sort((a,b)=>rank[a.severity]-rank[b.severity]||b.affected.length-a.affected.length||a.root.id.localeCompare(b.root.id,undefined,{numeric:true}));
}
export function incidentSummary(demo:DemoState){
 const incidents=activeIncidents(demo.devices,demo.rules.find(r=>r.kind==='latency')?.thresholdMs??100);
 return {incidents,roots:incidents.filter(i=>i.kind==='outage').length,degraded:incidents.filter(i=>i.kind==='latency').length,unreachable:demo.devices.filter(d=>d.status==='offline').length,unknown:demo.devices.filter(d=>d.status==='unknown').length};
}
