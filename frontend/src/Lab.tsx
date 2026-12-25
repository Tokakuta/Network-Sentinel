import {useEffect,useRef,useState} from 'react';
import {labCases,observeStep,predictStep} from './lab';
import type {LabPrediction,LabResult} from './lab';
import type {DemoState,Scenario} from './model';
import './lab.css';

type Props={demo:DemoState;pending:boolean;onStep:(scenario:Scenario)=>Promise<boolean>};
type Attempt={caseId:string;before:DemoState;prediction:LabPrediction;confirmed:boolean};

export default function Lab({demo,pending,onStep}:Props){
  const [selected,setSelected]=useState(labCases[0].id);
  const [records,setRecords]=useState<Record<string,LabResult[]>>({});
  const [attempt,setAttempt]=useState<Attempt|null>(null);
  const [failure,setFailure]=useState('');
  const mounted=useRef(false);const lock=useRef(false);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
  const exercise=labCases.find(c=>c.id===selected)!;
  const results=records[selected]??[];
  const current=exercise.steps[results.length];
  const prediction=current?predictStep(demo,current.scenario):null;
  const busy=pending||attempt!==null;
  useEffect(()=>{
    if(!attempt?.confirmed)return;
    const finish=()=>{
      const result=observeStep(attempt.before,attempt.prediction,demo);
      setRecords(r=>({...r,[attempt.caseId]:[...(r[attempt.caseId]??[]),result]}));
      setAttempt(null);lock.current=false;
    };
    if(demo.tick!==attempt.before.tick){finish();return;}
    // The parent normally updates the state before resolving the request. If the
    // update is delayed, wait for the rerender instead of reporting stale data.
    const timer=window.setTimeout(finish,5000);
    return()=>window.clearTimeout(timer);
  },[attempt,demo]);
  const run=async()=>{
    if(!prediction||prediction.blocked||busy||lock.current)return;
    lock.current=true;setFailure('');
    const next={caseId:selected,before:demo,prediction,confirmed:false};
    setAttempt(next);
    let ok=false;
    try{ok=await onStep(prediction.scenario)}catch{/* Failure is reported below. */}
    if(!mounted.current){lock.current=false;return;}
    if(ok)setAttempt({...next,confirmed:true});
    else{setAttempt(null);lock.current=false;setFailure('The action did not report success. Check the demo state and connection before retrying. No step has been marked complete.');}
  };
  const restart=()=>{if(busy)return;setRecords(r=>({...r,[selected]:[]}));setFailure('');};
  return <section className="lab" aria-label="Guided simulation lab">
    <div className="lab-notice"><div><h2>Training workspace</h2><p>All devices, incidents, times and readings are fictional. Steps only change the existing synthetic demo; no real discovery, probes or external network traffic.</p></div><span className="lab-mode">Manual steps only</span></div>
    <div className="lab-layout">
      <aside className="lab-cases" aria-label="Training exercises">
        <h2>Choose an exercise</h2>
        {labCases.map(c=><button key={c.id} type="button" className={selected===c.id?'lab-case selected':'lab-case'} aria-pressed={selected===c.id} disabled={busy} onClick={()=>{setSelected(c.id);setFailure('')}}><strong>{c.title}</strong><span>{c.description}</span><small>{(records[c.id]??[]).length} of {c.steps.length} steps recorded</small></button>)}
      </aside>
      <div className="lab-workspace">
        <section className="lab-panel">
          <div className="lab-header"><div><p className="lab-eyebrow">Incident exercise</p><h2>{exercise.title}</h2><p className="subtle">{exercise.skills}</p></div><button className="secondary" disabled={busy||!results.length} onClick={restart}>Restart exercise</button></div>
          <div className="lab-progress"><label htmlFor="lab-progress">Progress: {results.length} / {exercise.steps.length} steps</label><progress id="lab-progress" max={exercise.steps.length} value={results.length}/><p className="subtle">Restart clears this exercise record only. Simulated devices, imported inventory, rules, events and alerts are preserved.</p></div>
          <ol className="lab-step-list">{exercise.steps.map((s,i)=><li key={i} className={i===results.length?'current':''} aria-current={i===results.length?'step':undefined}><span>{i+1}. {s.title}</span><small>{results[i]?results[i].matched?'Matched':'Review':i===results.length?'Current':'Waiting'}</small></li>)}</ol>
        </section>
        {current&&prediction?<section className="lab-panel lab-active" aria-labelledby="lab-current-title">
          <p className="lab-eyebrow">Step {results.length+1} of {exercise.steps.length}</p>
          <h2 id="lab-current-title">{current.title}</h2>
          <p>{current.instructions}</p>
          <div className="lab-predict">
            <h3>Expected outcome</h3>
            <strong className="lab-summary-title">{(attempt?.prediction??prediction).summary.title}</strong><p>{(attempt?.prediction??prediction).summary.detail}</p><details className="lab-comparison"><summary>Expected device changes</summary><p>{attempt?.prediction.description??prediction.description}</p></details>
            <p className="subtle">{attempt?.prediction.rule??prediction.rule}</p>
          </div>
          <h3>Investigation question</h3><p>{current.question}</p>
          {prediction.blocked&&!attempt&&<p role="status" className="lab-warning">{prediction.blocked}</p>}
          {failure&&<p role="alert" className="lab-warning">{failure}</p>}
          <button className="lab-run" disabled={busy||Boolean(prediction.blocked)} onClick={()=>void run()}>{attempt?'Recording simulated result...':'Run step'}</button>
        </section>:<section className="lab-panel lab-complete"><h2>Exercise complete</h2><p>{results.filter(r=>r.matched).length} of {exercise.steps.length} simulated observations matched their expected outcomes. Review your evidence below and compare with Activity, Alerts or Devices in the main navigation.</p><p className="subtle">This is an instructional exercise, not a verification of any real network.</p></section>}
        {results.length>0&&<section className="lab-evidence" aria-label="Exercise observation log"><h2>Observation log</h2>{results.map((r,i)=><article className="lab-panel" key={i}>
          <div className="lab-header"><div><p className="lab-eyebrow">Step {i+1} / Fictional time {r.time}</p><h3>{exercise.steps[i].title}</h3></div><span className={r.matched?'lab-result matched':'lab-result review'}>{r.matched?'Matched':'Review'}</span></div>
          <div className="lab-diagnosis"><strong>{r.diagnosis.title}</strong><p>{r.diagnosis.detail}</p><p className="subtle">{r.actualCounts}</p></div>
          <dl className="lab-detail compact"><dt>Activity</dt><dd>{r.activity}</dd><dt>Alert</dt><dd>{r.alert}<br/><span className="subtle">{r.rule}</span></dd></dl>
          <details className="lab-comparison" open={!r.matched||undefined}><summary>{r.matched?'Show expected vs observed evidence':'Review mismatch: expected vs observed'}</summary><dl className="lab-detail"><dt>Expected</dt><dd>{r.expected}<br/><span className="subtle">{r.expectedCounts}</span></dd><dt>Observed</dt><dd>{r.actual}<br/><span className="subtle">{r.actualCounts}</span></dd></dl><p>{r.review}</p></details>
          <div className="lab-takeaway"><h3>What to learn</h3><p>{exercise.steps[i].takeaway}</p></div>
        </article>)}</section>}
      </div>
    </div>
  </section>;
}
