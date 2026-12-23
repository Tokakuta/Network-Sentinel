import type {DemoState,Device,Scenario,RuleKind,AlertRule} from './model';
export const apiMode=import.meta.env.MODE==='api'||import.meta.env.VITE_DATA_DRIVER==='api';
async function request(path:string,method='GET',body?:unknown):Promise<DemoState>{
 const response=await fetch(`/api${path}`,{method,headers:body===undefined?undefined:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
 if(!response.ok)throw new Error(`Local API returned ${response.status}`);
 const state=await response.json() as DemoState;
 if(!Array.isArray(state.devices)||!Array.isArray(state.history)||state.history.length<2||!Array.isArray(state.events))throw new Error('Invalid local API response');
 return state;
}
export const loadState=()=>request('/demo/state');
export const simulate=(scenario:Scenario='status')=>request(`/demo/advance?scenario=${scenario}`,'POST');
export const resetState=()=>request('/demo/reset','POST');
export const saveDevice=(id:string,fields:Partial<Pick<Device,'name'|'notes'>>)=>request(`/devices/${encodeURIComponent(id)}`,'PATCH',fields);

export const saveRule=(kind:RuleKind,patch:Partial<Pick<AlertRule,'enabled'|'thresholdMs'>>)=>request(`/alerts/rules/${kind}`,'PATCH',patch);
export const acknowledgeAlert=(id:number)=>request(`/alerts/${id}/acknowledge`,'POST');

export const acknowledgeAllAlerts=()=>request('/alerts/acknowledge-all','POST');
