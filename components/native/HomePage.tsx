import LastUpdated from './LastUpdated';
import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {HeroTool,Section,Faq,inline} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';
import IncidentTool from './IncidentTool';
function ReviewTable({rows, ordered = false}: {rows: {title:string; body:string}[]; ordered?: boolean}) {
  return <div className="ss-scroll"><table>
    <thead><tr><th scope="col">{ordered ? '步骤' : '核对项'}</th><th scope="col">核对方法与判断依据</th></tr></thead>
    <tbody>{rows.map(({title,body},i)=><tr key={title}>
      <th scope="row">{ordered && `${i+1}. `}{inline(title)}</th>
      <td>{inline(body)}</td>
    </tr>)}</tbody>
  </table></div>;
}
export default function HomePage({content,config,route}:NativeRouteProps){const t=uiStringsFor(config.language);const closing=content.sections.find(s=>s.id==="back-to-tool");return <><SiteHeader config={config} currentPath={route.path}/><main id="main-content"><HeroTool title={content.h1}><IncidentTool t={t}/></HeroTool>
<Section><div className="ss-head"><p>{inline(content.heroText)}</p></div></Section>
{content.sections.filter(s=>s!==closing).map(s=><Section key={s.id} id={s.id} title={s.title}><div className={s.id === 'd1-spending-limit' ? 'ss-flow' : 'ss-head'}><p>{inline(s.body)}</p></div>{s.table && s.items?.[0] && <div className="ss-head">
  <h3>{s.items[0].title}</h3>
  <p>{inline(s.items[0].body)}</p>
</div>}
{s.table&&<div className="ss-scroll"><table><caption>{s.table.caption} {s.table.lastCheckedAt}</caption><thead><tr>{s.table.columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{s.table.rows.map((r,i)=><tr key={i}>{r.cells.map((c,j)=><td key={j}>{inline(c)}</td>)}</tr>)}</tbody></table></div>}
{s.items&&<ReviewTable rows={s.items.slice(s.table ? 1 : 0)}/>}{s.id === "attribution" && <a href="/d1-migration-checklist/">D1 迁移用量核对</a>}{s.id === 'recovery-proof' && <div><img loading="lazy" src="/images/time-gap.png" alt="上段在下段之前结束，两端之间留有间隔"/></div>}{s.id === "recovery-proof" && <a href="/d1-deleted-database-recovery/">D1 整库误删排查</a>}{s.steps&&<ReviewTable ordered rows={s.steps}/>}</Section>)}<Section title={t.faq} id="faq"><Faq items={content.faq||[]}/></Section>
{closing && <Section id={closing.id} title={closing.title}>
  <div className="ss-head"><p>{inline(closing.body)}</p></div>
  <a className="tool-return" href="#tool">{t.incidentNeed}</a>
</Section>}
<LastUpdated date="2026-12-12"/></main><SiteFooter config={config}/></>}
