import {useState} from 'react';
import type {DemoState,Device} from './model';
import {deviceSamples,sampleMetrics,simulatedHour} from './history';
import type {HistoryHours} from './history';

export default function DeviceMetrics({demo,device}:{demo:DemoState;device:Device}){
 const [hours,setHours]=useState<HistoryHours>(24);
 const samples=deviceSamples(demo,device.id,hours),m=sampleMetrics(samples);
 const W=360,H=130,L=33,R=12,T=10,B=23,innerW=W-L-R,innerH=H-T-B;
 const start=demo.tick-hours+1;const x=(tick:number)=>L+(tick-start)*innerW/(hours-1);
 const max=Math.max(50,Math.ceil((m.peak??0)/50)*50);const y=(ms:number)=>T+innerH*(1-ms/max);
 const values=samples.map(s=>s.status==='online'?s.latencyMs:null);
 let path=''; samples.forEach((s,i)=>{const v=values[i];if(v!==null)path+=(i>0&&values[i-1]!==null&&samples[i-1].tick===s.tick-1?' L':' M')+`${x(s.tick)},${y(v)}`});
 return <section className="device-metrics" aria-labelledby="device-metrics-title">
 <div className="section-head"><h3 id="device-metrics-title">Device metrics</h3><div className="history-range" role="group" aria-label="Device history period">{([24,168] as HistoryHours[]).map(h=><button className="secondary" key={h} aria-pressed={hours===h} onClick={()=>setHours(h)}>{h===24?'24h':'7d'}</button>)}</div></div>
 <p className="subtle">Simulated hours · {m.count}/{hours} observations</p>
 <div className="history-stats"><div><span>Availability</span><strong>{m.availability===null?'—':m.availability.toFixed(1)+'%'}</strong></div><div><span>Mean latency</span><strong>{m.average===null?'—':m.average.toFixed(1)+' ms'}</strong></div><div><span>Peak latency</span><strong>{m.peak===null?'—':m.peak+' ms'}</strong></div></div>
 <h4>Status timeline</h4><div className="history-timeline" style={{gridTemplateColumns:`repeat(${hours}, minmax(0,1fr))`}} role="img" aria-label={`Status samples: ${m.online} online, ${m.offline} offline, ${m.unknown} unknown, ${hours-m.count} not observed`}>{Array.from({length:hours},(_,i)=>{const t=start+i,s=samples.find(p=>p.tick===t);return <span key={t} className={s?.status??'missing'} title={s?`${simulatedHour(t)}: ${s.status}`:'Not observed'}/>})}</div>
 <div className="history-legend"><span><i className="online"/>Online</span><span><i className="offline"/>Offline</span><span><i className="unknown"/>Unknown</span><span><i className="missing"/>No sample</span></div>
 <h4>Latency over time</h4>
 {m.average===null?<p className="subtle history-no-data">No online latency observations in this period.</p>:<svg className="device-latency-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Simulated latency graph; average ${m.average.toFixed(1)} ms, peak ${m.peak} ms. Missing and offline hours have gaps.`}>
 {[0,max/2,max].map(v=><g key={v}><line x1={L} x2={W-R} y1={y(v)} y2={y(v)} className="gridline"/><text x={L-5} y={y(v)+4} textAnchor="end" className="axis">{v}</text></g>)}
 <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round"/>{samples.map((s,i)=>values[i]===null?null:<circle key={s.tick} cx={x(s.tick)} cy={y(values[i]!)} r={hours===24?2.7:1.6} fill="var(--accent)"><title>{simulatedHour(s.tick)}: {values[i]} ms</title></circle>)}
 <text className="axis" x={L} y={H-5}>{hours===24?'23h ago':'167h ago'}</text><text className="axis" x={W-R} y={H-5} textAnchor="end">Current</text></svg>}
 <p className="subtle">Availability uses online ÷ known observations. Unknown and unobserved hours are excluded; latency uses online samples only.</p>
 </section>
}
