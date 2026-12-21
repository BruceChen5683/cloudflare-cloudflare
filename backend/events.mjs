import config from '../lib/site-config.json' with { type: 'json' };
const privacy=config.runtimePrivacy;
const pages = new Set(['/','/pricing/','/about/','/contact/','/terms/','/refund/','/privacy/','/cookies/','/d1-migration-checklist/','/d1-deleted-database-recovery/']);
const events = new Set(['page_view','task_start','task_complete','task_error','export','cta_click','price_view','review_prompt']);
export async function recordEvent(req, env) {
  const reply = status => new Response(null, {status, headers:{'Cache-Control':'no-store'}});
  if(req.method !== 'POST') return reply(405);
  if(req.headers.get('origin') && req.headers.get('origin') !== new URL(req.url).origin) return reply(403);
  if(!req.headers.get('content-type')?.includes('application/json')) return reply(415);
  if(Number(req.headers.get('content-length')) > 4096) return reply(413);
  if(!env.DB || !env.EVENT_LIMIT) return reply(503);
  const key = (env.SHIPSITE_ENVIRONMENT==='preview' && req.headers.get('x-shipsite-qa-visit')) || req.headers.get('cf-connecting-ip') || 'local';
  if(!(await env.EVENT_LIMIT.limit({key})).success) return reply(429);
  const reader=req.body?.getReader(); if(!reader) return reply(400);
  const parts=[]; let size=0;
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4096){await reader.cancel();return reply(413)}parts.push(value)}
  let e;try{e=JSON.parse(await new Blob(parts).text())}catch{return reply(400)}
  if(!e || !events.has(e.name) || !pages.has(e.path)) return reply(400);
  if(privacy?.analytics==='none') return reply(204);
  // The measurement kit sends a visit ID only after opt-in; never infer one from IP or UTM.
  const session=privacy?.analytics==='session' && privacy.requiresConsent===true;
  const sid=session && typeof e.sid==='string' && /^[a-f0-9]{16}$/.test(e.sid) ? e.sid : '';
  if(session && !sid) return reply(204);
  const props={};
  if(e.name==='page_view' && e.props?.entrance===true) {
    props.entrance=true;
    for(const field of ['utm_source','utm_medium','utm_campaign','utm_content']) {
      if(field!=='utm_source' && !props.utm_source) break;
      const value=e.props[field];
      if(typeof value!=='string' || !/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(value)) continue;
      if(field==='utm_content' && !/^bl_[0-9a-f]{8}-[0-9a-f]{3}$/.test(value)) continue;
      props[field]=value.toLowerCase();
    }
  }
  if(e.props?.probe===1 || req.headers.get('x-shipsite-probe')==='1' || req.headers.has('x-shipsite-qa-visit')) props.probe=1;
  if(e.props?.format==='json') props.format='json';
  if(Number.isFinite(e.props?.duration_ms) && e.props.duration_ms>=0) props.duration_ms=Math.round(e.props.duration_ms);
  const now=Date.now();const id='evt_'+crypto.randomUUID().replaceAll('-','').slice(-16);
  try {await env.DB.batch([env.DB.prepare('DELETE FROM shipsite_events WHERE occurred_at < ?').bind(new Date(now-90*86400000).toISOString()),env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind(id,e.name,e.path,JSON.stringify(props),new Date(now).toISOString(),sid)]);return reply(204)}catch{return reply(503)}
}
