import {apiMode} from './api';
import {mergeInventory} from './inventory';
import type {InventoryRecord} from './inventory';
const STORE='network-sentinel-authorized-inventory-v1';
type ImportResult={records:InventoryRecord[];added:number;skipped:number};
async function request<T>(path:string,method='GET',body?:unknown):Promise<T>{const r=await fetch(`/api/inventory${path}`,{method,headers:body===undefined?undefined:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});if(!r.ok){const e=await r.json().catch(()=>({}));throw Error(typeof e.detail==='string'?e.detail:`Inventory request failed (${r.status})`);}return r.json() as Promise<T>}
function localRecords():InventoryRecord[]{const raw=localStorage.getItem(STORE);if(!raw)return [];const records:unknown=JSON.parse(raw);if(!Array.isArray(records))throw Error('Invalid local inventory');return records as InventoryRecord[];}
function store(records:InventoryRecord[]):InventoryRecord[]{localStorage.setItem(STORE,JSON.stringify(records));return records;}
export async function listInventory():Promise<InventoryRecord[]>{return apiMode?request<InventoryRecord[]>(''):localRecords();}
export async function importInventory(records:InventoryRecord[], authorized:boolean):Promise<ImportResult>{if(!authorized)throw Error('Confirm you are authorized to import this inventory.');if(apiMode)return request<ImportResult>('/import','POST',{authorized,records:records.map(({name,category,address,notes})=>({name,category,address,notes}))});const result=mergeInventory(localRecords(),records);store(result.records);return result;}
export async function removeInventory(key:string):Promise<InventoryRecord[]>{return apiMode?request<InventoryRecord[]>('/remove','POST',{key}):store(localRecords().filter(r=>r.key!==key));}
export async function clearInventory():Promise<InventoryRecord[]>{return apiMode?request<InventoryRecord[]>('/clear','POST',{confirm:true}):store([]);}
