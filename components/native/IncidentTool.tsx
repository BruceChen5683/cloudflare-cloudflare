'use client';
import {useRef,useState,useEffect} from 'react';
import {track} from '@/lib/shipsite-events';
function measure(name:string){
 window.setTimeout(()=>{try{track(name,{tool:'incident-review'})}catch{/* Optional measurement must not interrupt local work. */}},0);
}
import example from '@/lib/drill-example.json';
import {Dropzone,PrimaryAction} from '@/components/Layout';
import type {uiStringsFor} from '@/lib/ui-strings';
const sampleText=example.map(record=>JSON.stringify(record)).join('\n');
type Entry={resource:string; product?:string;metric?:string; first?:string;last?:string;dataThrough?:string;age?:number;stale?:boolean;offset?:number;unitName?:string;start?:string;cost?:number;delay?:number;gap?:number;duration?:number;backupTime?:string;dataTime?:string;change?:string;time?:string;action?:string;delta?:number;risk?:string};
type Report={source:"example"|"provided";at:string;count:number;groups:{site:string;usage:Entry[];backups:Entry[];changes:Entry[];actions:Entry[];alerts:Entry[]}[]};
export default function IncidentTool({t}:{t:ReturnType<typeof uiStringsFor>}){
const [text,setText]=useState(''),[file,setFile]=useState<File|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[over,setOver]=useState(false),[progress,setProgress]=useState(0),[report,setReport]=useState<Report|null>(null);const worker=useRef<Worker|null>(null),picker=useRef<HTMLInputElement>(null),area=useRef<HTMLTextAreaElement>(null),output=useRef<HTMLDivElement>(null);
const deadline=useRef<number|undefined>(undefined);
const generation=useRef(0);
function dispose(){
 generation.current++;
 window.clearTimeout(deadline.current);
 worker.current?.terminate();worker.current=null;
}
useEffect(()=>{setText(area.current?.value??"");return dispose},[]);
useEffect(()=>{if(report&&output.current&&output.current.getBoundingClientRect().top>window.innerHeight-120)output.current.scrollIntoView({block:'start'})},[report]);
function stop(){dispose();setBusy(false)}function reset(){stop();setReport(null);setError('')}function choose(f:File|null){reset();if(f&&(f.type==='application/pdf'||/\.pdf$/i.test(f.name))){setFile(null);if(picker.current)picker.current.value='';setError(t.incidentUnsupported);return}setFile(f);if(f){setText('');if(area.current)area.current.value=''}}
async function run(){
 if(busy){stop();return}
 const records=file?'':area.current?.value??'';
 reset();
 setText(records);
 if(!file&&!records.trim()){setError(t.incidentEmpty);area.current?.focus();return}
 const source=!file&&records.trim()===sampleText?'example':'provided';
 const at=new Date().toISOString();
 measure('task_start');
 function fail(line?:number){
   stop();setError(line?`${t.incidentError} (${line} ${t.incidentLine})`:t.incidentError);
   measure('task_error');
 }
 function complete(result:Report){stop();setReport(result);measure('task_complete')}
 try{
   setBusy(true);setProgress(0);
   const id=generation.current;
   const abort=()=>{if(generation.current===id)fail()};
   deadline.current=window.setTimeout(abort,60000);
   if(!file&&records.length<=16384){
     const core=await import('@/public/tools/incident-core.js').catch(()=>null);
     if(generation.current!==id)return;
     if(!core){fail();return}
     const {reviewText}=core;
     const data=reviewText(records,source,at);
     if(data.result)complete(data.result);else fail(data.line);
     return;
   }
   const w=new Worker('/tools/incident-review.js',{type:'module'});
   worker.current=w;
   w.onerror=abort;w.onmessageerror=abort;
   w.onmessage=({data})=>{
     if(worker.current!==w)return;
     if(data.result)complete(data.result);
     else if(data.error)fail(data.line);
     else if(data.size)setProgress(Math.min(99,Math.round(100*data.bytes/data.size)));
   };
   w.postMessage({file,text:records,source,at});
 }catch{fail()}
}
function download(){const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='incident-review.json';a.click();measure('export');setTimeout(()=>URL.revokeObjectURL(url),1000)}const mins=(n:number|undefined)=>n==null?t.incidentUnknown:`${n} ${t.incidentMinute}`;
return <section className="ss-tool incident-tool" id="tool" data-capability="incident-review" data-operation="incident-review" data-tool="incident-review" data-state={busy?'working':report?'success':error?'error':'idle'} aria-label={t.incidentRun}>
<div onDragOver={e=>{e.preventDefault();setOver(true)}} onDragLeave={()=>setOver(false)} onDrop={e=>{e.preventDefault();setOver(false);choose(e.dataTransfer.files[0]||null)}}>
<Dropzone over={over} choose={t.incidentFile} file={<input ref={picker} type="file" aria-label={t.incidentFile} data-tool-input="file" accept=".jsonl,.ndjson,.txt" onChange={e=>choose(e.target.files?.[0]||null)}/>}>
<strong>{file?.name||t.incidentDrop}
</strong>
<small>{t.incidentFormat}
</small>
</Dropzone>
</div>
<div className="paste-heading"><label htmlFor="records">{t.incidentPaste}
</label><button type="button" className="incident-example" data-shipsite-example onClick={()=>{reset();setFile(null);if(picker.current)picker.current.value='';if(area.current)area.current.value=sampleText;setText(sampleText);area.current?.focus({preventScroll:true})}}>{t.incidentExample}</button></div>
{text===sampleText&&<small data-shipsite-example-credit>{t.incidentExampleCredit} <a href="https://creativecommons.org/publicdomain/zero/1.0/">{t.incidentExampleLicence}</a></small>}<textarea rows={3} ref={area} id="records" data-tool-input="records" onInput={e=>{reset();setText(e.currentTarget.value);setFile(null);if(picker.current)picker.current.value=''}}/>{error&&<p role="alert">{error}
</p>}<PrimaryAction type="button" data-jtbd-action="incident-review" data-tool-run="incident-review" onClick={run}>{busy?t.incidentStop:file||text.trim()?t.incidentRun:t.incidentNeed}
</PrimaryAction>{busy&&<div role="status">{t.incidentWorking}<progress value={progress} max={100}/>
</div>}{report&&<div ref={output} className="incident-result" data-tool-output="incident-review" data-state="result">
<header>
<h2>{t.incidentDone}
</h2>
<button type="button" data-shipsite-export="json" className="ss-secondary" onClick={download}>{t.incidentExport}
</button>
</header>
{report.source==='example'&&<p>本地演练示例，不代表生产站已恢复。</p>}
<p>{t.incidentEstimate}：{report.at}　{t.incidentCount}：{report.count}
</p>{report.groups.map(g=>
<article key={g.site}>
<h3>{g.site==='unassigned'?t.incidentAbsent:g.site==='shared'?t.incidentShared:g.site}
</h3>{g.usage.map((r,i)=>
<p key={i}>{r.product} / {r.resource} / {r.metric}<br/>{t.incidentTime}：{r.start??t.incidentUnknown}<br/>{t.incidentDelta}：{r.delta??t.incidentUnknown} {r.unitName}<br/>{t.incidentRange}：{r.first} — {r.last}<br/>{t.incidentThrough}：{r.dataThrough??t.incidentUnknown}<br/>{t.incidentAttribution}：{r.cost==null?t.incidentUnknown:new Intl.NumberFormat('zh-CN',{style:'currency',currency:'USD',maximumFractionDigits:8}).format(r.cost)}　{t.incidentLag}：{mins(r.delay)}
</p>)}{g.backups.map((r,i)=>
<div key={i}>
<strong>{r.resource}
</strong>
<p>{r.stale==null?t.incidentNoAge:r.stale?t.incidentOverdue:t.incidentFresh}　{t.incidentAge}：{mins(r.age)}<br/>{t.incidentStale}：{r.backupTime??t.incidentAbsent}<br/>{t.incidentData}：{r.dataTime??t.incidentUnknown}
</p>
<p>{t.incidentGap}：<b>{mins(r.gap)}
</b>　{t.incidentDrill}：<b>{mins(r.duration)}
</b>
</p>
</div>)}{g.alerts.map((r,i)=>
<p key={i}>{t.incidentNotice}：{mins(r.delay)}
</p>)}{g.changes.map((r,i)=>
<p key={i}>{t.incidentChanges}：{r.time}　{r.resource}　{r.change}　{r.risk}{r.offset!=null&&<>　{t.incidentOffset}：{mins(r.offset)}</>}
</p>)}{g.actions.map((r,i)=>
<p key={i}>{r.time}　{r.action}　{r.metric}：{r.delta??t.incidentUnknown}
</p>)}
</article>)}<small>{t.incidentCost}
</small>
</div>}
</section>}
