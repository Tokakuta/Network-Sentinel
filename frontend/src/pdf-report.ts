import {incidentSummary} from './incidents.ts';
import type {AlertItem,DemoState,Status} from './model.ts';

export type ReportHours=24|168;
export type DeviceReport={id:string;name:string;category:string;address:string|null;status:Status;samples:number;online:number;offline:number;unknown:number;availability:number|null;averageLatencyMs:number|null};
export function buildReportData(state:DemoState,hours:ReportHours){
 const end=state.tick,start=Math.max(0,end-hours+1);
 // No reconstruction from snapshots, aggregate counts or current device status.
 const samples=state.samples??[];
 const window=samples.filter(s=>s.tick>=start&&s.tick<=end);
 const metrics:DeviceReport[]=state.devices.map(d=>{
  // A tick can have at most one observation per device; keep the latest if duplicated.
  const observed=[...new Map(window.filter(s=>s.deviceId===d.id).map(s=>[s.tick,s])).values()];
  const online=observed.filter(s=>s.status==='online').length,offline=observed.filter(s=>s.status==='offline').length,unknown=observed.filter(s=>s.status==='unknown').length;
  const latency=observed.filter(s=>s.status==='online'&&typeof s.latencyMs==='number'&&Number.isFinite(s.latencyMs)&&s.latencyMs>=0).map(s=>s.latencyMs as number);
  return {id:d.id,name:d.name,category:d.category,address:d.address,status:d.status,samples:observed.length,online,offline,unknown,availability:online+offline?online/(online+offline)*100:null,averageLatencyMs:latency.length?latency.reduce((a,b)=>a+b,0)/latency.length:null};
 });
 const tickOf=(a:AlertItem)=>(a as AlertItem&{tick?:number}).tick??a.id;
 const alerts=state.alerts.filter(a=>tickOf(a)>=start&&tickOf(a)<=end).sort((a,b)=>tickOf(b)-tickOf(a));
 const current={online:metrics.filter(d=>d.status==='online').length,offline:metrics.filter(d=>d.status==='offline').length,unknown:metrics.filter(d=>d.status==='unknown').length,total:metrics.length};
 const incidents=incidentSummary(state).incidents.map(i=>({kind:i.kind,severity:i.severity,root:i.root.name,affected:i.kind==='outage'?i.affected.length+1:null,valueMs:i.kind==='latency'?i.root.latencyMs:null}));
 return {hours,start,end,current,metrics,alerts,incidents,observedTicks:new Set(window.map(s=>s.tick)).size};
}

