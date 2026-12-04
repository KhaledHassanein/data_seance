# Data Séance — constitution
Living · 2026-12-04 · v2.2

An explainable privacy education simulator using fictional applications and synthetic facts.
The core is forward-chaining symbolic inference: repeatedly apply explicit rules until no new conclusions appear.
No real records, file uploads, real app probing, runtime APIs, analytics, cookies, or persistent personal profiles.
No probability, clinical, legal, certification, educational-efficacy or validated risk-score claims.
Research supports mechanisms, not synthetic rules' predictive accuracy.

## Working rules
Read STATE and the append-only master TODO. Check git status and recent log before editing.
Preserve other agents' work. Stage only named changed files. Do not commit without passing all checks.
Ask before publishing, submission, email or irreversible changes. Local implementation is assigned to Claude Code.
Core logic in src/domain, curated data in src/data, presentation in src/ui, all visible strings in src/i18n.
No UI calculations. Modules <300 lines. Headers and public function docstrings. Pinned dependencies.
Arabic UI translations are drafts until owner review. Use ICU plurals, locale formatters and logical CSS.

## Ownership
Owner correction on 2026-12-04: Claude Code is the primary builder, running in Kiro's integrated terminal.
ChatGPT/Codex handles vision, ideation, research, specifications, original graphics, design comparison and review. It must not implement or refactor application code.
Gemini in Google Antigravity may create design mockups only inside design/candidates/gemini; it must not edit application code.
Claude Code owns implementation and tests, and integrates only the owner-selected design. Kiro-native implementation is a separately scoped contribution, not something attributed to Claude running in its terminal.
Do not overlap edits. Existing Codex-built code is an unapproved draft for Claude to inspect, not an accepted implementation or a reason to change these roles.
The Kiro contribution ledger records only observed work, never prepared specs as implementation evidence.
Budget cap: 50 Kiro credits; target 44 + reserve 6. Do not buy credits or enable overages.
Actual balance and cost must be read from Kiro; targets are not measurements.

## Commands
npm install; npm run dev; npm run check.
README and docs/runbooks contain launch and owner steps. Assets: public/assets/app and public/assets/promotional.
Keep .kiro tracked. Do not invent hook usage, model names, tests or authorship.
