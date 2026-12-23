import type {Device,EventItem} from './model.ts';
export type DeviceGroup={category:string;devices:Device[]};
const categoryOrder=['Infrastructure','Computer','Server','IoT','Peripheral','Simulated'];
export function groupDevices(devices:Device[]):DeviceGroup[]{
 const groups=new Map<string,Device[]>();
 for(const d of devices){const list=groups.get(d.category)??[];list.push(d);groups.set(d.category,list)}
 const rank=(category:string)=>{const index=categoryOrder.indexOf(category);return index<0?categoryOrder.length:index};
 return [...groups].map(([category,devices])=>({category,devices})).sort((a,b)=>rank(a.category)-rank(b.category)||a.category.localeCompare(b.category));
}
export function deviceEvents(events:EventItem[],device:Device,allDevices:Device[]):EventItem[]{
 // Older browser-demo events lacked IDs. Only link by name if unambiguous.
 const unique=allDevices.filter(d=>d.name===device.name).length===1;
 return events.filter(e=>e.deviceId===device.id||(!e.deviceId&&unique&&e.device===device.name)).slice(0,8);
}
