import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceDemo,createDemo,updateRule} from '../src/model.ts';
import {labCases,observeStep,predictStep} from '../src/lab.ts';
test('every configured guided step matches evidence from even a degraded legacy-like starting state',()=>{
 for(const exercise of labCases){let state=advanceDemo(advanceDemo(createDemo(),'ap-outage'),'router-outage');for(const step of exercise.steps){const predicted=predictStep(state,step.scenario);assert.equal(predicted.blocked,'');const next=advanceDemo(state,step.scenario);assert.equal(observeStep(state,predicted,next).matched,true);state=next;}}
});
test('switch exercise preserves root identity and verifies stable recovery',()=>{let state=advanceDemo(createDemo(),'baseline');const outage=predictStep(state,'switch-outage');assert.equal(outage.target?.id,'demo-5');state=advanceDemo(state,'switch-outage');const repair=predictStep(state,'switch-recovery');assert.equal(repair.target?.id,'demo-5');assert.equal(repair.after.devices[6].status,'online');state=repair.after;const poll=predictStep(state,'status');assert.equal(poll.after.events.length,state.events.length);assert.equal(observeStep(state,poll,advanceDemo(state,'status')).matched,true);});
test('disabled rule creates no alert, and mismatched evidence fails',()=>{const state=updateRule(createDemo(),'offline',{enabled:false});const p=predictStep(state,'switch-outage'),next=advanceDemo(state,'switch-outage');assert.equal(p.alert,null);assert.equal(observeStep(state,p,next).matched,true);assert.equal(observeStep(state,p,advanceDemo(state,'router-outage')).matched,false);});
test('discovery blocked when wireless path unavailable or capacity reached',()=>{let d=advanceDemo(createDemo(),'ap-outage');assert.match(predictStep(d,'discovery').blocked,/access point/);d=createDemo();for(let i=12;i<40;i++)d=advanceDemo(d,'discovery');assert.match(predictStep(d,'discovery').blocked,/40-device/);});

test('compact diagnosis counts downstream devices from observed state even with alert disabled',()=>{
 let state=updateRule(advanceDemo(createDemo(),'baseline'),'offline',{enabled:false});
 const expected=predictStep(state,'switch-outage');const actual=advanceDemo(state,'switch-outage');const result=observeStep(state,expected,actual);
 assert.equal(result.diagnosis.title,'Root cause: Lab switch');assert.match(result.diagnosis.detail,/8 downstream devices/);assert.match(result.diagnosis.detail,/1 device still reachable/);assert.equal(result.alert,'No new alert');assert.match(result.rule,/disabled/);
 const mismatch=observeStep(state,expected,advanceDemo(state,'router-outage'));assert.equal(mismatch.matched,false);assert.equal(mismatch.diagnosis.title,'Fault not observed');
});
test('combined incident exercise identifies partial recovery',()=>{
 let state=advanceDemo(createDemo(),'baseline');state=advanceDemo(state,'ap-outage');state=advanceDemo(state,'router-outage');
 const p=predictStep(state,'router-recovery');const actual=advanceDemo(state,'router-recovery');const r=observeStep(state,p,actual);
 assert.equal(r.diagnosis.title,'Restored: Home router');assert.match(r.diagnosis.detail,/1 local fault remains/);assert.equal(r.matched,true);assert.equal(actual.devices[6].blockedBy,'demo-11');
});
