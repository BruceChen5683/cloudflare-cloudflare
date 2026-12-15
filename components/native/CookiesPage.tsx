import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {Section,inline,Points} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';
export default function CookiesPage({content,config}:NativeRouteProps){const t=uiStringsFor(config.language);return <><SiteHeader config={config}/><main id="main-content" className="inner inner-cookies"><Section level={1} title={content.h1}>
  <div className="ss-head"><p>{inline(content.heroText)}</p></div>
</Section>{content.sections.map((s,i)=><Section id={s.id} key={s.id} title={s.title} band={i===0}><div className="ss-head"><p>{inline(s.body)}</p></div></Section>)}<div className="policy-return"><a href="/">{t.toolLink}</a></div></main><SiteFooter config={config}/></>}
