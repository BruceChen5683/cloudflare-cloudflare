import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {Section,inline,Points} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';
import ContactForm from "./ContactForm";
export default function ContactPage({content,config}:NativeRouteProps){const t=uiStringsFor(config.language);return <><SiteHeader config={config}/><main id="main-content" className="inner inner-contact"><Section level={1} title={content.h1}>
  <div className="ss-head"><p>{inline(content.heroText)}</p></div>
<ContactForm t={t}/><div className="contact-scope">{content.sections.map(s=><section className="ss-head" key={s.id} id={s.id}><h2>{s.title}</h2><p>{inline(s.body)}</p>{s.items&&<Points items={s.items}/>}</section>)}</div></Section></main><SiteFooter config={config}/></>}
