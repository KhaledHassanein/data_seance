/** Kiro's forward-chaining engine, reviewed and consolidated by Codex (ADR-003).
 * Pure synthetic reasoning: finite fact/support sets replace a silent iteration cutoff.
 */
import type { FictionalApp, Rule, Ward, Scenario, Simulation, Fact, Support } from './types';
import { APPS, RULES, WARDS } from '../data/library';

/**
 * Derives scoped synthetic possibilities and all direct support paths without mutating inputs.
 * Unknown selection IDs are ignored. Supplied libraries override the curated default library.
 * Terminates because each scope/kind and rule/premise support can be added only once.
 */
export function simulate(scenario:Scenario,apps:FictionalApp[]=APPS,rules:Rule[]=RULES,wards:Ward[]=WARDS):Simulation {
 const selectedApps=apps.filter(app=>scenario.appIds.includes(app.id));
 const selectedWards=wards.filter(ward=>scenario.wardIds.includes(ward.id));
 const removedKinds=new Set(selectedWards.flatMap(ward=>ward.removes));
 const isShared=scenario.commonRecipient&&scenario.linkRecords&&!selectedWards.some(ward=>ward.id==='isolation');
 const factMap=new Map<string,Fact>();
 const activeRuleIds=new Set<string>();
 const scopes=new Map<string,{holder:string;subject:string}>();
 const key=(holder:string,subject:string,kind:string)=>JSON.stringify([holder,subject,kind]);

 function seed(holder:string,subject:string,kind:string,appId:string) {
  if(removedKinds.has(kind))return;
  const id=key(holder,subject,kind);
  const previous=factMap.get(id);
  if(previous) {previous.appIds=[...new Set([...previous.appIds,appId])].sort();return;}
  factMap.set(id,{id,holder,subject,kind,observed:true,appIds:[appId],supports:[]});
  scopes.set(JSON.stringify([holder,subject]),{holder,subject});
 }
 for(const app of selectedApps)for(const kind of app.kinds) {
  seed(app.id,`${app.id}_subject`,kind,app.id);
  if(isShared&&selectedApps.length>1)seed('broker','shared_recipient',kind,app.id);
 }

 let changed=true;
 while(changed) {
  changed=false;
  for(const rule of rules)for(const {holder,subject} of scopes.values()) {
   const premises=rule.inputs.map(kind=>factMap.get(key(holder,subject,kind)));
   if(premises.some(fact=>!fact))continue;
   const known=premises as Fact[];
   const id=key(holder,subject,rule.output);
   const support:Support={ruleId:rule.id,premiseIds:known.map(fact=>fact.id).sort()};
   const appIds=[...new Set(known.flatMap(fact=>fact.appIds))].sort();
   activeRuleIds.add(rule.id);
   const previous=factMap.get(id);
   if(previous) {
    if(!previous.supports.some(item=>JSON.stringify(item)===JSON.stringify(support))) {
     previous.supports.push(support);changed=true;
    }
    const merged=[...new Set([...previous.appIds,...appIds])].sort();
    if(JSON.stringify(merged)!==JSON.stringify(previous.appIds)) {previous.appIds=merged;changed=true;}
   } else {
    factMap.set(id,{id,kind:rule.output,holder,subject,observed:false,appIds,supports:[support]});changed=true;
   }
  }
 }
 const facts=[...factMap.values()].sort((a,b)=>a.id.localeCompare(b.id));
 for(const fact of facts)fact.supports.sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
 return {facts,conclusions:facts.filter(fact=>!fact.observed),activeRuleIds:[...activeRuleIds].sort()};
}
