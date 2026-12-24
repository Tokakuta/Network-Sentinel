import {useMemo,useState} from 'react';
import {filterDevices,summary,statusLabel} from './model';
import type {Device,Status} from './model';
import {parentId} from './topology';
export default function NetworkMap({devices,onOpen}:{devices:Device[];onOpen:(d:Device)=>void}){
 const [query,setQuery]=useState('');const [status,setStatus]=useState<Status|'all'>('all');
 const filtered=useMemo(()=>filterDevices(devices,query,status),[devices,query,status]);
 const groups=useMemo(()=>[null,'demo-1','demo-5','demo-11'].map(id=>({id,devices:filtered.filter(d=>parentId(d.id)===id),category:id===null?'Upstream monitoring probe':devices.find(d=>d.id===id)?.name??'Unknown'})).filter(g=>g.devices.length),[filtered,devices]);const counts=summary(devices);
 return <section className="network-map" aria-label="Synthetic network map">
  <div className="map-toolbar"><label><span className="sr-only">Search map devices</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a device…"/></label>
   <div className="map-filters" role="group" aria-label="Map status filter">{(['all','online','offline','unknown'] as const).map(s=><button key={s} onClick={()=>setStatus(s)} aria-pressed={status===s}><span className={s==='all'?'map-all-icon':`map-dot ${s}`}/>{s==='all'?'All':statusLabel[s]}<span className="map-count">{s==='all'?devices.length:counts[s]}</span></button>)}</div>
  </div>
  <div className="map-canvas">
   <div className="map-canvas-head"><span>Simulated topology</span><span>{filtered.length} of {devices.length} devices</span></div>
   <div className="map-root"><div className="map-root-logo"><img src="/logo.svg" width="32" height="32" alt=""/></div><div><strong>Monitoring probe</strong><small>{groups.length} visible branches · {filtered.length} devices</small></div></div>
   {groups.length>0?<div className="map-tree topology-tree">{groups.map(g=><section className="map-group" key={g.id??'probe'} aria-label={g.category}>
     <header className="map-group-header"><span className="map-group-name">Connected via {g.category}</span><span className="map-group-count">{g.devices.length}</span></header>
     <div className="map-nodes">{g.devices.map(d=><button className={`map-node ${d.status}`} key={d.id} onClick={()=>onOpen(d)} aria-label={`View ${d.name}, ${statusLabel[d.status]}`}>
      <span className="map-node-top"><span className={`map-dot ${d.status}`}/><strong>{d.name}</strong></span>
      <span className="map-node-address">{d.address??'No address'}</span>
      <span className="map-node-bottom"><span>{d.blockedBy?'Upstream unavailable':statusLabel[d.status]}</span><span>{d.latencyMs===null?'—':`${d.latencyMs} ms`}</span></span>
     </button>)}</div>
    </section>)}</div>:<p className="empty map-empty">No devices match this filter. <button className="text-button" onClick={()=>{setQuery('');setStatus('all')}}>Clear filters</button></p>}
   <div className="map-footnote">Groups show simulated upstream dependencies: probe → router → switch → access point. Unreachable downstream devices may still be powered on. No topology was discovered on a real network.</div>
  </div>
 </section>
}
