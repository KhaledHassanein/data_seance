/** Catalogue checks verify source coverage, fallback and all six Arabic plural forms. */
import {it,expect} from 'vitest';
import {translate} from './index';
import {APPS,RULES,WARDS} from '../data/library';
it('all curated app, data, rule and safeguard copy resolves in both locales',()=>{
 for(const locale of ['en','ar'] as const){
  for(const app of APPS){expect(translate(locale,`apps.${app.id}`)).toBeTruthy();for(const kind of app.kinds)expect(translate(locale,`kind.${kind}`)).toBeTruthy();}
  for(const rule of RULES){expect(translate(locale,`kind.${rule.output}`)).toBeTruthy();for(const part of ['explain','alternative','limit','action'])expect(translate(locale,`rule.${rule.output}.${part}`)).toBeTruthy();}
  for(const ward of WARDS){expect(translate(locale,`ward.${ward.id}`)).toBeTruthy();expect(translate(locale,`ward.${ward.id}.help`)).toBeTruthy();}
 }
});
it('formats Arabic zero, one, two, few, many and other without unresolved ICU syntax',()=>{
 for(const count of [0,1,2,3,11,102])expect(translate('ar','graph.count',{count})).not.toContain('{');
 expect(new Set([0,1,2,3,11,102].map(count=>translate('ar','graph.count',{count}))).size).toBe(6);
});
