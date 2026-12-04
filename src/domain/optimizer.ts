/** Exhaustive optimizer for Data Séance ward selection (R9). */
import { simulate } from './engine';
import type { FictionalApp, Rule, Ward, Scenario, Recommendation } from './types';
import { APPS, RULES, WARDS } from '../data/library';

/**
 * Enumerate all 2^N subsets of available wards (N≤6 per spec).
 * Returns the ward subset that minimises distinct conclusion kinds
 * subject to utilityLoss ≤ maxUtilityLoss, then minimises effort,
 * then minimises utilityLoss, then picks lexically smallest ward IDs.
 */
export function optimize(
  scenario: Scenario,
  maxUtilityLoss = 3,
  apps: FictionalApp[] = APPS,
  rules: Rule[] = RULES,
  wards: Ward[] = WARDS
): Recommendation {
  const availableWards = wards.slice(0, 6); // Spec: exactly six wards (R9)
  const n = availableWards.length;
  const total = 1 << n; // 2^n subsets (up to 64)
  
  // Baseline: no wards, same scenario assumptions
  const baseScenario: Scenario = { ...scenario, wardIds: [] };
  const baseline = simulate(baseScenario, apps, rules, wards);
  const baseConclusions = countDistinctKinds(baseline.conclusions);
  
  let bestWardIds: string[] = [];
  let bestRemaining = baseConclusions;
  let bestEffort = 0;
  let bestUtilityLoss = 0;
  
  for (let mask = 0; mask < total; mask++) {
    const wardIds: string[] = [];
    let totalUtilityLoss = 0;
    let totalEffort = 0;
    
    for (let bit = 0; bit < n; bit++) {
      if (mask & (1 << bit)) {
        const ward = availableWards[bit];
        wardIds.push(ward.id);
        totalUtilityLoss += ward.utilityLoss;
        totalEffort += ward.effort;
      }
    }
    
    // Skip subsets that exceed the utility loss budget
    if (totalUtilityLoss > maxUtilityLoss) continue;
    
    const candidateScenario: Scenario = { ...scenario, wardIds };
    const result = simulate(candidateScenario, apps, rules, wards);
    const remaining = countDistinctKinds(result.conclusions);
    
    if (isBetter(remaining, totalEffort, totalUtilityLoss, wardIds,
                  bestRemaining, bestEffort, bestUtilityLoss, bestWardIds)) {
      bestWardIds = wardIds;
      bestRemaining = remaining;
      bestEffort = totalEffort;
      bestUtilityLoss = totalUtilityLoss;
    }
  }
  
  return {
    wardIds: bestWardIds.slice().sort(),
    remaining: bestRemaining,
    effort: bestEffort,
    utilityLoss: bestUtilityLoss
  };
}

/** Count distinct conclusion kinds across all scopes. */
function countDistinctKinds(conclusions: { kind: string }[]): number {
  return new Set(conclusions.map(c => c.kind)).size;
}

/**
 * Compare two ward candidates.
 * Priority: fewer remaining conclusions > less effort > less utility loss > lexical ward IDs.
 */
function isBetter(
  remaining: number, effort: number, utilityLoss: number, wardIds: string[],
  bestRemaining: number, bestEffort: number, bestUtilityLoss: number, bestWardIds: string[]
): boolean {
  if (remaining !== bestRemaining) return remaining < bestRemaining;
  if (effort !== bestEffort) return effort < bestEffort;
  if (utilityLoss !== bestUtilityLoss) return utilityLoss < bestUtilityLoss;
  // Lexical comparison of sorted ward ID arrays
  const a = wardIds.slice().sort().join(',');
  const b = bestWardIds.slice().sort().join(',');
  return a < b;
}
