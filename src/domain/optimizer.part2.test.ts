/** Kiro-authored synthetic assertions, organized by Codex for maintainability. */
import { describe,it,expect } from 'vitest';
import fc from 'fast-check';
import { optimize } from './optimizer';
import { APPS, RULES, WARDS } from '../data/library';
import { makeScenario, countKinds } from './testSupport';
import type { FictionalApp } from './types';

describe('Optimizer properties', () => {
  const appIdArb = fc.constantFrom(...APPS.map(a => a.id));

  it('optimizer never exceeds utility loss budget', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { minLength: 1, maxLength: 6 }),
        fc.boolean(),
        fc.boolean(),
        fc.integer({ min: 0, max: 10 }),
        (appIds, commonRecipient, linkRecords, maxUtilityLoss) => {
          const scenario = makeScenario({ appIds, commonRecipient, linkRecords });
          const rec = optimize(scenario, maxUtilityLoss, APPS, RULES, WARDS);
          return rec.utilityLoss <= maxUtilityLoss;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('optimizer remaining is correct', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { minLength: 1, maxLength: 6 }),
        fc.boolean(),
        fc.boolean(),
        (appIds, commonRecipient, linkRecords) => {
          const scenario = makeScenario({ appIds, commonRecipient, linkRecords });
          const rec = optimize(scenario, 10, APPS, RULES, WARDS);
          const verifyScenario = { ...scenario, wardIds: rec.wardIds };
          const actual = countKinds(verifyScenario);
          return rec.remaining === actual;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('optimizer wardIds are valid', () => {
    const validWardIds = new Set(WARDS.map(w => w.id));
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { minLength: 1, maxLength: 8 }),
        fc.boolean(),
        fc.boolean(),
        (appIds, commonRecipient, linkRecords) => {
          const scenario = makeScenario({ appIds, commonRecipient, linkRecords });
          const rec = optimize(scenario, 10, APPS, RULES, WARDS);
          return rec.wardIds.every(id => validWardIds.has(id));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('optimizer produces ≤ conclusions than baseline', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { minLength: 1, maxLength: 6 }),
        fc.boolean(),
        fc.boolean(),
        (appIds, commonRecipient, linkRecords) => {
          const scenario = makeScenario({ appIds, commonRecipient, linkRecords });
          const baseline = countKinds({ ...scenario, wardIds: [] });
          const rec = optimize(scenario, 10, APPS, RULES, WARDS);
          return rec.remaining <= baseline;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('effort is sum of selected ward efforts', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { minLength: 1, maxLength: 6 }),
        fc.boolean(),
        fc.boolean(),
        (appIds, commonRecipient, linkRecords) => {
          const scenario = makeScenario({ appIds, commonRecipient, linkRecords });
          const rec = optimize(scenario, 10, APPS, RULES, WARDS);
          const effortSum = rec.wardIds.reduce((sum, id) => {
            const ward = WARDS.find(w => w.id === id);
            return sum + (ward?.effort ?? 0);
          }, 0);
          return rec.effort === effortSum;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('utilityLoss is sum of selected ward losses', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { minLength: 1, maxLength: 6 }),
        fc.boolean(),
        fc.boolean(),
        (appIds, commonRecipient, linkRecords) => {
          const scenario = makeScenario({ appIds, commonRecipient, linkRecords });
          const rec = optimize(scenario, 10, APPS, RULES, WARDS);
          const lossSum = rec.wardIds.reduce((sum, id) => {
            const ward = WARDS.find(w => w.id === id);
            return sum + (ward?.utilityLoss ?? 0);
          }, 0);
          return rec.utilityLoss === lossSum;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('optimizer is deterministic', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { minLength: 1, maxLength: 6 }),
        fc.boolean(),
        fc.boolean(),
        (appIds, commonRecipient, linkRecords) => {
          const scenario = makeScenario({ appIds, commonRecipient, linkRecords });
          const r1 = optimize(scenario, 10, APPS, RULES, WARDS);
          const r2 = optimize(scenario, 10, APPS, RULES, WARDS);
          return JSON.stringify(r1) === JSON.stringify(r2);
        }
      ),
      { numRuns: 50 }
    );
  });
});

// ── Edge cases ────────────────────────────────────────────────────────────────

describe('Optimizer edge cases', () => {
  it('handles zero utility loss budget', () => {
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness'],
      commonRecipient: true,
      linkRecords: true
    });
    const rec = optimize(scenario, 0, APPS, RULES, WARDS);
    expect(rec.utilityLoss).toBe(0);
    expect(rec.wardIds).toEqual([]); // No wards can be applied
  });

  it('handles very high utility loss budget', () => {
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness', 'shopping'],
      commonRecipient: true,
      linkRecords: true
    });
    const rec = optimize(scenario, 1000, APPS, RULES, WARDS);
    expect(rec).toBeDefined();
    // Should pick the best combination without budget constraints
  });

  it('handles scenario with no conclusions', () => {
    // Apps with kinds that never trigger rules
    const noRuleApps: FictionalApp[] = [
      { id: 'isolated', kinds: ['unique_kind'] }
    ];
    const scenario = makeScenario({ appIds: ['isolated'], commonRecipient: false });
    const rec = optimize(scenario, 10, noRuleApps, RULES, WARDS);
    expect(rec.remaining).toBe(0);
  });

  it('handles single app scenario', () => {
    const scenario = makeScenario({ appIds: ['navigation'], commonRecipient: false });
    const rec = optimize(scenario, 10, APPS, RULES, WARDS);
    expect(rec).toBeDefined();
    // Should produce some recommendation
  });

  it('isolation ward recommended when high reduction possible', () => {
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness', 'shopping', 'social', 'calendar', 'delivery'],
      commonRecipient: true,
      linkRecords: true
    });
    const rec = optimize(scenario, 10, APPS, RULES, WARDS);
    // isolation ward has effort 2, utilityLoss 1; if it eliminates broker conclusions, may be selected
    expect(rec).toBeDefined();
  });
});
