import {advanceDemo,ruleLabels,statusLabel,summary} from './model.ts';
import type {AlertItem,DemoState,Device,EventItem,Scenario} from './model.ts';

export type LabStep={scenario:Scenario;title:string;instructions:string;question:string;takeaway:string};
export type LabCase={id:string;title:string;description:string;skills:string;steps:LabStep[]};
const baseline:LabStep={scenario:'baseline',title:'Establish a healthy baseline',instructions:'Explicitly restore all known devices in the fictional lab. Unknown devices remain unknown; previous observations, rules and notes are retained.',question:'Which devices are still unknown, and why is that different from a confirmed outage?',takeaway:'Start from a known reachable topology before injecting an incident.'};
const poll:LabStep={scenario:'status',title:'Verify stable recovery',instructions:'Collect another hourly sample. No new fault is injected; only measured latency may vary.',question:'Did the repaired path stay reachable? Are the previous incident alerts still in history?',takeaway:'Confirm recovery with successive observations. Acknowledging an alert is separate from restoring reachability.'};
const switchOut:LabStep={scenario:'switch-outage',title:'Disconnect the lab switch',instructions:'Simulate a failed switch. The upstream router remains reachable; wired clients, the access point and wireless clients behind it lose their monitoring path.',question:'Which device is the root cause? Which devices are only unreachable downstream?',takeaway:'An unreachable downstream device may still be powered on. Correlate a shared upstream fault instead of diagnosing each endpoint separately.'};
const switchRecover:LabStep={scenario:'switch-recovery',title:'Restore the same switch',instructions:'Repair the switch that failed. Its dependent devices regain reachability if they have no independent fault.',question:'Do the switch and its dependent devices return online together?',takeaway:'Repair the root cause, then verify the affected paths rather than simply counting online devices.'};
export const labCases:LabCase[]=[
 {id:'availability',title:'Availability incident',description:'Reproduce a switch outage, follow its dependencies and verify targeted recovery.',skills:'Topology, root cause, correlation and recovery',steps:[baseline,switchOut,switchRecover,poll]},
 {id:'gateway',title:'Gateway outage',description:'Lose the monitoring path through the router, then restore it.',skills:'Upstream reachability, gateway, incident correlation',steps:[baseline,{scenario:'router-outage',title:'Disconnect the gateway',instructions:'The synthetic probe is upstream of the gateway. All known reachable devices depend on that path.',question:'Can you distinguish lost monitoring reachability from devices actually losing power?',takeaway:'A gateway outage can prevent upstream monitoring without stopping all local LAN communication.'},{scenario:'router-recovery',title:'Restore the gateway',instructions:'Repair the gateway without changing any independent endpoint fault.',question:'Which paths return?',takeaway:'Check downstream services after restoring the upstream path.'},poll]},
 {id:'performance',title:'High latency',description:'Observe poor response time without immediately losing availability, then collect another sample.',skills:'Latency, thresholds, availability',steps:[baseline,{scenario:'latency',title:'Introduce high latency',instructions:'The first eligible reachable device receives a simulated delay above the configured threshold.',question:'Can a device remain reachable while performance is degraded?',takeaway:'Latency and availability are separate measurements; this controlled spike is not proof of actual congestion.'},poll]},
 {id:'discovery',title:'Unexpected device',description:'Add a fictional wireless device to the lab, then verify its observation.',skills:'Inventory, device identification, discovery alerts',steps:[baseline,{scenario:'discovery',title:'Introduce a new device',instructions:'A fictional client joins through the reachable access point, with a unique documentation address.',question:'Which identifier was assigned, and which alert appeared?',takeaway:'A new device is not automatically unauthorized. Verify against an approved inventory.'},poll]}
];
export type LabPrediction={scenario:Scenario;after:DemoState;target:Device|null;event:EventItem|null;alert:AlertItem|null;blocked:string;rule:string;description:string};
const counts=(s:DemoState)=>{const a=summary(s.devices);return `${a.online} online, ${a.offline} offline, ${a.unknown} unknown, ${s.devices.length} total`};
const atTick=(s:DemoState)=>s.events.filter(e=>(e.tick??e.id)===s.tick);
const alertsAtTick=(s:DemoState)=>s.alerts.filter(a=>a.id===s.tick);
const describe=(before:DemoState,after:DemoState,scenario:Scenario)=>{
 const changes=atTick(after);
 if(scenario==='latency'){const a=alertsAtTick(after)[0];const target=a?after.devices.find(d=>d.id===a.deviceId):after.devices.find(d=>d.status==='online'&&d.latencyMs===(before.rules.find(r=>r.kind==='latency')?.thresholdMs??100)+25);return target?`${target.name}: ${target.latencyMs} ms; remains Online.`:'No latency spike observed.'}
 if(scenario==='status')return changes.length?'Unexpected reachability change.':'Reachability unchanged; fresh latency measurements recorded.';
 if(!changes.length)return 'No reachability change; all required devices were already in the requested state.';
 return changes.map(e=>`${e.device}: ${statusLabel[e.from]} to ${statusLabel[e.to]}`).join('; ')+'.';
};
export function predictStep(before:DemoState,scenario:Scenario):LabPrediction{
 const blocked=scenario==='discovery'&&before.devices.length>=40?'The demonstration has reached its 40-device limit.':
 scenario==='discovery'&&before.devices.find(d=>d.id==='demo-11')?.status!=='online'?'Restore the access point before introducing a client.':
 scenario==='latency'&&!before.devices.some(d=>d.status==='online'&&(d.latencyMs??0)<=(before.rules.find(r=>r.kind==='latency')?.thresholdMs??100))?'No eligible online device. Prepare the baseline again or adjust the threshold.':'';
 const after=blocked?before:advanceDemo(before,scenario),event=blocked?null:atTick(after)[0]??null,alert=blocked?null:alertsAtTick(after)[0]??null;
 const rootId=scenario.startsWith('switch-')?'demo-5':scenario.startsWith('router-')?'demo-1':scenario.startsWith('ap-')?'demo-11':alert?.deviceId??event?.deviceId;
 const target=after.devices.find(d=>d.id===rootId)??null;
 const kind=scenario.endsWith('-outage')||scenario==='offline'?'offline':scenario==='latency'?'latency':scenario==='discovery'?'discovery':null;
 const rule=kind?before.rules.find(r=>r.kind===kind):null;
 return {scenario,after,target,event,alert,blocked,rule:kind?`${ruleLabels[kind]} rule: ${rule?.enabled?'enabled':'disabled'}. ${rule?.enabled?'One alert expected for an actual root incident.':'No alert expected; device observations still change.'}`:'No new incident alert expected.',description:blocked?'Step unavailable.':describe(before,after,scenario)};
}
export type LabResult={scenario:Scenario;expected:string;expectedCounts:string;rule:string;actual:string;actualCounts:string;activity:string;alert:string;time:string;matched:boolean;review:string;actualDeviceId:string|null};
export function observeStep(before:DemoState,predicted:LabPrediction,actual:DemoState):LabResult{
 const comparable=actual.tick===before.tick+1,expected=predicted.after;
 const shape=(d:Device)=>[d.id,d.status,d.localStatus,d.blockedBy,d.latencyMs,d.address];
 const eventShape=(s:DemoState)=>atTick(s).map(e=>[e.deviceId,e.from,e.to]);
 const alertShape=(s:DemoState)=>alertsAtTick(s).map(a=>[a.deviceId,a.kind,a.valueMs]);
 const matched=comparable&&JSON.stringify(actual.devices.map(shape))===JSON.stringify(expected.devices.map(shape))&&JSON.stringify(eventShape(actual))===JSON.stringify(eventShape(expected))&&JSON.stringify(alertShape(actual))===JSON.stringify(alertShape(expected));
 const a=comparable?alertsAtTick(actual)[0]:null;
 return {scenario:predicted.scenario,expected:predicted.description,expectedCounts:counts(expected),rule:predicted.rule,actual:comparable?describe(before,actual,predicted.scenario):'Observation not attributable to this step.',actualCounts:counts(actual),activity:comparable?`${atTick(actual).length} reachability transition(s)`:'Not attributable',alert:comparable?(a?`${ruleLabels[a.kind]} for ${a.device}${a.valueMs===null?'':` (${a.valueMs} ms)`}`:'No new alert'):'Not attributable',time:actual.history.at(-1)?.time??'Unknown',matched,review:matched?'Observed topology, measurements, transitions and incident alert agree with the prediction.':'Review the actual observation and restart the exercise from a fresh baseline.',actualDeviceId:predicted.target?.id??null};
}
