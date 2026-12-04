# Kiro contribution evidence
Living · 2026-12-04

Specs and steering prepared by Codex are NOT evidence of Kiro implementation.
## K1 — engine.ts and engine.test.ts (implemented)

**Files created by Kiro:** `src/domain/engine.ts`, `src/domain/engine.test.ts`

**What was implemented:**
- `simulate(scenario, apps, rules, wards): Simulation` — deterministic forward-chaining inference engine
- R1: Seeds observations per selected app scoped by holder (app.id) and synthetic subject
- R2: Derives conclusions within each holder/subject scope when all rule inputs are present
- R3: Fixed-point loop with cycle termination (max iterations), deduplication, distinct support paths
- R4: No broker scope created when `commonRecipient = false`
- R5: Broker scope `holder='broker'` created when both `commonRecipient` and `linkRecords` are true and isolation is inactive
- R6: `linkRecords = false` prevents broker scope even if `commonRecipient = true`
- R7: Ward retraction — removes kinds from observations before chaining; isolation ward blocks broker; rebuilds from scratch each call
- R8: Deterministic sorted output (facts and conclusions by holder/subject/kind; activeRuleIds sorted)
- R10: Fully configurable via supplied apps/rules/wards; unknown IDs ignored; no input mutation

**Tests (42/42 passed):**
- R1–R8/R10 requirements, one test per behaviour
- Cyclic rule termination test
- All 4096 app subsets (2^12) terminate correctly
- Ward monotonicity sample test
- 6 property-based fast-check tests (200 runs each): conclusions ⊆ facts, observed ∉ conclusions, activeRuleIds ⊆ rule IDs, isolation monotonicity, support premise validity, no duplicate IDs

**Test run result:** 42/42 passed, 0 failed — 1.98s

---

## K2 — optimizer.ts and optimizer.test.ts (implemented)

**Files created by Kiro:** `src/domain/optimizer.ts`, `src/domain/optimizer.test.ts`

**What was implemented:**
- `optimize(scenario, maxUtilityLoss, apps, rules, wards): Recommendation`
- R9: Exhaustive enumeration of all 64 (2^6) subsets of six wards
- Skips subsets where cumulative utilityLoss > maxUtilityLoss
- Priority tie-breaking: (1) fewer distinct conclusion kinds, (2) less effort, (3) less utility loss, (4) lexically smaller ward IDs
- Returns sorted wardIds, remaining count, effort, utilityLoss

**Tests (25/25 passed):**
- 8 R9 requirement tests (budget, priority ordering, determinism, empty baseline)
- 2 brute-force oracle verification tests matching optimizer output against independent exhaustive search
- 3 custom configuration tests (no wards, single ward, custom apps)
- 7 property-based fast-check tests (100 runs each): budget adherence, remaining correctness, valid wardIds, monotonicity vs baseline, effort/loss summation, determinism
- 5 edge case tests (zero budget, high budget, no conclusions, single app, isolation ward)

**Test run result:** 25/25 passed, 0 failed — 5.62s

---

## Lint + typecheck status

`npm run lint` — **0 errors, 0 warnings** (all Kiro-owned files)

`npm run typecheck` — **1 error in src/main.tsx** (Codex-owned; imports `./ui/App` which does not yet exist — not a Kiro file)

Meter before observed: Kiro Free 0/50 (reported in task prompt).
Meter after: not independently verified from meter UI; session completed within session scope.
No credits purchased.

---

Actual Kiro implementation: K1 and K2 complete.
Append observations with files, checks and timestamps. Never claim Kiro authored another assistant's work.
