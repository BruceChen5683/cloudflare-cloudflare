import LastUpdated from './LastUpdated';
import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {HeroTool,Section,Points,Faq,inline} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';
import IncidentTool from './IncidentTool';
export default function HomePage({content,config,route}:NativeRouteProps){const t=uiStringsFor(config.language);const closing=content.sections.find(s=>s.id==="back-to-tool");return <><SiteHeader config={config} currentPath={route.path}/><main id="main-content"><HeroTool title={content.h1} intro={inline(content.heroText)}><IncidentTool t={t}/></HeroTool>{content.sections.filter(s=>s!==closing).map(s=><Section key={s.id} id={s.id} title={s.title}><div className="ss-head"><p>{inline(s.body)}</p></div>{s.table && s.items?.[0] && <div className="ss-head">
  <h3>{s.items[0].title}</h3>
  <p>{inline(s.items[0].body)}</p>
</div>}
{s.table&&<div className="ss-scroll"><table><caption>{s.table.caption} {s.table.lastCheckedAt}</caption><thead><tr>{s.table.columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{s.table.rows.map((r,i)=><tr key={i}>{r.cells.map((c,j)=><td key={j}>{inline(c)}</td>)}</tr>)}</tbody></table></div>}
{s.items&&<Points items={s.items.slice(s.table ? 1 : 0).map(({title,body})=>({title:inline(title),text:inline(body)}))}/ >}{s.id === "attribution" && <a href="/d1-migration-checklist/">D1 迁移用量核对</a>}{s.id === 'recovery-proof' && <div><img src="/images/time-gap.png" alt="上段在下段之前结束，两端之间留有间隔"/></div>}{s.steps&&<Points ordered items={s.steps.map(({title,body})=>({title:inline(title),text:inline(body)}))}/ >}</Section>)}<Section title={t.faq} id="faq"><Faq items={content.faq||[]}/></Section>
{closing && <Section id={closing.id} title={closing.title} lead={inline(closing.body)}>
  <a className="tool-return" href="#tool">{t.incidentNeed}</a>
</Section>}
<LastUpdated date="2026-12-12"/></main><SiteFooter config={config}/></>}
