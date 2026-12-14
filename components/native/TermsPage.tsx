import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {Section,inline,Points} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';

const comparisons = [['liability','termination'], ['your-content','intellectual-property']];

export default function TermsPage({content,config}:NativeRouteProps){
  const t=uiStringsFor(config.language);
  return <><SiteHeader config={config}/><main id="main-content" className="inner inner-terms">
    <Section level={1} title={content.h1} lead={content.heroText} band/>
    <article className="terms-clauses">
      {content.sections.map(s=>{
        const pair=comparisons.find(ids=>ids.includes(s.id));
        if (!pair) return <Section id={s.id} key={s.id} title={s.title}><p>{inline(s.body)}</p>{s.items&&<Points items={s.items}/>}</Section>;
        if (pair[0]!==s.id) return null;
        return <Section key={s.id}>
          <div className="ss-scroll"><table><tbody>
            {content.sections.filter(row=>pair.includes(row.id)).map(row=>
              <tr key={row.id} id={row.id}>
                <th scope="row">{row.title}</th>
                <td>{inline(row.body)}</td>
              </tr>
            )}
          </tbody></table></div>
        </Section>;
      })}
    </article>
    <div className="policy-return"><a href="/">{t.toolLink}</a></div>
  </main><SiteFooter config={config}/></>;
}
