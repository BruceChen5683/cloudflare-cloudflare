import LastUpdated from './LastUpdated';
import guide from '@/content/d1-migration-checklist.json';
import type {NativeRouteProps} from './registry';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import {Section, Points, inline} from '@/components/Layout';

function Block({text}: {text: string}) {
  const lines = text.split('\n');
  if (text.startsWith('|')) {
    const rows = lines.map(line => line.slice(1, -1).split('|').map(cell => cell.trim()));
    return <div className="table-scroll"><table>
      <thead><tr>{rows[0].map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
      <tbody>{rows.slice(2).map(row => <tr key={row[0]}>{row.map((cell,i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
    </table></div>;
  }
  if (text.startsWith('- ')) return <ul>{lines.map(line => <li key={line}>{inline(line.slice(2))}</li>)}</ul>;
  return <p>{inline(text)}</p>;
}

export default function MigrationGuide({route,config}: NativeRouteProps) {
  return <><SiteHeader config={config} currentPath={route.path}/>
    <main id="main-content" className="inner inner-about">
      <Section level={1} title={guide.h1} lead={inline(guide.heroText)} band/>
      {guide.sections.map(section => <Section key={section.id} id={section.id} title={section.title}>
        {section.body.split('\n\n').map((text,i) => <Block key={i} text={text}/>)}
        {section.items && <Points items={section.items}/>}
        {section.id === 'sources' && <p><a href="/about/">项目与来源</a></p>}
      </Section>)}
      <LastUpdated date="2026-12-13"/>
    </main><SiteFooter config={config}/></>;
}
