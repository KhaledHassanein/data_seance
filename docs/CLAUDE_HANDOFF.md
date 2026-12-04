# Claude builder handoff
Living · 2026-12-04 · awaiting design selection

The owner explicitly wants Claude Code to be the builder inside Kiro's terminal. ChatGPT supplies vision, ideation, research, specs, graphics and comparison; Gemini supplies an optional mockup. Respect ADR-005. Do not continue a mistaken Codex-as-builder allocation.

Read CLAUDE.md, STATE, master TODO, product requirements, scientific foundation, Kiro specs and design/BRIEF.md. Inspect Git before editing. The project began empty; all current files are uncommitted. There are no existing commits to use as a restore point. Preserve the current draft and its true authorship. Do not delete or rebuild simply to make a new authorship claim.

Existing source is an unapproved Codex UI/scaffolding draft with Kiro's initial engine/optimizer/tests and later Codex engine corrections. Kiro session estimate observed 4.01 credits; status meter stale 0/50, actual billed use unverified. Latest local quality gate: 76 synthetic tests, lint, typecheck and build passed. This is not real-world validation or owner acceptance. Full app still needs Claude review; content and Arabic have limits documented.

Preparation task now: inspect read-only; identify implementation gaps and provide a short plan. Do not change application code until design/reviews/SELECTED_DESIGN.md records the owner's selection. No automatic loop waiting, no credit purchases, no deployment, commits/pushes or submission without instruction.

After selection: own implementation from the selected design, use keyed strings and clean domain separation, preserve meaningful actual Kiro work and budget, run checks and inspect browser flows. Coordinate any new Kiro-native tasks explicitly to avoid overlapping file edits. Treat design HTML as reference, not automatically production-ready code.
