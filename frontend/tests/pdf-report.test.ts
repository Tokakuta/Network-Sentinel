import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDemo} from '../src/model.ts';
import {buildPdfReport,buildReportData} from '../src/pdf-report.ts';

test('availability excludes unknown, latency is online-only, and time boundaries are inclusive',()=>{
 const state={...createDemo(),tick:200,samples:[
  {tick:176,deviceId:'demo-1',status:'online',latencyMs:500},
  {tick:177,deviceId:'demo-1',status:'online',latencyMs:10},
  {tick:178,deviceId:'demo-1',status:'offline',latencyMs:900},
  {tick:179,deviceId:'demo-1',status:'unknown',latencyMs:700},
  {tick:200,deviceId:'demo-1',status:'online',latencyMs:30},
  {tick:201,deviceId:'demo-1',status:'online',latencyMs:900},
 ]} as const;
 const short=buildReportData(state as any,24),long=buildReportData(state as any,168);
 assert.equal(short.start,177);assert.equal(short.end,200);
 assert.equal(short.metrics[0].samples,4);assert.equal(short.metrics[0].availability,2/3*100);
 assert.equal(short.metrics[0].averageLatencyMs,20);
 assert.equal(short.metrics[1].availability,null);assert.equal(short.metrics[1].averageLatencyMs,null);
 assert.equal(long.start,33);assert.equal(long.metrics[0].samples,5);
});

test('missing history never fills from current status; only alerts in period are shown',()=>{
 const {samples:_samples,...state}=createDemo() as ReturnType<typeof createDemo>&{samples?:unknown};
 state.tick=50;state.alerts=[26,27,50,51].map(id=>({id,kind:'offline',device:'Router',deviceId:'demo-1',time:'00:00',valueMs:null,acknowledged:false}));
 const r=buildReportData(state as ReturnType<typeof createDemo>,24);
 assert.equal(r.observedTicks,0);assert.equal(r.metrics[0].availability,null);
 assert.deepEqual(r.alerts.map(a=>a.id),[50,27]);assert.equal(r.current.online,8);
});

test('PDF is multipage and has valid ASCII offsets and escaped text without notes',()=>{
 const state=createDemo();state.devices[0].name='Réseau (A) \\';state.devices[0].notes='PRIVATE-ALPHA';
 state.tick=50;
 state.alerts=Array.from({length:50},(_,i)=>({id:i,kind:'offline',device:'Router',deviceId:'demo-1',time:'00:00',valueMs:null,acknowledged:false}));
 const pdf=buildPdfReport(state,168);
 assert.ok(pdf.startsWith('%PDF-1.4\n'));assert.ok(pdf.endsWith('%%EOF\n'));
 assert.match(pdf,/Reseau \\\(A\\\) \\\\/);assert.ok(!pdf.includes('PRIVATE-ALPHA'));
 assert.equal(Buffer.byteLength(pdf),pdf.length);
 const start=Number(pdf.match(/startxref\n(\d+)/)![1]);assert.equal(pdf.slice(start,start+4),'xref');
 const entries=pdf.slice(start).split('\n');const count=Number(entries[1].split(' ')[1]);
 for(let i=1;i<count;i++){const offset=Number(entries[i+2].slice(0,10));assert.ok(pdf.slice(offset).startsWith(i+' 0 obj\n'));}
 for(const match of pdf.matchAll(/\/Length (\d+) >>\nstream\n([\s\S]*?)endstream/g))assert.equal(Number(match[1]),match[2].length);
 assert.ok(Number(pdf.match(/\/Type \/Pages \/Count (\d+)/)![1])>=2);
 assert.match(pdf,/Acknowledged/);assert.match(pdf,/Availability and latency/);
});
test('PDF shows current active root incidents separately from retained alerts without notes',async()=>{
 const {advanceDemo,acknowledgeAll}=await import('../src/model.ts');let s=advanceDemo(advanceDemo(createDemo(),'baseline'),'switch-outage');s.devices[4].notes='private-switch-note';s=acknowledgeAll(s);
 const data=buildReportData(s,24);assert.equal(data.incidents.length,1);assert.equal(data.incidents[0].root,'Lab switch');assert.equal(data.incidents[0].affected,9);
 assert.match(buildPdfReport(s,24),/Active incidents at report time/);assert.doesNotMatch(buildPdfReport(s,24),/private-switch-note/);
 s=advanceDemo(s,'switch-recovery');assert.equal(buildReportData(s,24).incidents.length,0);assert.equal(buildReportData(s,24).alerts.length,1);
});
