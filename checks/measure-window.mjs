import {assess, initialRecovery, instant} from '../lib/d1-window.ts';
const now=Date.UTC(2026,11,12,12,0);
const base={...initialRecovery,time:'2026-12-12 19:00',candidate:'2026-12-12 18:59'};
function expect(name,value,want){const ok=Object.is(value,want);console.log('MEASURE '+JSON.stringify({name,ok,value:String(value),detail:`expected ${want}`}));if(!ok)process.exitCode=1;}
expect('UTC +05:45',instant('2026-12-12 17:45','UTC+05:45'),now);
expect('invalid leap day',instant('2025-02-29 12:00','UTC'),NaN);
for(const [name,delta,want] of [['minute before free window',{candidate:'2026-12-05 19:59'},'expired'],['free boundary',{candidate:'2026-12-05 20:00'},'boundary'],['paid window',{plan:'paid',candidate:'2026-11-15 09:00'},'query'],['unknown plan',{plan:'unknown'},'unknownPlan'],['future incident',{time:'2026-12-12 20:05'},'future'],['candidate after incident',{candidate:'2026-12-12 19:05'},'order'],['deleted uncertain',{incident:'deleted'},'confirmTarget'],['no backup',{incident:'deleted',target:true},'needBackup'],['new target',{incident:'deleted',target:true,backup:true},'importNew']])expect(name,assess({...base,...delta},now).path,want);
const reviewed={...base,verified:'pass',basis:'独立订单总数 1842，逐笔金额一致',actual:base.candidate,bookmark:true,impact:true,undo:true};
expect('independently reconciled',assess(reviewed,now).review,'confirmed');
for(const key of ['basis','actual','bookmark','impact','undo'])expect('missing '+key,assess({...reviewed,[key]:typeof reviewed[key]==='boolean'?false:''},now).review,'incomplete');
expect('failed comparison',assess({...reviewed,verified:'fail'},now).review,'failed');
