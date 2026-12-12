'use client';
import {useRef,useState,type FormEvent} from 'react';
import type {UiStrings} from '@/lib/ui-strings';
export default function ContactForm({t}:{t:UiStrings}) {
  const [busy,setBusy]=useState(false),[status,setStatus]=useState('');
  const pending=useRef(false);
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(pending.current)return;
    const form=e.currentTarget, data=new FormData(form);
    const name=String(data.get('name')??'').trim();
    const email=String(data.get('email')??'').trim(), message=String(data.get('message')??'').trim();
    if(!message || [...message].length>2000){setStatus(t.contactInvalid);form.querySelector('textarea')?.focus();return;}
    pending.current=true;setBusy(true);setStatus(t.contactBusy);
    try {const response=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(email?{name,email,message}:{name,message})});
      if(response.status!==201 || (await response.json()).ok!==true)throw new Error();
      form.reset();setStatus(t.contactDone);
    }catch{setStatus(t.contactFailed);}finally{pending.current=false;setBusy(false);}
  }
  return <form data-shipsite-contact className="contact-form" onSubmit={submit} aria-busy={busy}><label htmlFor="contact-name">姓名（选填）</label><input id="contact-name" name="name" autoComplete="name" maxLength={200} readOnly={busy}/><label htmlFor="reply-email">{t.contactEmail}</label><input id="reply-email" type="email" name="email" autoComplete="email" maxLength={254} readOnly={busy}/><label htmlFor="contact-message">{t.contactMessage}</label><textarea id="contact-message" name="message" required rows={5} maxLength={2000} readOnly={busy}/><button type="submit" disabled={busy}>{busy?t.contactBusy:t.contactSend}</button><p data-shipsite-status role="status" aria-live="polite">{status}</p></form>;
}
