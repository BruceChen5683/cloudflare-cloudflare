'use client';
import {useRef,useState,useEffect} from 'react';
import {track} from '@/lib/shipsite-events';
import example from '@/lib/drill-example.json';
import {Dropzone,PrimaryAction} from '@/components/Layout';
import type {uiStringsFor} from '@/lib/ui-strings';
const sampleText=example.map(record=>JSON.stringify(record)).join('\n');
type Entry={resource:string; product?:string;metric?:string; first?:string;last?:string;dataThrough?:string;age?:number;stale?:boolean;offset?:number;unitName?:string;start?:string;cost?:number;delay?:number;gap?:number;duration?:number;backupTime?:string;dataTime?:string;change?:string;time?:string;action?:string;delta?:number;risk?:string};
type Report={source:"example"|"provided";at:string;count:number;groups:{site:string;usage:Entry[];backups:Entry[];changes:Entry[];actions:Entry[];alerts:Entry[]}[]};
export default function IncidentTool({t}:{t:ReturnType<typeof uiStringsFor>}){
const [text,setText]=useState(''),[file,setFile]=useState<File|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[over,setOver]=useState(false),[progress,setProgress]=useState(0),[report,setReport]=useState<Report|null>(null);const worker=useRef<Worker|null>(null),picker=useRef<HTMLInputElement>(null),area=useRef<HTMLTextAreaElement>(null),output=useRef<HTMLDivElement>(null);
useEffect(()=>()=>worker.current?.terminate(),[]);useEffect(()=>{if(report&&output.current&&output.current.getBoundingClientRect().top>window.innerHeight-120)output.current.scrollIntoView({block:'start'})},[report]);
function stop(){worker.current?.terminate();worker.current=null;setBusy(false)}function reset(){stop();setReport(null);setError('')}function choose(f:File|null){reset();if(f&&(f.type==='application/pdf'||/\.pdf$/i.test(f.name))){setFile(null);if(picker.current)picker.current.value='';setError(t.incidentUnsupported);return}setFile(f);if(f)setText('')}
function run(){if(busy){stop();return}if(!file&&!text.trim()){setError(t.incidentEmpty);area.current?.focus();return}reset();track('task_start',{tool:'incident-review'});setBusy(true);setProgress(0);try{const w=new Worker('/tools/incident-review.js');worker.current=w;w.onmessage=({data})=>{if(worker.current!==w)return;if(data.result){setReport(data.result);track('task_complete',{tool:'incident-review'});stop()}else if(data.error){setError(`${t.incidentError} (${data.line} ${t.incidentLine})`);stop()}else if(data.size)setProgress(Math.min(99,Math.round(100*data.bytes/data.size)))};w.onerror=()=>{if(worker.current!==w)return;setError(t.incidentError);stop()};w.postMessage({file,text,source:!file&&text.trim()===sampleText?"example":"provided"})}catch{stop();setError(t.incidentError)}}
function download(){const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='incident-review.json';a.click();track('export',{tool:'incident-review'});setTimeout(()=>URL.revokeObjectURL(url),1000)}const mins=(n:number|undefined)=>n==null?t.incidentUnknown:`${n} ${t.incidentMinute}`;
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
</label><button type="button" className="incident-example" data-shipsite-example onClick={()=>{reset();setFile(null);if(picker.current)picker.current.value='';setText(sampleText);area.current?.focus({preventScroll:true})}}>{t.incidentExample}</button></div>
{text===sampleText&&<small data-shipsite-example-credit>{t.incidentExampleCredit} <a href="https://creativecommons.org/publicdomain/zero/1.0/">{t.incidentExampleLicence}</a></small>}<textarea rows={3} ref={area} id="records" data-tool-input="records" value={text} onInput={e=>{reset();setText(e.currentTarget.value);setFile(null);if(picker.current)picker.current.value=''}}/>{error&&<p role="alert">{error}
</p>}<PrimaryAction data-jtbd-action="incident-review" data-tool-run="incident-review" aria-disabled={!file&&!text.trim()} onClick={run}>{busy?t.incidentStop:file||text.trim()?t.incidentRun:t.incidentNeed}
</PrimaryAction>{busy&&<div role="status">{t.incidentWorking}<progress value={progress} max={100}/>
</div>}{report&&<div ref={output} className="incident-result" data-tool-output="incident-review" data-state="result">
<header>
<h2>{t.incidentDone}
</h2>
<button className="ss-secondary" onClick={download}>{t.incidentExport}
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
