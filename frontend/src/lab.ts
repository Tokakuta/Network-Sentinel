import {advanceDemo,ruleLabels,statusLabel,summary} from './model.ts';
import type {AlertItem,DemoState,Device,EventItem,Scenario} from './model.ts';

export type LabStep = {scenario:Scenario; title:string; instructions:string; question:string; takeaway:string};
export type LabCase = {id:string; title:string; description:string; skills:string; steps:LabStep[]};

const observation:LabStep = {scenario:'status',title:'Collect a fresh observation',instructions:'Run the ordinary status simulation. It toggles a deterministic device, not necessarily the device from the preceding step.',question:'Did the sampled device become reachable or unreachable? Did activity and alert records agree?',takeaway:'Monitoring is continuous: a new observation can differ from an earlier incident. Compare device identity and timestamps rather than assuming a change belongs to the same incident.'};

export const labCases:LabCase[] = [
  {id:'availability',title:'Availability incident',description:'Reproduce an outage, inspect a simulated recovery and compare a later observation.',skills:'Availability, status transitions, incident evidence',steps:[
    {scenario:'offline',title:'Simulate an outage',instructions:'An online device will be marked Offline. Check the change to availability and whether the offline rule is enabled.',question:'How does an outage alter the online and offline counts? What evidence appears in Activity and Alerts?',takeaway:'An offline event is a status change. The offline rule only controls alert creation, not the underlying state change. In a real lab, reachability loss alone would not prove the cause.'},
    {scenario:'recover',title:'Simulate recovery',instructions:'The simulator selects the first non-online device in inventory order. This may differ from the outage device above.',question:'Does the recovered device match the outage device? Is there evidence that the earlier incident has actually ended?',takeaway:'Recovery must be verified for the affected device. An increase in the online count is not enough to prove a particular incident is resolved. Earlier alerts remain until manually acknowledged.'},
    observation]},
  {id:'performance',title:'High latency',description:'Observe poor response time without immediately losing availability, then collect another sample.',skills:'Latency, thresholds, availability',steps:[
    {scenario:'latency',title:'Introduce high latency',instructions:'The first eligible online device is assigned a simulated response time above the current latency rule threshold.',question:'Can a device remain online while its performance is degraded? What changes if the latency rule is disabled?',takeaway:'Availability and latency measure different qualities of service. A latency threshold can flag degradation before loss of reachability; the synthetic spike does not identify a real source of congestion.'},
    observation]},
  {id:'discovery',title:'Unexpected device',description:'Add a fictional device, check the inventory and inspect a subsequent observation.',skills:'Inventory, device identification, discovery alerts',steps:[
    {scenario:'discovery',title:'Introduce a new device',instructions:'The simulator adds a fictional online device to the demo inventory, provided the inventory is below its 40-device limit.',question:'Which identifier and address were assigned? Did the total inventory and discovery-alert count change?',takeaway:'A new inventory entry is not proof of unauthorized access. In a real managed network, verify ownership and authorization against an approved inventory before escalating.'},
    observation]}
];

export type LabPrediction = {scenario:Scenario; after:DemoState; target:Device|null; previous:Device|null; event:EventItem|null; alert:AlertItem|null; blocked:string; rule:string; description:string};
type Counts=ReturnType<typeof summary>;
const labelCounts=(s:DemoState) => {const a=summary(s.devices);return `${a.online} online, ${a.offline} offline, ${a.unknown} unknown, ${s.devices.length} total`};
const stateLabel=(d:Device|null)=>d?statusLabel[d.status]:'Absent';
const latency=(d:Device|null)=>d?.latencyMs==null?'Not measured':`${d.latencyMs} ms`;

