function reply(status, data, more = {}) {
  return Response.json(data, {status, headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...more}});
}
export async function contact(request, env) {
  if (request.method !== 'POST') return reply(405,{error:'method_not_allowed'},{Allow:'POST'});
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403,{error:'origin_not_allowed'});
  try {
    const {success} = await env.CONTACT_LIMIT.limit({key:request.headers.get('CF-Connecting-IP') || 'local'});
    if (!success) return reply(429,{error:'rate_limited'},{'Retry-After':'60'});
    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(415,{error:'unsupported_media_type'});
    const reader = request.body?.getReader();
    if (!reader) return reply(400,{error:'invalid_request'});
    const decoder = new TextDecoder('utf-8',{fatal:true});
    let size = 0, raw = '', data;
    try {
      for (;;) {
        const {value,done} = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 16384) { await reader.cancel(); return reply(413,{error:'body_too_large'}); }
        raw += decoder.decode(value,{stream:true});
      }
      data = JSON.parse(raw + decoder.decode());
    } catch { return reply(400,{error:'invalid_request'}); }
    if (!data || typeof data !== 'object' || Array.isArray(data) || Object.keys(data).some(k=>!['name','message','email'].includes(k))) return reply(400,{error:'invalid_request'});
    if ('name' in data && (typeof data.name !== 'string' || data.name.length > 200)) return reply(400,{error:'invalid_request'});
    const name = data.name?.trim() || '';
    const message = typeof data.message === 'string' && data.message.trim();
    const email = typeof data.email === 'string' ? data.email.trim() : null;
    if (!message || [...message].length > 2000 || ('email' in data && (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))) return reply(400,{error:'invalid_request'});
    const write = await env.DB.prepare('INSERT INTO shipsite_contact_messages (id,message,email,path,payload) VALUES (?,?,?,?,?)').bind('msg_'+crypto.randomUUID().replaceAll('-','').slice(0,16),message,email,'/contact/',JSON.stringify({name,email:email||'',message})).run();
    if (!write.success) throw new Error('write_failed');
    return reply(201,{ok:true});
  } catch { return reply(503,{error:'contact_unavailable'}); }
}
