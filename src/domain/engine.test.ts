/** Kiro-authored synthetic assertions, organized by Codex for maintainability. */
import { describe,it,expect } from 'vitest';
import { simulate } from './engine';
import { APPS, RULES, WARDS } from '../data/library';
import { makeScenario } from './testSupport';
import type { FictionalApp, Rule } from './types';

describe('R1 — Seed observations', () => {
  it('seeds all kinds for selected apps', () => {
    const result = simulate(makeScenario({ appIds: ['navigation'] }), APPS, RULES, WARDS);
    const observed = result.facts.filter(f => f.observed).map(f => f.kind);
    expect(observed).toContain('location');
    expect(observed).toContain('timestamp');
    expect(observed).toContain('device');
  });

  it('ignores unknown app IDs safely', () => {
    const result = simulate(makeScenario({ appIds: ['unknown_app', 'navigation'] }), APPS, RULES, WARDS);
    expect(result.facts.every(f => f.appIds.every(id => id !== 'unknown_app'))).toBe(true);
  });

  it('produces empty simulation with no apps', () => {
    const result = simulate(makeScenario({ appIds: [] }), APPS, RULES, WARDS);
    expect(result.facts).toHaveLength(0);
    expect(result.conclusions).toHaveLength(0);
    expect(result.activeRuleIds).toHaveLength(0);
  });

  it('scopes each app to its own holder', () => {
    const result = simulate(makeScenario({ appIds: ['navigation', 'fitness'] }), APPS, RULES, WARDS);
    const holders = new Set(result.facts.map(f => f.holder));
    expect(holders).toContain('navigation');
    expect(holders).toContain('fitness');
  });
});

// ── R2: Derive conclusions ────────────────────────────────────────────────────

describe('R2 — Derive conclusions within holder scope', () => {
  it('derives routine from navigation (location + timestamp)', () => {
    const result = simulate(makeScenario({ appIds: ['navigation'] }), APPS, RULES, WARDS);
    const routineFact = result.conclusions.find(c => c.kind === 'routine');
    expect(routineFact).toBeDefined();
    expect(routineFact!.holder).toBe('navigation');
  });

  it('derives identity_link from shopping (email + device)', () => {
    const result = simulate(makeScenario({ appIds: ['shopping'] }), APPS, RULES, WARDS);
    expect(result.conclusions.some(c => c.kind === 'identity_link')).toBe(true);
  });

  it('derives fitness_pattern from fitness app (activity + heart_rate)', () => {
    const result = simulate(makeScenario({ appIds: ['fitness'] }), APPS, RULES, WARDS);
    expect(result.conclusions.some(c => c.kind === 'fitness_pattern')).toBe(true);
  });

  it('records rule IDs in support', () => {
    const result = simulate(makeScenario({ appIds: ['navigation'] }), APPS, RULES, WARDS);
    const routineFact = result.conclusions.find(c => c.kind === 'routine');
    expect(routineFact!.supports[0].ruleId).toBe('r01');
    expect(routineFact!.supports[0].premiseIds.length).toBe(2);
  });

  it('chains conclusions: availability from calendar (events + timestamp)', () => {
    const result = simulate(makeScenario({ appIds: ['calendar'] }), APPS, RULES, WARDS);
    expect(result.conclusions.some(c => c.kind === 'availability')).toBe(true);
  });
});

// ── R3: Fixed-point and deduplication ─────────────────────────────────────────

