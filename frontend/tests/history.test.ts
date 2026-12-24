import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDemo,advanceDemo,migrateDemo} from '../src/model.ts';
import {deviceSamples,sampleMetrics} from '../src/history.ts';
test('every synthetic hour records all devices, stable IDs and exact bounded retention',()=>{
 let state=createDemo();
 for(let i=0;i<180;i++)state=advanceDemo(state);
 assert.equal(state.samples!.length,168*12);
 const week=deviceSamples(state,'demo-1',168),day=deviceSamples(state,'demo-1',24);
 assert.equal(week.length,168);assert.equal(day.length,24);
 assert.equal(week[0].tick,13);assert.equal(day.at(-1)?.tick,180);
 assert.ok(week.every(s=>s.status==='online'||s.latencyMs===null));
});
test('samples for new devices only start upon discovery; legacy migration never invents history',()=>{
 let state=createDemo();for(let i=0;i<5;i++)state=advanceDemo(state);
 state=advanceDemo(state,'discovery');assert.equal(deviceSamples(state,'demo-13',168).length,1);
 const {samples,...old}=state;const restored=migrateDemo(old);
 assert.equal(restored.samples!.length,13);assert.equal(restored.samples![0].tick,state.tick);
});
test('availability excludes unknown; latency excludes offline and unknown',()=>{
 const state=advanceDemo(advanceDemo(createDemo(),'router-outage'),'router-recovery');
 const m=sampleMetrics(deviceSamples(state,'demo-1',24));
 assert.equal(m.online,2);assert.equal(m.offline,1);assert.equal(m.availability,2/3*100);assert.equal(m.average,8.5);
 const unknown=sampleMetrics(deviceSamples(createDemo(),'demo-4',24));assert.equal(unknown.availability,null);assert.equal(unknown.average,null);
});
