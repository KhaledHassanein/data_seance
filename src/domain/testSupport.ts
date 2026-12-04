/** Shared synthetic test fixtures; no application computation is duplicated. */
import { simulate } from './engine';
import { APPS, RULES, WARDS } from '../data/library';
import type { Scenario } from './types';
/** Creates an isolated synthetic scenario with explicit optional overrides. */
export function makeScenario(partial: Partial<Scenario>): Scenario {
 return {appIds: [], commonRecipient: false, linkRecords: false, wardIds: [], ...partial};
}
/** Collects distinct conclusion kinds to express test assertions. */
export function conclusionKinds(scenario: Scenario, apps=APPS, rules=RULES, wards=WARDS): Set<string> {
 return new Set(simulate(scenario,apps,rules,wards).conclusions.map(fact=>fact.kind));
}
/** Counts distinct kinds for test assertions, independently of production optimizer code. */
export function countKinds(scenario: Scenario, apps=APPS, rules=RULES, wards=WARDS): number {
 return conclusionKinds(scenario,apps,rules,wards).size;
}
