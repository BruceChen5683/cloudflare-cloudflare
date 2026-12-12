import type {NativeRouteProps} from './registry';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import {Points, Section, inline} from '@/components/Layout';

export default function AboutPage({content, config, route}: NativeRouteProps) {
  return <>
    <SiteHeader config={config} currentPath={route.path}/>
    <main id="main-content" className="inner inner-about">
      <Section level={1} title={content.h1} lead={inline(content.heroText)} band>
        {content.ctas.map(c => <a key={c.href} href={c.href}>{c.label}</a>)}
      </Section>
      {content.sections.map(s => (
        <Section key={s.id} id={s.id} title={s.title} lead={inline(s.body)}>
          {s.id === "method" && <a href="/d1-migration-checklist/">D1 迁移用量核对</a>}{s.items && <Points ordered={s.id === "method"} items={s.id === "method" ? s.items.map(({title, body}) => ({title, text: body})) : s.items}/>}
        </Section>
      ))}
    </main>
    <SiteFooter config={config}/>
  </>;
}
