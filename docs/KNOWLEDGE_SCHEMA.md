# 03 · Knowledge schema
Living · 2026-12-04

`FictionalApp`: stable id and declared input kinds. Names and descriptions live in catalogues. No real organizations are represented.
`Rule`: stable id, AND inputs, output kind, evidence class, source IDs. Explanation, alternative, limit and practical action are keyed by output kind in ruleCopy.ts. Inspector adds explicit access/accuracy/subject assumptions and recipient scope.
`Fact`: tuple ID, kind, holder, synthetic subject, observed/derived flag, contributing app IDs and direct supports. Each support contains rule ID and premise IDs. Graph traversal protects against cycles.
`Scenario`: selected app IDs, commonRecipient, linkRecords and selected ward IDs. No actual person identifier is accepted.
`Ward`: stable id, removed observation kinds, toy effort and utility loss. Isolation has special documented recipient-separation semantics.
`Recommendation`: selected wards, remaining distinct conclusion kinds and toy objective totals. It is conditional on selected apps and assumptions.

Evidence enums: empirical = a published mechanism motivates the toy rule, not validation; framework = recognized threat concept; logical = output view follows within declared synthetic semantics; illustrative = unvalidated educational hypothesis. Derived facts are model conclusions, not factual observations about people. No numeric confidence is stored.

The library is versioned with the repository at v2.2. Adding a rule needs source review, complete keyed explanation, limitations, action and a synthetic correctness example. A framework citation cannot establish predictive accuracy. Changes to schema require coordinated Kiro and UI review.
