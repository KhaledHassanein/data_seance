/** Coordinates local state and renders the experiment; all reasoning lives in domain. */
import { useMemo, useState, useEffect } from 'react';
import { APPS, DEFAULT_SCENARIO } from '../data/library';
import { playChime } from '../data/sound';
import { present } from '../domain/presentation';
import type { Scenario } from '../domain/types';
import { translate, type Locale } from '../i18n';
import { Explorer } from './Explorer';
import { Defence } from './Defence';
import { Learn } from './Learn';
type Tab='lab'|'defence'|'grimoire'|'academy';

/** Owns ephemeral experiment state; no storage or network access is performed. */
export function App() {
 const [locale,setLocale]=useState<Locale>('en');
 const [scenario,setScenario]=useState<Scenario>(DEFAULT_SCENARIO);
 const [selected,setSelected]=useState('identified_home');
 const [tab,setTab]=useState<Tab>('lab');
 const [sound,setSound]=useState(false);
 const [audioError,setAudioError]=useState(false);
 const model=useMemo(()=>present(scenario,selected),[scenario,selected]);
 const t=(key:string,values?:Record<string,string|number>)=>translate(locale,key,values);
 useEffect(()=>{document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr';document.title=translate(locale,'brand.name');},[locale]);
 const toggleApp=(id:string)=>setScenario(s=>({...s,appIds:s.appIds.includes(id)?s.appIds.filter(x=>x!==id):[...s.appIds,id]}));
 const choose=(kind:string)=>{setSelected(kind);if(sound)void playChime().catch(()=>{setAudioError(true);setSound(false);});};
 const toggleSound=()=>{if(sound){setSound(false);return;}void playChime().then(()=>{setSound(true);setAudioError(false);}).catch(()=>setAudioError(true));};
 return <>
  <a className="skip" href="#experiment">{t('ui.skip')}</a>
  <header className="topbar"><a className="brand" href="#"><img src="/assets/app/sigil.svg" alt=""/><span>{t('brand.name')}</span></a>
   <div className="top-tools"><button className="subtle" onClick={toggleSound} aria-pressed={sound}>{t(sound?'ui.soundOn':'ui.soundOff')}</button>
    <label className="language"><span className="sr-only">{t('ui.language')}</span><select value={locale} onChange={e=>setLocale(e.target.value as Locale)}><option value="en">English</option><option value="ar">العربية</option></select></label></div>
  </header>
  {audioError&&<p role="alert" className="draft">{t('ui.soundError')}</p>}
  {locale==='ar'&&<p className="draft">{t('ui.draft')}</p>}
  <section className="hero" aria-labelledby="hero-title"><div className="hero-copy"><p className="eyebrow">{t('hero.eyebrow')}</p>
   <h1 id="hero-title">{t('hero.title')}</h1><p>{t('hero.description')}</p><a className="primary" href="#experiment">{t('hero.cta')}</a>
  </div><span className="hero-caption">{t('hero.caption')}</span></section>
  <div className="trust"><span>{t('ui.synthetic')}</span><span>{t('ui.local')}</span><span>{t('ui.noUpload')}</span></div>
  <nav className="tabs" aria-label={t('brand.name')}>{(['lab','defence','grimoire','academy'] as Tab[]).map(id=><button key={id} aria-current={tab===id?'page':undefined} onClick={()=>setTab(id)}>{t(`nav.${id}`)}</button>)}</nav>
  <main id="experiment" tabIndex={-1}>
   {tab==='lab'&&<Explorer locale={locale} scenario={scenario} model={model} onToggleApp={toggleApp} onChoose={choose} onScenario={setScenario} onAll={()=>setScenario(s=>({...s,appIds:APPS.map(a=>a.id)}))} onClear={()=>setScenario(s=>({...s,appIds:[]}))}/>}
   {tab==='defence'&&<Defence locale={locale} scenario={scenario} model={model} onScenario={setScenario}/>}
   {(tab==='grimoire'||tab==='academy')&&<Learn locale={locale} section={tab}/>}
  </main>
  <footer><p>{t('footer.text')}</p><span>{t('footer.credit')}</span><button className="subtle" onClick={()=>setScenario({...DEFAULT_SCENARIO,appIds:[...DEFAULT_SCENARIO.appIds],wardIds:[]})}>{t('apps.reset')}</button></footer>
 </>;
}
