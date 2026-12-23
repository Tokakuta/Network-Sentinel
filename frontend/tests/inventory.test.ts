import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseInventory,mergeInventory,SAMPLE_CSV} from '../src/inventory.ts';
const header='name,category,address,notes\n';
test('CSV validates quotes, CRLF, IPv6 normalization and optional addresses',()=>{const r=parseInventory('\uFEFF'+header+'"Lab, router",Network,192.0.2.1,"uses ""quoted"" notes"\r\nSwitch,,2001:0db8:0:0::1,\nOther,,,"line one\nline two"');assert.equal(r.length,3);assert.equal(r[0].name,'Lab, router');assert.equal(r[0].notes,'uses "quoted" notes');assert.equal(r[1].address,'2001:db8::1');assert.equal(r[2].address,null);assert.equal(r[2].category,'Other')});
test('reject invalid CSV, duplicates, public addresses and URLs',()=>{for(const bad of ['wrong,columns\nfoo,bar',header+'a,b,8.8.8.8,c',header+'a,b,http://localhost,c',header+'a,b,192.168.001.1,c',header+'a,b,192.0.2.1,c\nd,b,192.0.2.1,c',header+'"a,b,c,d',header+'a,b,c'])assert.throws(()=>parseInventory(bad));});
test('import preserves existing records and skips duplicates',()=>{const a=parseInventory(SAMPLE_CSV),b=parseInventory(header+'Example router,Network,192.0.2.1,Changed\nAdditional,Computer,192.0.2.50,');const r=mergeInventory(a,b);assert.equal(r.added,1);assert.equal(r.skipped,1);assert.equal(r.records.length,3);assert.equal(r.records[0].notes,'Documentation address only')});
