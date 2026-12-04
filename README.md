# Data Séance v2.2

A Halloween privacy education laboratory with synthetic data, explainable symbolic rules and no paid runtime APIs.

## Run
Node.js 22.12+ (or 20.19+) required. For the included build, double-click `Start-Data-Seance.cmd`, then open http://127.0.0.1:4173. Keep the window open; Ctrl+C stops it. No npm install is needed for that build.

For development: `npm ci`, `npm run dev`. Full check: `npm run check` (lint, strict typecheck, synthetic tests, static build). Source is React/TypeScript and runs entirely in the browser. No actual app scan, uploads, analytics or user-data storage.

## Understand the result
Select fictional categories. Cross-app inference requires both common-recipient and record-linkage assumptions. Individual apps can produce conclusions without those gates. Inspect the trail, alternative explanations, evidence and limits. Safeguards rebuild the model. The optimizer searches six wards with toy effort/utility values. Counts are distinct conclusion types, not risk or confidence scores.

## Project map
`src/domain`: engine, optimizer and display model; `src/data`: synthetic library; `src/i18n`: keyed copy; `src/ui`: browser interface; `public/assets/app`: original scene/sigil; `public/assets/promotional`: promotional art; `.kiro`: specs/steering; `docs`: plan, evidence, decisions and state.

See `docs/KIRO_CONTRIBUTIONS.md` for genuine Kiro work and Codex review changes. `docs/SCIENTIFIC_FOUNDATION.md` records source scope. Arabic is a draft shell with English content fallback. Educational effectiveness and real-world accuracy are untested. Public deployment, license and submission remain owner decisions.
