/** Explains one selected possibility with evidence, limitations and alternative interpretations. */
import { SOURCES } from '../data/library';
import { translate, type Locale } from '../i18n';
import type { DisplayModel } from './Explorer';
/** Renders the complete explanation for a selected rule, or a quiet empty state. */
export function Inspector({locale,model}:{locale:Locale;model:DisplayModel}) {
 const t=(key:string,values?:Record<string,string|number>)=>translate(locale,key,values);
 const {selected,rule}=model;
 return <aside className="panel inspector"><p className="eyebrow">{t('inspector.heading')}</p>
  {selected&&rule?<><span className={`evidence ${rule.evidence}`}>{t(`evidence.${rule.evidence}`)}</span><h2>{t(`kind.${selected.kind}`)}</h2>
   <p className="fine">{t('inspector.paths',{count:selected.supports.length})}</p>
   <h3>{t('inspector.explain')}</h3><p>{t(`rule.${selected.kind}.explain`)}</p>
   <h3>{t('inspector.premises')}</h3><ul>{rule.inputs.map(kind=><li key={kind}>{t(`kind.${kind}`)}</li>)}</ul>
   <h3>{t('inspector.holder')}</h3><p>{t(selected.holder==='broker'?'inspector.shared':'inspector.local',{app:t(`apps.${selected.appIds[0]}`)})}</p>
   <details><summary>{t('inspector.assumptions')}</summary><p>{t('inspector.assumptionsBody')}</p></details>
   <div className="false-ghost"><h3>{t('inspector.alternative')}</h3><p>{t(`rule.${selected.kind}.alternative`)}</p></div>
   <h3>{t('inspector.limit')}</h3><p>{t(`rule.${selected.kind}.limit`)}</p>
   <h3>{t('inspector.action')}</h3><p>{t(`rule.${selected.kind}.action`)}</p>
   <h3>{t('inspector.source')}</h3>{rule.sourceIds.length?SOURCES.filter(source=>rule.sourceIds.includes(source.id)).map(source=><a className="source-link" href={source.url} target="_blank" rel="noreferrer" key={source.id}>{source.title}</a>):<p>{t('inspector.noSource')}</p>}
   <p className="fine">{t('evidence.note')}</p>
  </>:<p>{t('graph.empty')}</p>}
 </aside>;
}
