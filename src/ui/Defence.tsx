/** Safeguard controls show recomputed effects and an exact toy utility-constrained suggestion. */
import { useState } from 'react';
import { WARDS } from '../data/library';
import { optimize } from '../domain/optimizer';
import type { Recommendation, Scenario } from '../domain/types';
import { translate,number,type Locale } from '../i18n';
import type { DisplayModel } from './Explorer';
/** Dispatches safeguard changes and requests domain optimization only on explicit action. */
export function Defence({locale,scenario,model,onScenario}:{locale:Locale;scenario:Scenario;model:DisplayModel;onScenario:(s:Scenario)=>void}) {
 const [budget,setBudget]=useState(3);
 const [suggestion,setSuggestion]=useState<Recommendation>();
 const t=(key:string,values?:Record<string,string|number>)=>translate(locale,key,values);
 const toggle=(id:string)=>{setSuggestion(undefined);onScenario({...scenario,wardIds:scenario.wardIds.includes(id)?scenario.wardIds.filter(w=>w!==id):[...scenario.wardIds,id]});};
 return <section className="defence"><div className="section-intro"><p className="eyebrow">{t('nav.defence')}</p><h1>{t('defence.heading')}</h1><p>{t('defence.description')}</p></div>
  <div className="defence-layout"><div className="ward-grid">{WARDS.map(ward=><label key={ward.id} className={`panel ward-card ${scenario.wardIds.includes(ward.id)?'selected':''}`}><input type="checkbox" checked={scenario.wardIds.includes(ward.id)} onChange={()=>toggle(ward.id)}/><span><strong>{t(`ward.${ward.id}`)}</strong><p>{t(`ward.${ward.id}.help`)}</p><small>{t('defence.effort',{count:ward.effort})} · {t('defence.utility',{count:ward.utilityLoss})}</small></span></label>)}</div>
   <aside className="panel optimizer"><h2>{t('defence.suggestion')}</h2><div className="large-comparison"><div><small>{t('graph.baseline')}</small><strong>{number(locale,model.before)}</strong></div><div><small>{t('graph.after')}</small><strong>{number(locale,model.after)}</strong></div></div><p className="fine">{t('graph.metricNote')}</p><p>{t('defence.effort',{count:model.effort})}<br/>{t('defence.utility',{count:model.utilityLoss})}</p>
    <label className="budget">{t('defence.budget')}<select value={budget} onChange={e=>{setBudget(Number(e.target.value));setSuggestion(undefined);}}>{[0,1,2,3,4,5,6].map(value=><option key={value} value={value}>{number(locale,value)}</option>)}</select></label>
    <button className="primary" onClick={()=>setSuggestion(optimize({...scenario,wardIds:[]},budget))}>{t('defence.optimize')}</button>
    {suggestion&&<div className="suggestion" aria-live="polite"><p>{t('defence.remaining',{count:suggestion.remaining})}</p>{suggestion.wardIds.length?<ul>{suggestion.wardIds.map(id=><li key={id}>{t(`ward.${id}`)}</li>)}</ul>:<p>{t('defence.noWards')}</p>}<button className="secondary" onClick={()=>onScenario({...scenario,wardIds:suggestion.wardIds})}>{t('defence.apply')}</button></div>}
    <p className="fine">{t('defence.optNote')}</p><p className="fine">{t('defence.toy')}</p>
   </aside></div>
 </section>;
}
