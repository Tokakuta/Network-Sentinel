import {incidentSummary} from './incidents.ts';
import type {DemoState,Device,Status} from './model.ts';
export type DeviceSort='default'|'name'|'latency'|'status';
const rank:Record<Status,number>={offline:0,unknown:1,online:2};
export function sortDevices(devices:Device[],sort:DeviceSort):Device[]{
 const sorted=[...devices];
 if(sort==='name')sorted.sort((a,b)=>a.name.localeCompare(b.name));
 if(sort==='latency')sorted.sort((a,b)=>(b.latencyMs??-1)-(a.latencyMs??-1));
 if(sort==='status')sorted.sort((a,b)=>rank[a.status]-rank[b.status]||a.name.localeCompare(b.name));
 return sorted;
}
// Quote cells, escape embedded quotes, and neutralize spreadsheet formulas.
const cell=(value:string|number|null)=>{let text=String(value??'');if(/^[\s\uFEFF]*[=+\-@]/.test(text)||/^[\t\r\n]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"'};
export function deviceCsv(devices:Device[]):string{
 const rows=[['name','category','address','status','latency_ms','last_seen','source'],...devices.map(d=>[d.name,d.category,d.address,d.status,d.latencyMs,d.seen,'synthetic-demo'])];
 return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}
export function demoReport(state:DemoState):string{
 const activeIncidents=incidentSummary(state).incidents.map(i=>({id:i.id,kind:i.kind,severity:i.severity,rootDeviceId:i.root.id,rootName:i.root.name,affectedDeviceIds:i.affected.map(d=>d.id),latencyMs:i.kind==='latency'?i.root.latencyMs:null}));
 return JSON.stringify({schemaVersion:1,source:'synthetic-demo',tick:state.tick,activeIncidents,devices:state.devices.map(({notes,...device})=>device),history:state.history,samples:state.samples??[],activity:state.events,alerts:state.alerts,rules:state.rules},null,2)+'\n';
}
export function downloadText(filename:string,content:string,type:string):void{
 const url=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
 const link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30_000);
}
