import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDemo} from '../src/model.ts';
import {sortDevices,deviceCsv,demoReport} from '../src/report.ts';
test('sorts devices without changing input and puts unavailable latency last',()=>{
 const devices=createDemo().devices;const before=devices.map(x=>x.id);
 const sorted=sortDevices(devices,'latency');assert.equal(sorted.at(-1)?.latencyMs,null);assert.ok(sorted[0].latencyMs!>=sorted[1].latencyMs!);
 assert.deepEqual(devices.map(x=>x.id),before);assert.equal(sortDevices(devices,'status')[0].status,'offline');
});
test('CSV escapes quotes and neutralizes spreadsheet formulas, excludes notes',()=>{
 const device={...createDemo().devices[0],name:'=1+1',category:'A "quoted", field',notes:'private'};
 const csv=deviceCsv([device]);assert.ok(csv.includes('"\'=1+1"'));assert.ok(csv.includes('"A ""quoted"", field"'));assert.ok(csv.includes('synthetic-demo'));assert.ok(!csv.includes('private'));
});
test('JSON report excludes notes and includes simulated history and rules',()=>{
 const state=createDemo();state.devices[0].notes='private';const report=JSON.parse(demoReport(state));assert.equal(report.source,'synthetic-demo');assert.equal(report.devices[0].notes,undefined);assert.deepEqual(report.history,state.history);assert.deepEqual(report.rules,state.rules);
});
test('JSON active incident snapshot contains affected IDs and no notes',async()=>{
 const {advanceDemo}=await import('../src/model.ts');const s=advanceDemo(advanceDemo(createDemo(),'baseline'),'switch-outage');s.devices[4].notes='private-switch-note';
 const raw=demoReport(s),r=JSON.parse(raw);assert.equal(r.activeIncidents.length,1);assert.equal(r.activeIncidents[0].rootDeviceId,'demo-5');assert.equal(r.activeIncidents[0].affectedDeviceIds.length,8);assert.ok(!raw.includes('private-switch-note'));
});
