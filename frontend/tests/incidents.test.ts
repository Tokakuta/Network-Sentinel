import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDemo,advanceDemo,acknowledgeAll,updateRule} from '../src/model.ts';
import {incidentSummary} from '../src/incidents.ts';

test('root and downstream impact are distinct from unknown and alerts',()=>{
 let state=advanceDemo(createDemo(),'baseline');
 assert.deepEqual(incidentSummary(state),{incidents:[],roots:0,degraded:0,unreachable:0,unknown:2});
 state=advanceDemo(state,'switch-outage');let health=incidentSummary(state);
 assert.equal(health.roots,1);assert.equal(health.unreachable,9);assert.equal(health.incidents[0].root.id,'demo-5');assert.equal(health.incidents[0].affected.length,8);
 state=acknowledgeAll(state);assert.equal(incidentSummary(state).roots,1);
 state=advanceDemo(state,'switch-recovery');assert.equal(incidentSummary(state).roots,0);assert.equal(state.alerts.length,1);
});
test('simultaneous failures attribute each unreachable device once; recovery of root does not hide a second fault',()=>{
 let state=advanceDemo(createDemo(),'baseline');state=advanceDemo(state,'ap-outage');state=advanceDemo(state,'router-outage');
 let health=incidentSummary(state);assert.equal(health.roots,2);assert.equal(health.unreachable,10);assert.equal(health.incidents.reduce((n,i)=>n+i.affected.length+1,0),10);assert.equal(health.incidents[0].severity,'critical');
 state=advanceDemo(state,'router-recovery');health=incidentSummary(state);assert.equal(health.roots,1);assert.equal(health.incidents[0].root.id,'demo-11');assert.equal(health.incidents[0].affected.length,2);
});
test('latency condition is detected independently of rule enabled state and clears on normal poll',()=>{
 let state=updateRule(advanceDemo(createDemo(),'baseline'),'latency',{enabled:false,thresholdMs:100});
 state=advanceDemo(state,'latency');assert.equal(state.alerts.length,0);assert.equal(incidentSummary(state).degraded,1);assert.equal(incidentSummary(state).roots,0);
 state=advanceDemo(state);assert.equal(incidentSummary(state).degraded,0);
});
