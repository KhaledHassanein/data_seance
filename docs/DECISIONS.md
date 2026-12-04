# 05 · Decisions
Living · 2026-12-04

## ADR-001 · Browser-only symbolic model
Context: 50 Kiro credits, no runtime API budget, privacy learning objective. Decision: deterministic rules over declared synthetic kinds, no real records. Alternative: real app scanning or machine learning. Consequence: reproducible and explainable, but no predictive validity or real-app findings.

## ADR-002 · Genuine Kiro ownership
Context: official rules require meaningful Kiro use. Initial allocation gave Kiro engine/optimizer and Codex UI. This allocation is superseded by ADR-005: Claude is the primary builder. Preserve existing Kiro contribution evidence; judging acceptance remains organizer discretion. Meter was stale, session estimate is not actual billing.

## ADR-003 · Independent integration review
Context: initial 67 tests passed with explicit libraries while `simulate` defaulted to empty arrays and UI showed zero. Review also found duplicated chaining, silent 100-pass truncation and omission of alternate active rule IDs/provider updates. Decision: Codex consolidates Kiro's engine, supplies library defaults, finite fixed-point completion and deterministic complete supports; adds separate regression tests. Alternative: passing libraries only in UI would conceal the incomplete API contract. Consequence: authorship is mixed and must be described honestly. Kiro-authored long test files are split without changing assertions.

## ADR-004 · Local first, draft Arabic and original artwork
Context: owner requested organized Halloween art and localization from day one. Decision: original generated scene, original code-native sigil, local fonts, opt-in synthesized sound, ICU source catalogue, RTL shell with marked English fallback. Alternative: remote fonts/media and pretending translation complete. Consequence: no third-party runtime media traffic; full Arabic review remains DS-010.

## ADR-005 · Restore agreed builder and compare design candidates
Context: owner clarified that ChatGPT supplies vision/ideation/specs/art and Claude builds; Kiro was installed to host that work. Decision: stop Codex application-code edits, preserve uncommitted draft honestly, make Claude primary implementation owner. Gemini in Antigravity may produce an isolated visual mockup. ChatGPT compares candidates on identical content and viewports; owner selects before Claude implements. Alternative: continue Codex implementation or let multiple assistants co-edit source. Consequence: no rebuilding or deletion merely to change attribution; each contribution retains true authorship. Running Claude in Kiro does not count as Kiro-native agent work.
