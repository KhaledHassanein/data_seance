/** Kiro-authored synthetic assertions, organized by Codex for maintainability. */
import { describe,it } from 'vitest';
import fc from 'fast-check';
import { simulate } from './engine';
import { APPS, RULES, WARDS } from '../data/library';
import { makeScenario } from './testSupport';

describe('Property-based tests', () => {
  const appIdArb = fc.constantFrom(...APPS.map(a => a.id));
  const wardIdArb = fc.constantFrom(...WARDS.map(w => w.id));

  it('conclusions are always a subset of facts', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { maxLength: 6 }),
        fc.boolean(),
        fc.boolean(),
        fc.uniqueArray(wardIdArb, { maxLength: WARDS.length }),
        (appIds, commonRecipient, linkRecords, wardIds) => {
          const result = simulate(
            makeScenario({ appIds, commonRecipient, linkRecords, wardIds }),
            APPS, RULES, WARDS
          );
          const factIds = new Set(result.facts.map(f => f.id));
          return result.conclusions.every(c => factIds.has(c.id));
        }
      ),
      { numRuns: 200 }
    );
  });

  it('observed facts are never in conclusions', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { maxLength: 6 }),
        fc.boolean(),
        fc.boolean(),
        (appIds, commonRecipient, linkRecords) => {
          const result = simulate(
            makeScenario({ appIds, commonRecipient, linkRecords }),
            APPS, RULES, WARDS
          );
          return result.conclusions.every(c => !c.observed);
        }
      ),
      { numRuns: 200 }
    );
  });

  it('activeRuleIds are subset of all rule IDs', () => {
    const allRuleIds = new Set(RULES.map(r => r.id));
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { maxLength: 8 }),
        fc.boolean(),
        fc.boolean(),
        (appIds, commonRecipient, linkRecords) => {
          const result = simulate(
            makeScenario({ appIds, commonRecipient, linkRecords }),
            APPS, RULES, WARDS
          );
          return result.activeRuleIds.every(id => allRuleIds.has(id));
        }
      ),
      { numRuns: 200 }
    );
  });

  it('isolation ward always produces ≤ conclusions than without it', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { maxLength: 6 }),
        (appIds) => {
          const without = simulate(
            makeScenario({ appIds, commonRecipient: true, linkRecords: true, wardIds: [] }),
            APPS, RULES, WARDS
          );
          const withIsolation = simulate(
            makeScenario({ appIds, commonRecipient: true, linkRecords: true, wardIds: ['isolation'] }),
            APPS, RULES, WARDS
          );
          return withIsolation.conclusions.length <= without.conclusions.length;
        }
      ),
      { numRuns: 200 }
    );
  });

  it('support premise IDs are always valid fact IDs', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { maxLength: 6 }),
        fc.boolean(),
        fc.boolean(),
        (appIds, commonRecipient, linkRecords) => {
          const result = simulate(
            makeScenario({ appIds, commonRecipient, linkRecords }),
            APPS, RULES, WARDS
          );
          const factIds = new Set(result.facts.map(f => f.id));
          return result.conclusions.every(c =>
            c.supports.every(s =>
              s.premiseIds.every(pid => factIds.has(pid))
            )
          );
        }
      ),
      { numRuns: 200 }
    );
  });

  it('no duplicate fact IDs', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(appIdArb, { maxLength: 8 }),
        fc.boolean(),
        fc.boolean(),
        fc.uniqueArray(wardIdArb, { maxLength: WARDS.length }),
        (appIds, commonRecipient, linkRecords, wardIds) => {
          const result = simulate(
            makeScenario({ appIds, commonRecipient, linkRecords, wardIds }),
            APPS, RULES, WARDS
          );
          const ids = result.facts.map(f => f.id);
          return new Set(ids).size === ids.length;
        }
      ),
      { numRuns: 200 }
    );
  });
});
