import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {Section,inline,Points} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';
export default function TermsPage({content,config}:NativeRouteProps){const t=uiStringsFor(config.language);return <><SiteHeader config={config}/><main id="main-content" className="inner inner-terms"><Section level={1} title={content.h1} lead={content.heroText} band/><article className="terms-clauses">{content.sections.map(s=><Section id={s.id} key={s.id} title={s.title}><p>{inline(s.body)}</p>{s.items&&<Points items={s.items}/>}</Section>)}</article><div className="policy-return"><a href="/">{t.toolLink}</a></div></main><SiteFooter config={config}/></>}
