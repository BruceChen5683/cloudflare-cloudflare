/** Parse a wall clock at an explicit offset without inheriting the device's time zone. */
export function instant(text:string,zone:string):number {
 const z=/^UTC(?:([+-])(\d{2}):(\d{2}))?$/.exec(zone.trim());
 const t=/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/.exec(text.trim());
 if(!z||!t)return NaN;
 const offset=Number(z[2]||0)*60+Number(z[3]||0);
 if(Number(z[3]||0)>59||offset>840)return NaN;
 const iso=`${t[1]}-${t[2]}-${t[3]}T${t[4]}:${t[5]}`;
 const ms=Date.parse(iso+':00Z');
 if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,16)!==iso)return NaN;
 return ms-(z[1]==='-'?-1:1)*offset*60000;
}
export type RecoveryInput={incident:string;plan:string;time:string;candidate:string;zone:string;verified:string;target:boolean;backup:boolean;bookmark:boolean;impact:boolean;undo:boolean;basis:string;actual:string;reason:string};
export const initialRecovery:RecoveryInput={incident:'rows',plan:'free',time:'',candidate:'',zone:'UTC+08:00',verified:'pending',target:false,backup:false,bookmark:false,impact:false,undo:false,basis:'',actual:'',reason:''};
export function assess(f:RecoveryInput,now:number){
 const days=f.plan==='free'?7:f.plan==='paid'?30:0;
 const incident=instant(f.time,f.zone),candidate=instant(f.candidate,f.zone),actual=instant(f.actual,f.zone);
 const path=f.incident==='deleted'?(!f.target?'confirmTarget':!f.backup?'needBackup':'importNew'):f.incident!=='rows'?'confirmScope':(!Number.isFinite(candidate)||!Number.isFinite(incident))?'invalid':candidate>=incident?'order':incident>now?'future':!days?'unknownPlan':candidate<now-days*86400000?'expired':candidate===now-days*86400000?'boundary':'query';
 const prerequisites=path==='importNew'||(path==='query'&&f.bookmark&&f.impact&&f.undo);
 const complete=prerequisites&&Number.isFinite(actual)&&actual<=now&&Boolean(f.basis.trim());
 const review=f.verified==='fail'?'failed':f.verified==='pass'&&complete?'confirmed':f.verified==='pass'?'incomplete':'pending';
 return {path,review,days,now,candidate,incident,start:days?now-days*86400000:NaN};
}
