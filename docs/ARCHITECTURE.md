# 02 · Architecture
Living · 2026-12-04

React renders local state. `src/domain/engine.ts` computes a deterministic fixed point, independently of React and browser APIs. `types.ts` defines contracts; `data/library.ts` is the curated synthetic library. `presentation.ts` builds display metrics, deduplicates conclusion types across recipients and lays out ancestry. `optimizer.ts` searches six binary wards. `quiz.ts` defines toy learning answers. `i18n/` owns keyed messages and ICU formatting.

The engine creates app-specific recipient scopes. A hypothetical broker scope exists only if common recipient AND record linkage are enabled and isolation is inactive. AppIds list all contributing input providers; they are not necessarily a minimal sufficient source combination. Support edges identify direct premises and rules in the same holder/subject scope. Multiple providers of one declared type share one observation node, so provider alternatives are not individually enumerated. This limitation must remain visible in future analytical claims.

Fact identity is a serialized (holder, subject, kind) tuple. A finite set of facts, support signatures and provider memberships makes chaining terminate, including cycles. Observations are rebuilt for each safeguard state; no stale conclusions are retained. There is no network data layer or persistence. Sound uses one user-triggered browser audio context. External references open only when the user follows a link.

Default local development: Vite 5173. Portable static build: `dist/`, served by the included dependency-free Node loopback server on 4173. No external fonts or CDN. A CSP prohibits plugins and forms and permits local development connections. Production delivery needs hosting headers and deployment review, DS-008.

Dependency reasons: React/ReactDOM render components; intl-messageformat provides ICU plurals; TypeScript provides strict contracts; Vite builds a static app; Vitest executes tests; fast-check generates synthetic inputs; ESLint/typescript-eslint/globals enforce source checks; @types packages supply compile-time definitions. Exact versions and transitive resolution are pinned in package.json and package-lock.json. TypeScript 6.0.3 is the latest compatible 6.x version observed; 7.0.2 conflicted with the lint parser's declared <6.1 peer range. No force install was used.

Official references checked 2026-12-04: [React](https://react.dev/learn), [Vite](https://vite.dev/guide/), [Kiro specs](https://kiro.dev/docs/specs/), [Kiro steering](https://kiro.dev/docs/steering/).
