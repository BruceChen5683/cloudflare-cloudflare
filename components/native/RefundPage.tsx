import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {Section,inline,Points} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';
export default function RefundPage({content,config}:NativeRouteProps){const t=uiStringsFor(config.language);return <><SiteHeader config={config}/><main id="main-content" className="inner inner-refund"><Section level={1} title={content.h1} band>
  <div className="ss-head"><p>{inline(content.heroText)}</p></div>
</Section><article className="refund-clauses">{content.sections.map(s=><Section id={s.id} key={s.id} title={s.title}><div className="ss-head"><p>{inline(s.body)}</p></div>{s.items&&<Points items={s.items}/>}</Section>)}</article><div className="policy-return"><a href="/">{t.toolLink}</a></div></main><SiteFooter config={config}/></>}
