/** App selection, explicit assumptions and computed results form the investigation flow. */
import { APPS } from '../data/library';
import type { Scenario } from '../domain/types';
import type { present } from '../domain/presentation';
import { translate, number, type Locale } from '../i18n';
import { Inspector } from './Inspector';
import { GhostGraph } from './GhostGraph';
export type DisplayModel=ReturnType<typeof present>;
interface Props { locale:Locale;scenario:Scenario;model:DisplayModel;onToggleApp:(id:string)=>void;onChoose:(kind:string)=>void;onScenario:(s:Scenario)=>void;onAll:()=>void;onClear:()=>void; }

/** Renders declared fictional data types alongside the engine's derived possibilities. */
export function Explorer({locale,scenario,model,onToggleApp,onChoose,onScenario,onAll,onClear}:Props) {
 const t=(key:string,values?:Record<string,string|number>)=>translate(locale,key,values);
 return <div className="workbench">
  <aside className="panel apps"><div className="panel-heading"><span className="small-sigil">✦</span><h2>{t('apps.heading')}</h2></div><p className="muted">{t('apps.description')}</p>
   <div className="app-actions"><span>{t('apps.count',{count:model.selectedApps.length})}</span><button className="text-button" onClick={onAll}>{t('apps.all')}</button><button className="text-button" onClick={onClear}>{t('apps.none')}</button></div>
   <div className="app-grid">{APPS.map(app=><label key={app.id} className={`app-card ${scenario.appIds.includes(app.id)?'selected':''}`}><input type="checkbox" checked={scenario.appIds.includes(app.id)} onChange={()=>onToggleApp(app.id)}/><span className="app-symbol" aria-hidden="true">{t(`category.${app.id}`).slice(0,1)}</span><span><strong>{t(`apps.${app.id}`)}</strong><small>{t(`category.${app.id}`)}</small><span className="data-hint">{app.kinds.map(kind=>t(`kind.${kind}`)).join(' · ')}</span></span></label>)}</div>
  </aside>
  <section className="chamber"><div className="assumptions panel"><h2>{t('assumptions.heading')}</h2><div className="assumption-grid">
   <label className="switch-row"><input type="checkbox" checked={scenario.commonRecipient} onChange={e=>onScenario({...scenario,commonRecipient:e.target.checked})}/><span><strong>{t('assumptions.share')}</strong><small>{t('assumptions.shareHelp')}</small></span></label>
   <label className="switch-row"><input type="checkbox" checked={scenario.linkRecords} onChange={e=>onScenario({...scenario,linkRecords:e.target.checked})}/><span><strong>{t('assumptions.link')}</strong><small>{t('assumptions.linkHelp')}</small></span></label>
   </div><p className="fine">{t('assumptions.limit')}</p></div>
   <div className="panel graph-panel"><div className="graph-heading"><div><p className="eyebrow">{t('brand.tagline')}</p><h2>{t('graph.heading')}</h2></div><span className="pill">{t('graph.count',{count:model.after})}</span></div><p className="muted">{t('graph.description')}</p>
    <div className="comparison" aria-live="polite"><div><span>{t('graph.baseline')}</span><strong>{number(locale,model.before)}</strong></div><span className="comparison-divider" aria-hidden="true">/</span><div><span>{t('graph.after')}</span><strong>{number(locale,model.after)}</strong></div><p>{t('graph.metricNote')}</p></div>
    {model.selected?<GhostGraph locale={locale} graph={model.graph} onChoose={onChoose}/>:<div className="empty"><img src="/assets/app/sigil.svg" alt=""/><p>{t(model.selectedApps.length?'graph.none':'graph.empty')}</p></div>}
    <div className="ghost-list">{model.conclusions.map(fact=><button key={fact.id} className={`ghost-chip ${model.selected?.kind===fact.kind?'active':''}`} aria-pressed={model.selected?.kind===fact.kind} onClick={()=>onChoose(fact.kind)}>{t(`kind.${fact.kind}`)}</button>)}</div>
    <p className="fine">{t('graph.note')}</p>
   </div>
  </section>
  <Inspector locale={locale} model={model}/>
 </div>;
}
