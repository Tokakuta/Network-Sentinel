export type InventoryInput={name:string;category:string;address:string|null;notes:string};
export type InventoryRecord=InventoryInput&{key:string};
export const MAX_INPUT_BYTES=256*1024,MAX_ROWS=200,MAX_RECORDS=500;
export const SAMPLE_CSV='name,category,address,notes\nExample router,Infrastructure,192.0.2.1,Documentation address only\nExample computer,Computer,192.0.2.10,Fictional example';
const normalizeAddress=(value:string):string|null=>{
 const s=value.trim();if(!s)return null;
 if(/^\d{1,3}(\.\d{1,3}){3}$/.test(s)){
  const octets=s.split('.').map(Number);
  if(octets.some(n=>n>255)||s.split('.').some(p=>String(Number(p))!==p))throw Error('Use a valid IPv4 address without leading zeros.');
  const [a,b,c]=octets;
  if(a===10||a===172&&b>=16&&b<=31||a===192&&b===168||a===192&&b===0&&c===2||a===198&&b===51&&c===100||a===203&&b===0&&c===113)return octets.join('.');
  throw Error('Use a private or documentation-only IPv4 address.');
 }
 if(s.includes(':')&&/^[0-9a-fA-F:]+$/.test(s)){
  try{const address=new URL(`http://[${s}]/`).hostname.slice(1,-1).toLowerCase();if(/^(fc|fd)[0-9a-f]{2}:|^fe[89ab][0-9a-f]:|^2001:db8(?::)/.test(address))return address;}catch{/* invalid literal */}
  throw Error('Use a private, link-local or documentation-only IPv6 address.');
 }
 throw Error('An address must be an IP literal, not a hostname or URL.');
};
export function inventoryKey(row:InventoryInput):string{return row.address?`ip:${row.address}`:`name:${row.name.toLowerCase()}`}
function validate(cells:string[],line:number):InventoryRecord{
 const [rawName,rawCategory,rawAddress,rawNotes]=cells;const name=rawName.trim(),category=rawCategory.trim()||'Other',notes=rawNotes.trim();
 if(!name||name.length>70||category.length>40||notes.length>500)throw Error(`Row ${line}: name (1–70), category (≤40), notes (≤500).`);
 if(/[\x00-\x1f\x7f]/.test(name+category)||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(notes))throw Error(`Row ${line}: invalid control character.`);
 let address:string|null;try{address=normalizeAddress(rawAddress)}catch(e){throw Error(`Row ${line}: ${e instanceof Error?e.message:'Invalid address.'}`)}
 const value={name,category,address,notes};return {...value,key:inventoryKey(value)};
}
function parseRows(input:string):string[][]{
 const source=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');const rows:string[][]=[];let row:string[]=[],field='',quoted=false,closed=false;
 const finishField=()=>{row.push(field);field='';closed=false};const finishRow=()=>{finishField();if(row.some(v=>v.trim()))rows.push(row);row=[];if(rows.length>MAX_ROWS+1)throw Error(`A file may contain at most ${MAX_ROWS} records.`)};
 for(let i=0;i<source.length;i++){const ch=source[i];if(quoted){if(ch==='"'){if(source[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=ch;continue;}if(ch===','){finishField();continue}if(ch==='\n'){finishRow();continue}if(closed)throw Error('Unexpected character after a quoted CSV field.');if(ch==='"'){if(field.length)throw Error('Unexpected quote in an unquoted CSV field.');quoted=true;continue;}field+=ch;}
 if(quoted)throw Error('Unclosed quoted CSV field.');if(row.length||field.length||closed)finishRow();return rows;
}
export function parseInventory(input:string):InventoryRecord[]{
 if(new TextEncoder().encode(input).length>MAX_INPUT_BYTES)throw Error('CSV must be 256 KiB or smaller.');
 const [header,...rows]=parseRows(input);if(!header||header.map(v=>v.trim().toLowerCase()).join(',')!=='name,category,address,notes')throw Error('Expected the header name,category,address,notes.');
 if(!rows.length)throw Error('Add at least one device.');const seen=new Set<string>();return rows.map((row,i)=>{if(row.length!==4)throw Error(`Row ${i+2}: expected four columns.`);const record=validate(row,i+2);if(seen.has(record.key))throw Error(`Row ${i+2}: duplicate device.`);seen.add(record.key);return record});
}
export function mergeInventory(existing:InventoryRecord[],incoming:InventoryRecord[]){const keys=new Set(existing.map(r=>r.key));const added=incoming.filter(r=>!keys.has(r.key));if(existing.length+added.length>MAX_RECORDS)throw Error(`Inventory supports at most ${MAX_RECORDS} devices.`);return {records:[...existing,...added],added:added.length,skipped:incoming.length-added.length};}
