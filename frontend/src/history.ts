import type {DemoState,DeviceSample} from './model.ts';
export type HistoryHours=24|168;
export function deviceSamples(state:DemoState,id:string,hours:HistoryHours):DeviceSample[]{
 return (state.samples??[]).filter(s=>s.deviceId===id&&s.tick>state.tick-hours&&s.tick<=state.tick).sort((a,b)=>a.tick-b.tick);
}
export function sampleMetrics(samples:DeviceSample[]){
 const online=samples.filter(s=>s.status==='online').length;
 const offline=samples.filter(s=>s.status==='offline').length;
 const unknown=samples.length-online-offline;
 const latency=samples.filter(s=>s.status==='online'&&s.latencyMs!==null).map(s=>s.latencyMs!);
 return {online,offline,unknown,availability:online+offline?online/(online+offline)*100:null,average:latency.length?latency.reduce((a,b)=>a+b,0)/latency.length:null,peak:latency.length?Math.max(...latency):null,count:samples.length};
}
export function simulatedHour(tick:number):string{
 const day=Math.floor((16+tick)/24)+1,hour=(16+tick)%24;
 return `Day ${day} · ${String(hour).padStart(2,'0')}:00`;
}
