export type Status = 'online' | 'offline' | 'unknown';
export type Device = { id: string; name: string; category: string; address: string | null; status: Status; seen: string; notes: string };
export type Observation = { time: string; online: number };
export type EventItem = { id: number; time: string; device: string; from: Status; to: Status };
export type DemoState = { devices: Device[]; history: Observation[]; events: EventItem[]; tick: number };
export const statusLabel: Record<Status,string> = {online:'Online', offline:'Offline', unknown:'Unknown'};
const names = [
 ['Home router','Infrastructure','192.0.2.1','online'],['Workstation','Computer','192.0.2.10','online'],['Media server','Server','192.0.2.21','offline'],['Printer','Peripheral',null,'unknown'],['Lab switch','Infrastructure','192.0.2.2','online'],['NAS','Server','192.0.2.30','online'],['Laptop','Computer','192.0.2.41','online'],['Smart display','IoT','192.0.2.52','online'],['Guest device','Computer',null,'unknown'],['Lab VM','Server','192.0.2.61','online'],['Access point','Infrastructure','192.0.2.3','online'],['Backup host','Server','192.0.2.72','offline']
] as const;
export function createDemo(): DemoState {
 const devices:Device[]=names.map(([name,category,address,status],i)=>({id:`demo-${i+1}`,name,category,address,status,seen:status==='unknown'?'Never':status==='offline'?'15:42':'16:00',notes:''}));
 return {devices,history:[6,7,8,7,9,8,10,9,8].map((online,i)=>({time:`${String(8+i).padStart(2,'0')}:00`,online})),events:[{id:0,time:'15:42',device:'Media server',from:'online',to:'offline'}],tick:0};
}
export function summary(devices:Device[]){return devices.reduce((a,d)=>({...a,[d.status]:a[d.status]+1}),{online:0,offline:0,unknown:0});}
export function filterDevices(devices:Device[],search:string,status:Status|'all'){
 const q=search.trim().toLowerCase();return devices.filter(d=>(status==='all'||d.status===status)&&(!q||[d.name,d.category,d.address??'',d.id].some(v=>v.toLowerCase().includes(q))));
}
export function advanceDemo(state:DemoState):DemoState {
 const tick=state.tick+1; const i=(tick*5+9)%state.devices.length; const target=state.devices[i]; const next:Status=target.status==='online'?'offline':'online';
 const time=`${String((16+tick)%24).padStart(2,'0')}:00`;
 const devices=state.devices.map((d,j)=>j===i?{...d,status:next,seen:time}:d);
 return {devices,tick,history:[...state.history.slice(-8),{time,online:summary(devices).online}],events:[{id:tick,time,device:target.name,from:target.status,to:next},...state.events].slice(0,30)};
}