export function predictStep(before:DemoState,scenario:Scenario):LabPrediction{
  const blocked=scenario==='offline'&&!before.devices.some(d=>d.status==='online')?'No online device is available to mark offline. Use the existing Recover simulation in Alerts, then return.':
    scenario==='recover'&&!before.devices.some(d=>d.status!=='online')?'All devices are already online. Use the existing Offline simulation in Alerts, then return.':
    scenario==='latency'&&!before.devices.some(d=>d.status==='online'&&(d.latencyMs??0)<=(before.rules.find(r=>r.kind==='latency')?.thresholdMs??100))?'No online device is at or below the threshold. Adjust the latency rule or use a status simulation in Alerts, then return.':
    scenario==='discovery'&&before.devices.length>=40?'The demonstration has reached its 40-device limit. Choose another exercise. Restarting this exercise does not delete devices.':
    !before.devices.length?'No demo devices are available.':'';
  const after=blocked?before:advanceDemo(before,scenario);
  const event=blocked?null:after.events.find(e=>e.id===after.tick)??null;
  const alert=blocked?null:after.alerts.find(e=>e.id===after.tick)??null;
  const target=blocked?null:after.devices.find(d=>{const old=before.devices.find(x=>x.id===d.id);return !old||old.status!==d.status||old.latencyMs!==d.latencyMs;})??null;
  const previous=before.devices.find(d=>d.id===target?.id)??null;
  const kind=scenario==='offline'||(scenario==='status'&&event?.to==='offline')?'offline':scenario==='latency'?'latency':scenario==='discovery'?'discovery':null;
  const rule=kind?before.rules.find(r=>r.kind===kind):null;
  const ruleDescription=kind?`${ruleLabels[kind]} rule: ${rule?.enabled?'enabled':'disabled'}${kind==='latency'?` (threshold ${rule?.thresholdMs??100} ms)`:''}. ${rule?.enabled?'A matching alert is expected.':'No matching alert is expected; the simulated device still changes.'}`:'No rule creates a recovery or online-transition alert.';
  const description=blocked?'No step can be run with the current demo state.':!target?'No device change predicted.':
    scenario==='latency'?`${target.name}: latency ${latency(previous)} to ${latency(target)}; remains ${stateLabel(target)}.`:
    scenario==='discovery'?`${target.name} (${target.address??'no address'}) will be added as Online, with ${latency(target)} latency.`:
    `${target.name}: ${stateLabel(previous)} to ${stateLabel(target)}.`;
  return {scenario,after,target,previous,event,alert,blocked,rule:ruleDescription,description};
}

export type LabResult = {scenario:Scenario; expected:string; expectedCounts:string; rule:string; actual:string; actualCounts:string; activity:string; alert:string; time:string; matched:boolean; review:string; actualDeviceId:string|null;};

const sameCounts=(a:Counts,b:Counts)=>a.online===b.online&&a.offline===b.offline&&a.unknown===b.unknown;
const eventText=(e:EventItem|null)=>e?`${e.device}: ${statusLabel[e.from]} to ${statusLabel[e.to]}`:'No new status event';
const alertText=(a:AlertItem|null)=>a?`${ruleLabels[a.kind]} for ${a.device}${a.valueMs===null?'':` (${a.valueMs} ms)`}`:'No new alert';

export function observeStep(before:DemoState,predicted:LabPrediction,actual:DemoState):LabResult{
  const tick=before.tick+1;
  const comparable=actual.tick===tick;
  const event=comparable?actual.events.find(e=>e.id===tick)??null:null;
  const alert=comparable?actual.alerts.find(a=>a.id===tick)??null:null;
  const target=comparable?actual.devices.find(d=>{const old=before.devices.find(x=>x.id===d.id);return !old||old.status!==d.status||old.latencyMs!==d.latencyMs;})??null:null;
  const previous=before.devices.find(d=>d.id===target?.id)??null;
  const matched=comparable&&Boolean(target)&&target?.id===predicted.target?.id&&target?.status===predicted.target?.status&&target?.latencyMs===predicted.target?.latencyMs&&target?.address===predicted.target?.address&&actual.devices.length===predicted.after.devices.length&&sameCounts(summary(actual.devices),summary(predicted.after.devices))&&
    (predicted.event?event?.deviceId===predicted.event.deviceId&&event?.from===predicted.event.from&&event?.to===predicted.event.to:event===null)&&
    (predicted.alert?alert?.deviceId===predicted.alert.deviceId&&alert?.kind===predicted.alert.kind&&alert?.valueMs===predicted.alert.valueMs:alert===null);
  const description=!comparable?'The demo advanced more than one step, reset or did not advance. This observation cannot be attributed to this action alone.':!target?'No device change observed.':
    predicted.scenario==='latency'?`${target.name}: latency ${latency(previous)} to ${latency(target)}; status ${stateLabel(target)}.`:
    !previous?`${target.name} (${target.address??'no address'}) added with status ${stateLabel(target)} and ${latency(target)} latency.`:
    `${target.name}: ${stateLabel(previous)} to ${stateLabel(target)}.`;
  return {scenario:predicted.scenario,expected:predicted.description,expectedCounts:labelCounts(predicted.after),rule:predicted.rule,actual:description,actualCounts:labelCounts(actual),activity:comparable?eventText(event):'Not attributable to this step',alert:comparable?alertText(alert):'Not attributable to this step',time:actual.history.at(-1)?.time??'Unknown',matched,review:matched?'Observed device, availability, activity and alert behavior agree with the prediction.':'Review the current demo and Activity or Alerts before drawing a conclusion. Restart the exercise to compare against a fresh baseline.',actualDeviceId:target?.id??null};
}
