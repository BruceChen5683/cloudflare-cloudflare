import LastUpdated from './LastUpdated';
import type {NativeRouteProps} from './registry';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import {Section, Points, inline} from '@/components/Layout';

function Block({text, wide}: {text: string; wide: boolean}) {
  const lines = text.split('\n');
  if (text.startsWith('|')) {
    const rows = lines.map(line => line.slice(1, -1).split('|').map(cell => cell.trim()));
    return <div className="table-scroll"><table>
      <thead><tr>{rows[0].map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
      <tbody>{rows.slice(2).map(row => <tr key={row[0]}>{row.map((cell,i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
    </table></div>;
  }
  if (text.startsWith('- ')) return <ul className="ss-stack">{lines.map(line => <li key={line}>{inline(line.slice(2))}</li>)}</ul>;
  const emphasis = text.match(/^\*\*(.+?)\*\*(.*)$/);
  const paragraph = emphasis
    ? <p><strong>{emphasis[1]}</strong>{inline(emphasis[2])}</p>
    : <p>{inline(text)}</p>;
  return wide ? <div className="ss-head">{paragraph}</div> : paragraph;
}

export default function D1Guide({route,config,content: guide}: NativeRouteProps) {
  return <><SiteHeader config={config} currentPath={route.path}/>
    <main id="main-content" className="inner inner-about">
      <Section level={1} title={guide.h1} lead={inline(guide.heroText)} band/>
      {guide.sections.map(section => <Section key={section.id} id={section.id} title={section.title}>
        {section.body.split('\n\n').map((text,i) => <Block key={i} text={text} wide={route.path === '/d1-deleted-database-recovery/'}/>)}
        {section.items && <Points items={section.items}/>}
        {section.id === 'pause-conditions' && <p><a href="/d1-deleted-database-recovery/">D1 整库误删排查</a></p>}
        {section.id === 'review-records' && <p><a href="/d1-migration-checklist/">D1 迁移用量核对</a> · <a href="/about/">项目与来源</a></p>}
        {section.id === 'sources' && <p><a href="/about/">项目与来源</a></p>}
      </Section>)}
      {route.lastModified && <LastUpdated date={route.lastModified}/>}
    </main><SiteFooter config={config}/></>;
}
