# Engine design
Draft · 2026-12-04

Implement `simulate(scenario, apps = APPS, rules = RULES, wards = WARDS): Simulation` in src/domain/engine.ts.
Implement `optimize(scenario, maxUtilityLoss = 3): Recommendation` in src/domain/optimizer.ts.
Use contracts in types.ts. Inputs must not be mutated. Fact ID is unique by holder, subject and kind.
Each app gets its own holder and synthetic subject. A broker scope is added only when both explicit assumptions hold and isolation is inactive.
Retain local facts alongside broker facts; appIds identify ultimate contributing apps. Support edges point to facts in the SAME scope.
Fixed-point worklist or finite pass: track unique support signatures; avoid endless cycle expansion. Do not fabricate numeric confidence.
Domain functions return structures only. UI picks a representative broker conclusion where available and offers other holder explanations.
Ward removal applies to observations before chaining. Cyclic support edges must not break provenance traversal.
Optimizer uses distinct conclusion kinds and reports synthetic effort/utility units. User can override suggested safeguards.

Tests: same-app inference; isolated holders; both gates independently; cascades; duplicate rules; cyclic rules; missing facts; alternate support preservation; immutability; wards retract consequences; unknown selections; deterministic order; all 4096 app subsets baseline/ward monotonicity; optimizer brute-force optimum; property checks over random configs.
Capture actual test output and credit meter before/after in docs/KIRO_CONTRIBUTIONS.md. No invented credit counts.
