import type {DemoState,Device} from './model';
export const apiMode=import.meta.env.MODE==='api'||import.meta.env.VITE_DATA_DRIVER==='api';
async function request(path:string,method='GET',body?:unknown):Promise<DemoState>{
 const response=await fetch(`/api${path}`,{method,headers:body===undefined?undefined:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
 if(!response.ok)throw new Error(`Local API returned ${response.status}`);
 const state=await response.json() as DemoState;
 if(!Array.isArray(state.devices)||!Array.isArray(state.history)||state.history.length<2||!Array.isArray(state.events))throw new Error('Invalid local API response');
 return state;
}
export const loadState=()=>request('/demo/state');
export const simulate=()=>request('/demo/advance','POST');
export const resetState=()=>request('/demo/reset','POST');
export const saveDevice=(id:string,fields:Partial<Pick<Device,'name'|'notes'>>)=>request(`/devices/${encodeURIComponent(id)}`,'PATCH',fields);
