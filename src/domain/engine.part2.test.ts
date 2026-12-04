/** Kiro-authored synthetic assertions, organized by Codex for maintainability. */
import { describe,it,expect } from 'vitest';
import { simulate } from './engine';
import { APPS, RULES, WARDS } from '../data/library';
import { makeScenario, conclusionKinds } from './testSupport';
import type { FictionalApp, Rule } from './types';

describe('R7 — Ward retraction', () => {
  it('ward removes observation and cascades', () => {
    // location ward removes location; navigation then cannot derive routine
    const without = conclusionKinds(
      makeScenario({ appIds: ['navigation'], wardIds: [] })
    );
    const with_ = conclusionKinds(
      makeScenario({ appIds: ['navigation'], wardIds: ['location'] })
    );
    expect(without).toContain('routine');
    expect(with_).not.toContain('routine');
  });

  it('ward cascades to multi-step conclusions', () => {
    // navigation+delivery with both gates: routine → home cascade
    const withoutWard = conclusionKinds(
      makeScenario({ appIds: ['navigation', 'delivery'], commonRecipient: true, linkRecords: true, wardIds: [] })
    );
    const withWard = conclusionKinds(
      makeScenario({ appIds: ['navigation', 'delivery'], commonRecipient: true, linkRecords: true, wardIds: ['location'] })
    );
    // If home depends on routine which depends on location, home should disappear
    if (withoutWard.has('home')) {
      expect(withWard).not.toContain('home');
    }
  });

  it('isolation ward prevents broker scope', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation', 'delivery'], commonRecipient: true, linkRecords: true, wardIds: ['isolation'] }),
      APPS, RULES, WARDS
    );
    expect(result.facts.every(f => f.holder !== 'broker')).toBe(true);
  });

  it('identifier ward removes device kind', () => {
    const result = simulate(
      makeScenario({ appIds: ['shopping'], wardIds: ['identifier'] }),
      APPS, RULES, WARDS
    );
    // shopping: purchases, email, device → identity_link needs email+device
    // With device removed, identity_link should not appear
    expect(result.facts.every(f => f.kind !== 'device')).toBe(true);
  });

  it('ward does not remove kinds not in its removes list', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation'], wardIds: ['identifier'] }),
      APPS, RULES, WARDS
    );
    // identifier removes device; location and timestamp should still be present
    expect(result.facts.some(f => f.kind === 'location')).toBe(true);
    expect(result.facts.some(f => f.kind === 'timestamp')).toBe(true);
  });

  it('unknown ward IDs are ignored safely', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation'], wardIds: ['nonexistent_ward'] }),
      APPS, RULES, WARDS
    );
    // Should produce same results as no wards
    const withoutWards = simulate(makeScenario({ appIds: ['navigation'] }), APPS, RULES, WARDS);
    expect(result.conclusions.map(c => c.kind).sort()).toEqual(
      withoutWards.conclusions.map(c => c.kind).sort()
    );
  });
});

// ── R8: Determinism and sorted output ────────────────────────────────────────

describe('R8 — Deterministic, sorted output', () => {
  it('produces identical results on repeated calls', () => {
    const scenario = makeScenario({
      appIds: ['navigation', 'fitness', 'shopping', 'social'],
      commonRecipient: true,
      linkRecords: true
    });
    const r1 = simulate(scenario, APPS, RULES, WARDS);
    const r2 = simulate(scenario, APPS, RULES, WARDS);
    expect(JSON.stringify(r1)).toBe(JSON.stringify(r2));
  });

  it('facts are sorted deterministically', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation', 'fitness'], commonRecipient: true, linkRecords: true }),
      APPS, RULES, WARDS
    );
    for (let i = 1; i < result.facts.length; i++) {
      const a = result.facts[i - 1];
      const b = result.facts[i];
      const cmp = a.holder.localeCompare(b.holder) ||
                  a.subject.localeCompare(b.subject) ||
                  a.kind.localeCompare(b.kind);
      expect(cmp).toBeLessThanOrEqual(0);
    }
  });

  it('activeRuleIds are sorted', () => {
    const result = simulate(makeScenario({ appIds: ['navigation'] }), APPS, RULES, WARDS);
    const sorted = result.activeRuleIds.slice().sort();
    expect(result.activeRuleIds).toEqual(sorted);
  });
});

// ── R10: Configurable, no hard-coded stories ──────────────────────────────────

describe('R10 — Configurable engine', () => {
  it('runs with custom apps and rules', () => {
    const customApps: FictionalApp[] = [
      { id: 'widget', kinds: ['foo', 'bar'] }
    ];
    const customRules: Rule[] = [
      { id: 'x1', inputs: ['foo', 'bar'], output: 'baz', evidence: 'logical', sourceIds: [] }
    ];
    const result = simulate(makeScenario({ appIds: ['widget'] }), customApps, customRules, []);
    expect(result.conclusions.some(c => c.kind === 'baz')).toBe(true);
    expect(result.activeRuleIds).toContain('x1');
  });

  it('does not mutate input scenario', () => {
    const scenario = makeScenario({ appIds: ['navigation'], wardIds: [] });
    const original = JSON.stringify(scenario);
    simulate(scenario, APPS, RULES, WARDS);
    expect(JSON.stringify(scenario)).toBe(original);
  });

  it('does not mutate input apps array', () => {
    const apps = APPS.slice();
    const original = JSON.stringify(apps);
    simulate(makeScenario({ appIds: ['navigation'] }), apps, RULES, WARDS);
    expect(JSON.stringify(apps)).toBe(original);
  });
});

// ── All 4096 app subsets baseline / ward monotonicity ────────────────────────

describe('All 4096 app subsets', () => {
  const allAppIds = APPS.map(a => a.id);

  it('terminates for every app subset', () => {
    // 2^12 = 4096 subsets
    for (let mask = 0; mask < 4096; mask++) {
      const appIds = allAppIds.filter((_, i) => mask & (1 << i));
      const result = simulate(
        makeScenario({ appIds, commonRecipient: true, linkRecords: true }),
        APPS, RULES, WARDS
      );
      expect(result.facts).toBeDefined();
    }
  });

  it('adding a ward never increases conclusions (monotonicity)', () => {
    // Sample a subset of masks for performance
    const sampleMasks = [0b000011, 0b001111, 0b111111, 0b101010, 0b110011, 0b011100];
    const testWard = WARDS[0]; // location ward

    for (const mask of sampleMasks) {
      const appIds = allAppIds.filter((_, i) => mask & (1 << i));
      const without = simulate(
        makeScenario({ appIds, commonRecipient: true, linkRecords: true, wardIds: [] }),
        APPS, RULES, WARDS
      );
      const withWard = simulate(
        makeScenario({ appIds, commonRecipient: true, linkRecords: true, wardIds: [testWard.id] }),
        APPS, RULES, WARDS
      );
      expect(withWard.conclusions.length).toBeLessThanOrEqual(without.conclusions.length);
    }
  });
});

// ── Property-based tests ──────────────────────────────────────────────────────

