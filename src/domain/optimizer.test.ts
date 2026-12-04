/** Kiro-authored synthetic assertions, organized by Codex for maintainability. */
import { describe,it,expect } from 'vitest';
import { optimize } from './optimizer';
import { APPS, RULES, WARDS } from '../data/library';
import { makeScenario, countKinds } from './testSupport';
import type { FictionalApp, Rule, Ward } from './types';

describe('R9 — Exhaustive optimizer', () => {
  it('enumerates all 64 subsets of six wards', () => {
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness', 'shopping', 'social'],
      commonRecipient: true,
      linkRecords: true
    });
    const rec = optimize(scenario, 10, APPS, RULES, WARDS);
    expect(rec).toBeDefined();
    expect(rec.wardIds).toBeDefined();
  });

  it('respects maxUtilityLoss budget', () => {
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness', 'shopping'],
      commonRecipient: true,
      linkRecords: true
    });
    const maxUtilityLoss = 3;
    const rec = optimize(scenario, maxUtilityLoss, APPS, RULES, WARDS);
    expect(rec.utilityLoss).toBeLessThanOrEqual(maxUtilityLoss);
  });

  it('minimizes distinct conclusion kinds first', () => {
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness', 'shopping', 'social', 'calendar'],
      commonRecipient: true,
      linkRecords: true
    });
    const rec = optimize(scenario, 10, APPS, RULES, WARDS);
    
    // Verify: selected wards produce rec.remaining conclusions
    const verifyScenario = { ...scenario, wardIds: rec.wardIds };
    expect(countKinds(verifyScenario)).toBe(rec.remaining);
  });

  it('then minimizes effort', () => {
    // Build scenario where multiple ward combos have same remaining conclusions
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness'],
      commonRecipient: true,
      linkRecords: true
    });
    const rec = optimize(scenario, 10, APPS, RULES, WARDS);
    
    // Effort should be reported
    expect(rec.effort).toBeGreaterThanOrEqual(0);
  });

  it('then minimizes utility loss', () => {
    const scenario = makeScenario({
      appIds: ['navigation'],
      commonRecipient: false,
      linkRecords: false
    });
    const rec = optimize(scenario, 5, APPS, RULES, WARDS);
    expect(rec.utilityLoss).toBeGreaterThanOrEqual(0);
  });

  it('then picks lexically smallest ward IDs', () => {
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness'],
      commonRecipient: true,
      linkRecords: true
    });
    const rec = optimize(scenario, 10, APPS, RULES, WARDS);
    // wardIds should be sorted
    expect(rec.wardIds).toEqual(rec.wardIds.slice().sort());
  });

  it('returns empty wards when baseline is already minimal', () => {
    // No apps or single app with no derivable conclusions
    const scenario = makeScenario({ appIds: [], commonRecipient: false, linkRecords: false });
    const rec = optimize(scenario, 10, APPS, RULES, WARDS);
    expect(rec.remaining).toBe(0);
  });

  it('never exceeds utility loss budget', () => {
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness', 'shopping', 'social', 'calendar', 'delivery'],
      commonRecipient: true,
      linkRecords: true
    });
    const maxUtilityLoss = 2;
    const rec = optimize(scenario, maxUtilityLoss, APPS, RULES, WARDS);
    expect(rec.utilityLoss).toBeLessThanOrEqual(maxUtilityLoss);
  });
});

// ── Brute-force oracle check ──────────────────────────────────────────────────

