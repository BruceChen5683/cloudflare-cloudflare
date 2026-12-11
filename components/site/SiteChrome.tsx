import {Header,Footer,Brand} from '@/components/Layout';
import type {SiteConfig} from '@/lib/site-config';
import {uiStringsFor} from '@/lib/ui-strings';
type Props={config:SiteConfig;path?:string};
export function SiteHeader({config,path='/'}:Props){const t=uiStringsFor(config.language);return <><a className="skip-link" href="#main-content">{t.skip}</a><Header brand={<Brand name={config.brandName} logo={config.brandLogo?<img src={config.brandLogo} width={33} height={33} alt=""/>:undefined}/>} links={config.nav.map(l=><a key={l.href} href={l.href} aria-current={path===l.href?'page':undefined}>{l.label}</a>)} menuLabel={t.menu}/></>}
export function SiteFooter({config}:Props){return <Footer smallprint={<>{config.footerNote} <a href="https://shipsite.ai/">{uiStringsFor(config.language).credit}</a></>}>{config.footerGroups?.map(g=><section key={g.title}><h2>{g.title}</h2>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</section>)}</Footer>}
