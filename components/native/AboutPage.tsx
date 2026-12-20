import type {NativeRouteProps} from './registry';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import {Points, Section, inline} from '@/components/Layout';

export default function AboutPage({content, config, route}: NativeRouteProps) {
  return <>
    <SiteHeader config={config} currentPath={route.path}/>
    <main id="main-content" className="inner inner-about">
      <Section level={1} title={content.h1} band>
        <div className="ss-point"><p className="ss-lead lead">{inline(content.heroText)}</p></div>
        {content.ctas.map(c => <a key={c.href} href={c.href}>{c.label}</a>)}
      </Section>
      {content.sections.map(s => (
        <Section key={s.id} id={s.id} title={s.title}>
          {s.id !== 'scope' && <div className="ss-point"><p>{inline(s.body)}</p></div>}
          {s.id === 'scope' && (
            <table aria-labelledby="scope-title">
              <tbody>
                {s.body.match(/[^。]+。?/g)?.map((sentence, index) => (
                  <tr key={sentence}>
                    <th scope="row">{['用量记录', '审计日志', '完整导出', '备份排查', '复制限制'][index]}</th>
                    <td>{inline(sentence)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {s.id === "scope" && <a href="/d1-deleted-database-recovery/">D1 整库误删排查</a>}
          {s.id === "method" && <a href="/d1-migration-checklist/">D1 迁移用量核对</a>}{s.items && <Points ordered={s.id === "method"} items={s.id === "method" ? s.items.map(({title, body}) => ({title, text: body})) : s.items}/>}
        </Section>
      ))}
    </main>
    <SiteFooter config={config}/>
  </>;
}