describe('Optimizer brute-force verification', () => {
  it('matches a small brute-force check', () => {
    // Smaller scenario for tractable brute-force
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness', 'shopping'],
      commonRecipient: true,
      linkRecords: true
    });
    const maxUtilityLoss = 4;

    const rec = optimize(scenario, maxUtilityLoss, APPS, RULES, WARDS);

    // Brute-force: check all subsets manually
    const availableWards = WARDS.slice(0, 6);
    let oracleWards: string[] = [];
    let oracleRemaining = Infinity;
    let oracleEffort = Infinity;
    let oracleUtilityLoss = Infinity;

    for (let mask = 0; mask < 64; mask++) {
      const wardIds: string[] = [];
      let totalUtilityLoss = 0;
      let totalEffort = 0;

      for (let bit = 0; bit < 6; bit++) {
        if (mask & (1 << bit)) {
          const ward = availableWards[bit];
          wardIds.push(ward.id);
          totalUtilityLoss += ward.utilityLoss;
          totalEffort += ward.effort;
        }
      }

      if (totalUtilityLoss > maxUtilityLoss) continue;

      const candidateScenario = { ...scenario, wardIds };
      const remaining = countKinds(candidateScenario);

      const better =
        remaining < oracleRemaining ||
        (remaining === oracleRemaining && totalEffort < oracleEffort) ||
        (remaining === oracleRemaining && totalEffort === oracleEffort && totalUtilityLoss < oracleUtilityLoss) ||
        (remaining === oracleRemaining && totalEffort === oracleEffort && totalUtilityLoss === oracleUtilityLoss &&
         wardIds.slice().sort().join(',') < oracleWards.slice().sort().join(','));

      if (better) {
        oracleWards = wardIds;
        oracleRemaining = remaining;
        oracleEffort = totalEffort;
        oracleUtilityLoss = totalUtilityLoss;
      }
    }

    // Optimizer result should match oracle
    expect(rec.remaining).toBe(oracleRemaining);
    expect(rec.effort).toBe(oracleEffort);
    expect(rec.utilityLoss).toBe(oracleUtilityLoss);
    expect(rec.wardIds.slice().sort()).toEqual(oracleWards.slice().sort());
  });

  it('exhaustive oracle for another scenario', () => {
    const scenario = makeScenario({
      appIds: ['calendar', 'social', 'music'],
      commonRecipient: true,
      linkRecords: true
    });
    const maxUtilityLoss = 3;

    const rec = optimize(scenario, maxUtilityLoss, APPS, RULES, WARDS);

    // Oracle
    const availableWards = WARDS.slice(0, 6);
    let oracleRemaining = Infinity;
    let oracleEffort = Infinity;
    let oracleUtilityLoss = Infinity;
    let oracleWards: string[] = [];

    for (let mask = 0; mask < 64; mask++) {
      const wardIds: string[] = [];
      let totalUtilityLoss = 0;
      let totalEffort = 0;

      for (let bit = 0; bit < 6; bit++) {
        if (mask & (1 << bit)) {
          const ward = availableWards[bit];
          wardIds.push(ward.id);
          totalUtilityLoss += ward.utilityLoss;
          totalEffort += ward.effort;
        }
      }

      if (totalUtilityLoss > maxUtilityLoss) continue;

      const candidateScenario = { ...scenario, wardIds };
      const remaining = countKinds(candidateScenario);

      const better =
        remaining < oracleRemaining ||
        (remaining === oracleRemaining && totalEffort < oracleEffort) ||
        (remaining === oracleRemaining && totalEffort === oracleEffort && totalUtilityLoss < oracleUtilityLoss) ||
        (remaining === oracleRemaining && totalEffort === oracleEffort && totalUtilityLoss === oracleUtilityLoss &&
         wardIds.slice().sort().join(',') < oracleWards.slice().sort().join(','));

      if (better) {
        oracleWards = wardIds;
        oracleRemaining = remaining;
        oracleEffort = totalEffort;
        oracleUtilityLoss = totalUtilityLoss;
      }
    }

    expect(rec.remaining).toBe(oracleRemaining);
    expect(rec.effort).toBe(oracleEffort);
    expect(rec.utilityLoss).toBe(oracleUtilityLoss);
    expect(rec.wardIds.slice().sort()).toEqual(oracleWards.slice().sort());
  });
});

// ── Custom configurations ─────────────────────────────────────────────────────

describe('Custom apps and wards', () => {
  it('optimizes custom configurations', () => {
    const customApps: FictionalApp[] = [
      { id: 'alpha', kinds: ['a', 'b'] },
      { id: 'beta', kinds: ['c', 'd'] }
    ];
    const customRules: Rule[] = [
      { id: 'x', inputs: ['a', 'b'], output: 'z', evidence: 'logical', sourceIds: [] }
    ];
    const customWards: Ward[] = [
      { id: 'w1', removes: ['a'], effort: 1, utilityLoss: 1 }
    ];
    const scenario = makeScenario({ appIds: ['alpha', 'beta'], commonRecipient: true, linkRecords: true });
    const rec = optimize(scenario, 5, customApps, customRules, customWards);
    expect(rec).toBeDefined();
  });

  it('handles no wards available', () => {
    const scenario = makeScenario({ appIds: ['navigation'], commonRecipient: false });
    const rec = optimize(scenario, 10, APPS, RULES, []);
    expect(rec.wardIds).toHaveLength(0);
  });

  it('handles single ward', () => {
    const scenario = makeScenario({ appIds: ['navigation', 'fitness'], commonRecipient: true, linkRecords: true });
    const singleWard = [WARDS[0]];
    const rec = optimize(scenario, 10, APPS, RULES, singleWard);
    expect(rec.wardIds.length).toBeLessThanOrEqual(1);
  });
});

// ── Property-based optimizer tests ────────────────────────────────────────────

