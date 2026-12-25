import {useMemo,useState} from 'react';
import {incidentSummary} from './incidents';
import type {DemoState,Device} from './model';
import './incidents.css';

export default function Incidents({demo,onOpen}:{demo:DemoState;onOpen:(d:Device)=>void}){
 const {incidents,roots,degraded,unreachable,unknown}=useMemo(()=>incidentSummary(demo),[demo]);
 const [filter,setFilter]=useState<'all'|'outage'|'latency'>('all');
 const [search,setSearch]=useState('');
 const visible=incidents.filter(i=>(filter==='all'||i.kind===filter)&&[i.title,i.root.name,...i.affected.map(d=>d.name)].some(x=>x.toLowerCase().includes(search.trim().toLowerCase())));
 return <section className="incident-panel" aria-labelledby="incident-heading">
  <div className="section-head"><div><h2 id="incident-heading">Active incidents</h2><p className="subtle">Current synthetic state, independent of alert acknowledgement.</p></div><span className={incidents.length?'incident-state attention':'incident-state clear'}>{incidents.length?'Needs review':'No active incidents'}</span></div>
  <div className="incident-metrics"><div><span>Root faults</span><strong>{roots}</strong></div><div><span>Unreachable</span><strong>{unreachable}</strong></div><div><span>High latency</span><strong>{degraded}</strong></div><div><span>Unknown</span><strong>{unknown}</strong></div></div>
  <div className="incident-filters"><label><span className="sr-only">Filter active incidents</span><select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">All incidents</option><option value="outage">Outages</option><option value="latency">High latency</option></select></label><label><span className="sr-only">Search active incidents</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find an affected device…"/></label></div>
  {!visible.length?<p className="incident-empty">{incidents.length?'No incidents match your filters.':'No known root failures or measurements above the configured threshold.'}</p>:<div className="incident-list">{visible.map(i=><article key={i.id} className="incident-row">
   <div className="incident-row-head"><div><span className={`incident-severity ${i.severity}`}>{i.severity==='critical'?'Critical':i.severity==='major'?'Major':'Warning'}</span><button className="device-name" onClick={()=>onOpen(i.root)}>{i.title}</button><p className="subtle">{i.description}</p></div><span className="incident-impact">{i.kind==='outage'?`${i.affected.length+1} affected`:'Degraded'}</span></div>
   {i.affected.length>0&&<details className="incident-devices"><summary>View {i.affected.length} downstream device{i.affected.length===1?'':'s'}</summary><ul>{i.affected.map(d=><li key={d.id}><button className="text-button" onClick={()=>onOpen(d)}>{d.name}</button><span>Unreachable upstream</span></li>)}</ul></details>}
  </article>)}</div>}
  <p className="subtle incident-footnote">Unknown devices are not counted as failures. Acknowledging an alert does not repair an incident. Impact is attributed once to the current simulated cause.</p>
 </section>;
}
