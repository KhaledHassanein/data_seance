# Data Séance v2.2 · Requirements
Draft implementation contract · 2026-12-04

R1: WHEN applications are selected, THE engine SHALL seed their data kinds as synthetic facts scoped to holder and subject.
R2: WHEN a rule's inputs exist within one holder/subject scope, THE engine SHALL derive its output and retain premise IDs and rule ID.
R3: THE engine SHALL iterate to a fixed point, terminate on cyclic rules, deduplicate facts and retain distinct support paths.
R4: WHEN commonRecipient is false, THE engine SHALL never combine facts from distinct apps. Individual apps may still derive conclusions.
R5: WHEN commonRecipient is true AND linkRecords is true, THE engine SHALL additionally combine facts in an explicitly hypothetical shared-recipient scope.
R6: WHEN linkRecords is false, THE engine SHALL prevent cross-app joining even for a common recipient. Absence of a join assumption is not proof of real-world unlinkability.
R7: WHEN a ward removes a data kind, THE engine SHALL rebuild from observations; unsupported cascades SHALL disappear. Ward isolation disables the common recipient.
R8: THE output SHALL contain unique active rule IDs, sorted deterministic facts and conclusions. Counts represent distinct conclusion kinds for display, not probabilities.
R9: THE optimizer SHALL enumerate all 64 subsets of six wards, obey maximum utility loss, and minimize remaining distinct conclusion kinds, then effort, then utility loss, then lexical ward IDs.
R10: THE engine SHALL be configurable via supplied apps/rules/wards. Unknown selections SHALL be ignored safely. No hard-coded stories.
R11: THE app SHALL support 12 fictional categories, 15 rules, inspector, graph/list, assumptions, before/after comparison and citations. No real personal data ingestion.
R12: Kiro SHALL implement engine and optimizer with meaningful tests and record only actual observed contribution. Preserve the 50-credit cap.
