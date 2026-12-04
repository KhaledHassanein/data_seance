/** Independent integration regressions catch defects missed by injected-library unit fixtures. */
import { describe,it,expect } from 'vitest';
import { APPS,DEFAULT_SCENARIO,RULES,WARDS } from '../data/library';
import { simulate } from './engine';
import { present } from './presentation';
import { optimize } from './optimizer';
import type { Rule } from './types';
describe('application wiring with synthetic fixtures',()=>{
 it('uses the default curated library through the actual UI view model',()=>{
  const view=present(DEFAULT_SCENARIO,'identified_home');
  expect(view.after).toBe(9);
  expect(view.selected?.kind).toBe('identified_home');
  expect(view.graph.nodes.length).toBeGreaterThan(4);
  expect(view.graph.edges.every(edge=>view.graph.nodes.some(node=>node.id===edge.from))).toBe(true);
 });
 it('separates holders unless both assumptions are enabled',()=>{
  for(const partial of [{commonRecipient:false},{linkRecords:false}]) {
   const result=simulate({...DEFAULT_SCENARIO,...partial});
   expect(result.facts.some(f=>f.holder==='broker')).toBe(false);
   expect(result.conclusions.some(f=>f.kind==='identified_home')).toBe(false);
   expect(result.conclusions.some(f=>f.kind==='routine')).toBe(true);
  }
 });
 it('the optimizer recommendation reconciles with the same UI view model',()=>{
  const recommendation=optimize(DEFAULT_SCENARIO,3);
  const view=present({...DEFAULT_SCENARIO,wardIds:recommendation.wardIds},'identified_home');
  expect(view.after).toBe(recommendation.remaining);
  expect(view.after).toBeLessThan(view.before);
 });
 it('returns all active rule IDs when outputs have multiple supports',()=>{
  const base:Rule={id:'one',inputs:['location'],output:'joined',evidence:'logical',sourceIds:[]};
  const result=simulate({...DEFAULT_SCENARIO,appIds:['navigation']},APPS,[base,{...base,id:'two',inputs:['timestamp']}],[]);
  expect(result.activeRuleIds).toEqual(['one','two']);
  expect(result.conclusions[0].supports).toHaveLength(2);
 });
 it('does not truncate a reverse-ordered chain longer than 100 steps',()=>{
  const rules:Rule[]=Array.from({length:130},(_,index)=>({id:`chain${index}`,inputs:[index===0?'location':`step${index-1}`],output:`step${index}`,evidence:'logical',sourceIds:[]}));
  const result=simulate({...DEFAULT_SCENARIO,appIds:['navigation']},APPS,rules.reverse(),[]);
  expect(result.conclusions.some(fact=>fact.kind==='step129')).toBe(true);
 });
 it('is independent of input app and rule ordering',()=>{
  expect(simulate(DEFAULT_SCENARIO,[...APPS].reverse(),[...RULES].reverse(),WARDS)).toEqual(simulate(DEFAULT_SCENARIO,APPS,RULES,WARDS));
 });
 it('removes upstream location and all dependent home associations',()=>{
  const result=simulate({...DEFAULT_SCENARIO,wardIds:['location']});
  for(const kind of ['routine','home','identified_home','attendance'])expect(result.conclusions.some(f=>f.kind===kind)).toBe(false);
 });
});
