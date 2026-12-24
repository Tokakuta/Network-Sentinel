import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceDemo,createDemo,updateRule} from '../src/model.ts';
import {labCases,observeStep,predictStep} from '../src/lab.ts';

test('availability prediction uses inventory order, not an assumed recovery target',()=>{
  let state=createDemo();
  const first=predictStep(state,'offline');
  assert.equal(first.target?.name,'Home router');
  assert.equal(first.event?.to,'offline');
  assert.equal(first.alert?.kind,'offline');
  // Prediction is a pure operation.
  assert.equal(state.devices[0].status,'online');
  const actual=advanceDemo(state,'offline');
  assert.equal(observeStep(state,first,actual).matched,true);
  state=actual;
  const recovery=predictStep(state,'recover');
  assert.equal(recovery.target?.id,first.target?.id);
  assert.equal(recovery.alert,null);
  assert.equal(observeStep(state,recovery,advanceDemo(state,'recover')).matched,true);
  // An earlier device already offline wins over the newly offline target.
  state={...createDemo(),devices:createDemo().devices.map((d,i)=>i===0?{...d,status:'unknown',latencyMs:null}:d)};
  const laterOutage=predictStep(state,'offline');
  state=advanceDemo(state,'offline');
  assert.notEqual(predictStep(state,'recover').target?.id,laterOutage.target?.id);
});

test('disabled rule creates no alert without preventing status or latency changes',()=>{
  const state=updateRule(updateRule(createDemo(),'offline',{enabled:false}),'latency',{enabled:false,thresholdMs:70});
  for(const scenario of ['offline','latency'] as const){
    const predicted=predictStep(state,scenario);
    const next=advanceDemo(state,scenario);
    assert.equal(predicted.alert,null);
    assert.equal(next.alerts.length,state.alerts.length);
    assert.equal(observeStep(state,predicted,next).matched,true);
    assert.match(predicted.rule,/disabled/);
    if(scenario==='latency'){assert.equal(predicted.target?.latencyMs,95);assert.equal(predicted.target?.status,'online');assert.equal(predicted.event,null)}
  }
});

test('discovery and observation correctly compare evidence and limits',()=>{
  const state=createDemo();
  const discovery=predictStep(state,'discovery');
  assert.equal(discovery.after.devices.length,13);
  assert.equal(discovery.event?.from,'unknown');
  assert.equal(discovery.alert?.kind,'discovery');
  assert.equal(observeStep(state,discovery,advanceDemo(state,'discovery')).matched,true);
  const next=advanceDemo(state,'discovery');
  assert.equal(observeStep(next,predictStep(next,'status'),advanceDemo(next,'status')).matched,true);
  let full=state;for(let i=12;i<40;i++)full=advanceDemo(full,'discovery');
  assert.match(predictStep(full,'discovery').blocked,/40-device/);
  assert.equal(predictStep(full,'discovery').after,full);
});

test('missing preconditions and unrelated observations never pass the lab',()=>{
  const state=createDemo();
  const offline={...state,devices:state.devices.map(d=>({...d,status:'offline' as const,latencyMs:null}))};
  const online={...state,devices:state.devices.map(d=>({...d,status:'online' as const,latencyMs:200}))};
  assert.match(predictStep(offline,'offline').blocked,/No online/);
  assert.match(predictStep(online,'recover').blocked,/already online/);
  assert.match(predictStep(online,'latency').blocked,/at or below/);
  const predicted=predictStep(state,'offline');
  assert.equal(observeStep(state,predicted,state).matched,false);
  assert.equal(observeStep(state,predicted,advanceDemo(state,'discovery')).matched,false);
  assert.equal(observeStep(state,predicted,advanceDemo(advanceDemo(state,'offline'),'status')).matched,false);
  const next=advanceDemo(state,'offline');
  assert.equal(observeStep(state,predicted,{...next,alerts:[]}).matched,false);
});

test('every configured guided step runs against the baseline and records matching evidence',()=>{
  for(const exercise of labCases){
    let state=createDemo();
    for(const step of exercise.steps){
      const prediction=predictStep(state,step.scenario);
      assert.equal(prediction.blocked,'');
      const actual=advanceDemo(state,step.scenario);
      assert.equal(observeStep(state,prediction,actual).matched,true);
      state=actual;
    }
  }
});
