import type {NativeRouteProps} from './registry';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import {Points, Section} from '@/components/Layout';

export default function AboutPage({content, config}: NativeRouteProps) {
  return <>
    <SiteHeader config={config}/>
    <main id="main-content" className="inner inner-about">
      <Section level={1} title={content.h1} lead={content.heroText} band>
        {content.ctas.map(c => <a key={c.href} href={c.href}>{c.label}</a>)}
      </Section>
      {content.sections.map(s => (
        <Section key={s.id} id={s.id} title={s.title} lead={s.body}>
          {s.items && <Points items={s.items}/>}
        </Section>
      ))}
    </main>
    <SiteFooter config={config}/>
  </>;
}
