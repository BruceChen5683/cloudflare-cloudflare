const pages = new Set(['/','/pricing/','/about/','/contact/','/terms/','/refund/','/privacy/','/cookies/']);
const events = new Set(['page_view','task_start','task_complete','task_error','export','cta_click','price_view','tool_start','result','paywall_shown']);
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
  const props={}; if(e.props?.probe===1) props.probe=1; if(e.props?.format==='json') props.format='json';
  if(Number.isFinite(e.props?.duration_ms) && e.props.duration_ms>=0) props.duration_ms=Math.round(e.props.duration_ms);
  if(e.name==='page_view' && e.props?.entrance===true) props.entrance=true;
  if(e.name==='result' && ['example','provided'].includes(e.props?.source)) props.source=e.props.source;
  if(['paywall_shown','cta_click'].includes(e.name)) {
    for(const k of ['moment','offer_id','variant']) if(typeof e.props?.[k]==='string' && /^[a-z0-9_-]{1,64}$/i.test(e.props[k])) props[k]=e.props[k];
  }
  const sid=typeof e.sid==='string' && /^[a-f0-9]{16}$/.test(e.sid) ? e.sid : ''; 
  try {
    const stored=await env.DB.prepare(sid ? 'INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)' : 'INSERT INTO shipsite_events(id,name,path,props,occurred_at) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),e.name,e.path,JSON.stringify(props),new Date().toISOString(),...(sid?[sid]:[])).run();
    return reply(stored.success && stored.meta.changes===1 ? 204 : 503);
  } catch {return reply(503)}
}

export async function weeklyResults(req,env){
  if(req.method!=='GET') return new Response(null,{status:405});
  try {
    const since=new Date(Date.now()-7*86400000).toISOString();
    const row=await env.DB.prepare("SELECT COUNT(*) AS count FROM shipsite_events WHERE occurred_at>=? AND name='result' AND json_extract(props,'$.source')='provided' AND coalesce(json_extract(props,'$.probe'),0)=0").bind(since).first();
    return Response.json({count:row.count},{headers:{'Cache-Control':'public, max-age=60'}});
  } catch {return new Response(null,{status:503})}
}
