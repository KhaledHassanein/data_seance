/** Evidence reading and experimental reflection questions encourage interpretation over fear. */
import { useState } from 'react';
import { SOURCES } from '../data/library';
import { QUESTIONS,isCorrect } from '../domain/quiz';
import { translate,type Locale } from '../i18n';
/** Renders verified source scope or a local, unvalidated three-question learning activity. */
export function Learn({locale,section}:{locale:Locale;section:'grimoire'|'academy'}) {
 const [answers,setAnswers]=useState<Record<string,string>>({});
 const t=(key:string)=>translate(locale,key);
 return <section className="learn"><div className="section-intro"><p className="eyebrow">{t(`nav.${section}`)}</p><h1>{t(`${section}.heading`)}</h1><p>{t(`${section}.intro`)}</p></div>
  {section==='grimoire'?<><p className="lead">{t('grimoire.body')}</p><div className="source-grid">{SOURCES.map(source=><article className="panel source-card" key={source.id}><span className="small-sigil" aria-hidden="true">✦</span><h2><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></h2><p>{t(`grimoire.${source.id}`)}</p></article>)}</div><article className="panel context-card"><h2>{t('grimoire.context')}</h2><p>{t('grimoire.contextBody')}</p></article><p className="fine">{t('grimoire.scope')}</p></>:<><p>{t('academy.note')}</p><div className="quiz-grid">{QUESTIONS.map(question=><article className="panel quiz-card" key={question.id}><h2>{t(`quiz.${question.id}`)}</h2><div className="quiz-options">{['a','b'].map(answer=><button key={answer} className={answers[question.id]===answer?'selected':''} aria-pressed={answers[question.id]===answer} onClick={()=>setAnswers({...answers,[question.id]:answer})}>{t(`quiz.${question.id}.${answer}`)}</button>)}</div>{answers[question.id]&&<div className="feedback" role="status"><strong>{t(isCorrect(question.id,answers[question.id])?'quiz.correct':'quiz.retry')}</strong><p>{t(`quiz.${question.id}.feedback`)}</p></div>}</article>)}</div></>}
 </section>;
}
