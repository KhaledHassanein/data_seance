/** Builds a read-only display model so components never calculate inference or exposure. */
import { APPS, RULES, WARDS } from '../data/library';
import { simulate } from './engine';
import type { Fact, Scenario, Simulation } from './types';

/** Chooses one representative per conclusion kind, favoring the hypothetical shared holder. */
export function uniqueConclusions(result:Simulation):Fact[] {
 const selected = new Map<string,Fact>();
 for(const fact of result.conclusions) {
  const previous=selected.get(fact.kind);
  if(!previous || fact.appIds.length>previous.appIds.length) selected.set(fact.kind,fact);
 }
 return [...selected.values()].sort((a,b)=>a.kind.localeCompare(b.kind));
}
/** Produces before/after counts, selected provenance and objective toy-unit totals. */
export function present(scenario:Scenario,selectedKind:string) {
 const result=simulate(scenario);
 const before=uniqueConclusions(simulate({...scenario,wardIds:[]}));
 const conclusions=uniqueConclusions(result);
 const selected=conclusions.find(f=>f.kind===selectedKind) ?? conclusions[0];
 const rule=RULES.find(r=>r.output===selected?.kind);
 const wards=WARDS.filter(w=>scenario.wardIds.includes(w.id));
 return {result,conclusions,selected,rule,before:before.length,after:conclusions.length,selectedApps:APPS.filter(a=>scenario.appIds.includes(a.id)),
  effort:wards.reduce((sum,w)=>sum+w.effort,0),utilityLoss:wards.reduce((sum,w)=>sum+w.utilityLoss,0),
  graph:trace(result,selected),selectedSources:rule?.sourceIds ?? []};
}

/** Walks all support paths with cycle protection and assigns left-to-right graph layers. */
export function trace(result:Simulation,selected?:Fact) {
 const byId=new Map(result.facts.map(f=>[f.id,f]));
 const visited=new Map<string,{fact:Fact;depth:number}>();
 const edges:{from:string;to:string}[]=[];
 function visit(fact:Fact,depth:number,ancestors:Set<string>) {
  if(ancestors.has(fact.id))return;
  const prior=visited.get(fact.id);
  if(prior && prior.depth>=depth)return;
  visited.set(fact.id,{fact,depth});
  for(const support of fact.supports) for(const id of support.premiseIds) {
   if(!edges.some(e=>e.from===id&&e.to===fact.id)) edges.push({from:id,to:fact.id});
   const premise=byId.get(id);
   if(premise)visit(premise,depth+1,new Set([...ancestors,fact.id]));
  }
 }
 if(selected)visit(selected,0,new Set());
 const maxDepth=Math.max(0,...[...visited.values()].map(v=>v.depth));
 const layers=new Map<number,typeof visited extends Map<string,infer V>?V[]:never>();
 for(const node of visited.values()) { const layer=layers.get(node.depth)??[];layer.push(node);layers.set(node.depth,layer); }
 const nodes=[...visited.values()].map(node=>{
  const peers=layers.get(node.depth)!;
  return {...node.fact,x:100+(maxDepth-node.depth)*210,y:85+peers.indexOf(node)*100};
 });
 return {nodes,edges,width:Math.max(600,200+maxDepth*210),height:Math.max(330,170+Math.max(0,...[...layers.values()].map(v=>v.length-1))*100)};
}