const ascii=(value:unknown)=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[\x00-\x1f\x7f]/g,' ').replace(/[^\x20-\x7e]/g,'?');
const literal=(value:unknown)=>ascii(value).replace(/[\\()]/g,ch=>'\\'+ch);
// Conservative glyph widths at 9 pt, including a margin for wide names.
const shorten=(value:unknown,max:number)=>{
 const s=ascii(value),width=(v:string)=>[...v].reduce((n,c)=>n+(/[MW@%]/.test(c)?9:/[A-Z0-9]/.test(c)?7:/[ilI.,:; !|']/.test(c)?3:6),0);
 if(width(s)<=max)return s;
 let cut=s;while(cut&&width(cut+'...')>max)cut=cut.slice(0,-1);
 return cut+'...';
};
const format=(value:number|null,suffix='')=>value===null?'N/A':value.toFixed(1)+suffix;
const statusNames:Record<Status,string>={online:'Online',offline:'Offline',unknown:'Unknown'};
const alertNames:Record<AlertItem['kind'],string>={offline:'Offline',latency:'High latency',discovery:'Discovery'};

// PDF 1.4 with built-in Type 1 fonts. All bytes are ASCII, so string positions are
// byte offsets; no external fonts, services or binary encoding dependency.
export function buildPdfReport(state:DemoState,hours:ReportHours):string{
 const report=buildReportData(state,hours);
 const pages:string[][]=[];
 let page:string[]=[],y=0;
 const ink='0.10 0.16 0.25',muted='0.29 0.36 0.46',white='1 1 1',accent='0.10 0.38 0.54',line='0.87 0.90 0.94',pale='0.95 0.97 0.99';
 const text=(x:number,baseline:number,value:unknown,size=10,bold=false,color=ink)=>page.push(`BT /${bold?'F2':'F1'} ${size} Tf ${color} rg 1 0 0 1 ${x} ${baseline} Tm (${literal(value)}) Tj ET\n`);
 const rect=(x:number,y:number,w:number,h:number,color:string)=>page.push(`${color} rg ${x} ${y} ${w} ${h} re f\n`);
 function addPage(){
  page=[];pages.push(page);
  rect(0,747,595,95,ink);text(40,804,'NETWORK SENTINEL',21,true,white);text(40,779,'SYNTHETIC DEMO / NETWORK REPORT',10,true,'0.62 0.85 0.98');
  text(40,760,`Last ${report.hours} simulated hours | ticks ${report.start} to ${report.end}`,10,false,white);
  y=720;
 }
 const heading=(value:string)=>{text(40,y,value,14,true,accent);y-=20;};
 const room=(height:number)=>{if(y-height<60)addPage();};
 const tableHeader=(columns:Array<[number,string]>)=>{rect(40,y-5,515,22,ink);for(const [x,title] of columns)text(x,y+3,title,9,true,white);y-=23;};
 const row=(columns:Array<[number,unknown]>,index:number)=>{rect(40,y-5,515,22,index%2===0?pale:white);rect(40,y-5,515,0.5,line);for(const [x,value] of columns)text(x,y+3,value,9);y-=22;};
 const inventoryHeader=()=>{heading('Current demo inventory');tableHeader([[45,'Device'],[220,'Category'],[335,'Address'],[468,'Status']]);};
 const metricHeader=()=>{heading('Availability and latency by device');tableHeader([[45,'Device'],[218,'Seen'],[262,'Online'],[304,'Offline'],[345,'Unknown'],[404,'Avail.'],[486,'Avg. ms']]);};
 const incidentHeader=()=>{heading('Active incidents at report time');tableHeader([[45,'Root device'],[220,'Type'],[335,'Severity'],[423,'Impact'],[490,'Latency']]);};
 const alertsHeader=()=>{heading('Alerts in period');tableHeader([[45,'Tick'],[103,'Device'],[297,'Type'],[389,'Value'],[462,'Acknowledged']]);};

 addPage();heading('Current inventory summary');
 const cards:Array<[string,number,string]>=[['Total',report.current.total,ink],['Online',report.current.online,'0.08 0.40 0.28'],['Offline',report.current.offline,'0.62 0.15 0.15'],['Unknown',report.current.unknown,muted]];
 for(let i=0;i<cards.length;i++){const [label,total,color]=cards[i];const x=40+i*131;rect(x,y-48,122,56,pale);text(x+10,y-8,label,10,true,muted);text(x+10,y-33,total,22,true,color);}
 y-=75;text(40,y,`Recorded ticks: ${report.observedTicks} / ${report.end-report.start+1} available tick slots`,10,false,muted);y-=16;
 text(40,y,'Source: synthetic demo only. No live scan, imported inventory or private notes.',10,false,muted);y-=16;
 text(40,y,'Availability excludes unknown status; latency averages online measurements only.',10,false,muted);y-=16;
 text(40,y,'N/A = no known observations or valid online latency in this period.',10,false,muted);y-=16;
 text(40,y,'Alerts reflect only retained demo records; older alerts may no longer be stored.',10,false,muted);y-=33;
 incidentHeader();
 report.incidents.forEach((i,n)=>{if(y-22<60){addPage();incidentHeader();}row([[45,shorten(i.root,166)],[220,i.kind==='outage'?'Outage':'High latency'],[335,i.severity],[423,i.affected??'--'],[490,i.valueMs===null?'--':`${i.valueMs} ms`]],n);});
 if(!report.incidents.length){text(45,y,'No active synthetic incident at report time.',10,false,muted);y-=20;}
 y-=17;room(70);inventoryHeader();
 report.metrics.forEach((d,i)=>{if(y-22<60){addPage();inventoryHeader();}row([[45,shorten(d.name,166)],[220,shorten(d.category,108)],[335,shorten(d.address??'N/A',126)],[468,statusNames[d.status]]],i);});
 if(!report.metrics.length){text(45,y,'No demo devices.',10,false,muted);y-=20;}
 y-=17;room(70);metricHeader();
 report.metrics.forEach((d,i)=>{if(y-22<60){addPage();metricHeader();}row([[45,shorten(d.name,166)],[218,d.samples],[262,d.online],[304,d.offline],[345,d.unknown],[404,format(d.availability,'%')],[486,format(d.averageLatencyMs)]],i);});
 if(!report.metrics.length){text(45,y,'No demo device observations.',10,false,muted);y-=20;}
 y-=17;room(70);alertsHeader();
 report.alerts.forEach((a,i)=>{if(y-22<60){addPage();alertsHeader();}row([[45,(a as AlertItem&{tick?:number}).tick??a.id],[103,shorten(a.device,187)],[297,alertNames[a.kind]],[389,a.valueMs===null?'--':`${a.valueMs} ms`],[462,a.acknowledged?'Yes':'No']],i);});
 if(!report.alerts.length){text(45,y,'No recorded alerts in this period.',10,false,muted);y-=20;}
 for(let i=0;i<pages.length;i++){page=pages[i];rect(40,42,515,0.5,line);text(40,26,'NETWORK SENTINEL / SIMULATION DATA',8,true,muted);text(490,26,`Page ${i+1} / ${pages.length}`,8,false,muted);}
 const objects:string[]=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
 const kids:number[]=[];
 for(const p of pages){const pid=objects.length+1,sid=pid+1;const stream=p.join('');kids.push(pid);objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${sid} 0 R >>`,`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);}
 objects[1]=`<< /Type /Pages /Count ${kids.length} /Kids [${kids.map(n=>n+' 0 R').join(' ')}] >>`;
 let pdf='%PDF-1.4\n',offsets=[0];
 objects.forEach((o,i)=>{offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;});
 const startxref=pdf.length;
 pdf+=`xref\n0 ${offsets.length}\n0000000000 65535 f \n`+offsets.slice(1).map(offset=>String(offset).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${startxref}\n%%EOF\n`;
 return pdf;
}

export function downloadPdfReport(state:DemoState,hours:ReportHours):void{
 const url=URL.createObjectURL(new Blob([buildPdfReport(state,hours)],{type:'application/pdf'}));
 const link=document.createElement('a');link.href=url;link.download=`network-sentinel-demo-${hours}h.pdf`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30_000);
}