describe('R3 — Fixed-point, cycle termination, deduplication', () => {
  it('terminates when no new facts emerge', () => {
    // social: contacts, interests, email, device → identity_link, (no further chains in scope)
    const result = simulate(makeScenario({ appIds: ['social'] }), APPS, RULES, WARDS);
    expect(result.facts.length).toBeGreaterThan(0);
  });

  it('handles cyclic rules without hanging', () => {
    // Synthetic cycle: A→B, B→A
    const cyclicRules: Rule[] = [
      { id: 'ca', inputs: ['alpha'], output: 'beta', evidence: 'logical', sourceIds: [] },
      { id: 'cb', inputs: ['beta'], output: 'alpha', evidence: 'logical', sourceIds: [] }
    ];
    const cyclicApp: FictionalApp[] = [{ id: 'cyclic', kinds: ['alpha'] }];
    const result = simulate(makeScenario({ appIds: ['cyclic'] }), cyclicApp, cyclicRules, []);
    // Should terminate with beta derived, no infinite loop
    expect(result.conclusions.some(c => c.kind === 'beta')).toBe(true);
  });

  it('deduplicates facts with same holder/subject/kind', () => {
    const result = simulate(makeScenario({ appIds: ['navigation'] }), APPS, RULES, WARDS);
    const ids = result.facts.map(f => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('retains distinct support paths for the same output kind', () => {
    // Build rules where the same output can be reached two ways
    const dualRules: Rule[] = [
      { id: 'd1', inputs: ['a', 'b'], output: 'z', evidence: 'logical', sourceIds: [] },
      { id: 'd2', inputs: ['c', 'd'], output: 'z', evidence: 'logical', sourceIds: [] }
    ];
    const dualApp: FictionalApp[] = [{ id: 'dual', kinds: ['a', 'b', 'c', 'd'] }];
    const result = simulate(makeScenario({ appIds: ['dual'] }), dualApp, dualRules, []);
    const zFact = result.conclusions.find(c => c.kind === 'z');
    expect(zFact).toBeDefined();
    expect(zFact!.supports.length).toBe(2);
  });
});

// ── R4: Isolated holders without commonRecipient ──────────────────────────────

describe('R4 — Isolated holders (commonRecipient = false)', () => {
  it('does not create a broker scope', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation', 'delivery'], commonRecipient: false, linkRecords: false }),
      APPS, RULES, WARDS
    );
    expect(result.facts.every(f => f.holder !== 'broker')).toBe(true);
  });

  it('individual apps still derive their own conclusions', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation', 'fitness'], commonRecipient: false }),
      APPS, RULES, WARDS
    );
    expect(result.conclusions.some(c => c.holder === 'navigation' && c.kind === 'routine')).toBe(true);
    expect(result.conclusions.some(c => c.holder === 'fitness' && c.kind === 'fitness_pattern')).toBe(true);
  });

  it('cross-app join of location+email does not appear without broker', () => {
    // navigation has location; delivery has email; no same-app rule fires for routine+home
    const result = simulate(
      makeScenario({ appIds: ['navigation', 'delivery'], commonRecipient: false }),
      APPS, RULES, WARDS
    );
    expect(result.facts.every(f => f.holder !== 'broker')).toBe(true);
  });
});

// ── R5: Broker scope when both gates open ─────────────────────────────────────

describe('R5 — Broker scope (commonRecipient + linkRecords)', () => {
  it('creates a broker scope with kinds from multiple apps', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation', 'delivery'], commonRecipient: true, linkRecords: true }),
      APPS, RULES, WARDS
    );
    expect(result.facts.some(f => f.holder === 'broker')).toBe(true);
  });

  it('broker scope can derive routine (location + timestamp across apps)', () => {
    // navigation: location, timestamp, device; delivery: address, purchases, email
    // navigation alone can derive routine; broker should too
    const result = simulate(
      makeScenario({ appIds: ['navigation', 'delivery'], commonRecipient: true, linkRecords: true }),
      APPS, RULES, WARDS
    );
    const brokerConclusions = result.conclusions.filter(c => c.holder === 'broker');
    expect(brokerConclusions.some(c => c.kind === 'routine')).toBe(true);
  });

  it('broker conclusions carry contributing app IDs', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation', 'delivery'], commonRecipient: true, linkRecords: true }),
      APPS, RULES, WARDS
    );
    const brokerFacts = result.facts.filter(f => f.holder === 'broker');
    // Some broker facts should have multiple appIds
    expect(brokerFacts.some(f => f.appIds.length >= 2)).toBe(true);
  });

  it('individual holder scopes still exist alongside broker', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation', 'delivery'], commonRecipient: true, linkRecords: true }),
      APPS, RULES, WARDS
    );
    const holders = new Set(result.facts.map(f => f.holder));
    expect(holders).toContain('navigation');
    expect(holders).toContain('delivery');
    expect(holders).toContain('broker');
  });
});

// ── R6: Link gate prevents cross-app joins even with common recipient ─────────

describe('R6 — Link gate (commonRecipient = true, linkRecords = false)', () => {
  it('no broker scope when linkRecords is false', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation', 'delivery'], commonRecipient: true, linkRecords: false }),
      APPS, RULES, WARDS
    );
    expect(result.facts.every(f => f.holder !== 'broker')).toBe(true);
  });

  it('individual conclusions still fire', () => {
    const result = simulate(
      makeScenario({ appIds: ['navigation'], commonRecipient: true, linkRecords: false }),
      APPS, RULES, WARDS
    );
    expect(result.conclusions.some(c => c.kind === 'routine')).toBe(true);
  });
});

// ── R7: Ward retraction ───────────────────────────────────────────────────────

