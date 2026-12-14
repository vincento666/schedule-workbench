# Verifiers

## Global gates

Every unit runs these rows; a unit's section adds only what is specific to it.
Prose verbatim: `loop/VERIFIERS-ARCHIVE.md` § 2026-12-14.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `pnpm --filter web run build:gate` |
| ACTIVE | truth layer | `openspec validate --specs` |
| ACTIVE | gate write-isolation, tracked (008.1) | `git diff --exit-code && git diff --cached --exit-code` |
| ACTIVE | gate write-isolation, no stray artifacts (008.1) | `test -z "$(git ls-files --others --exclude-standard -- web/app web/e2e tests packages src)"` |
| ACTIVE | distDir restore (008.1) | `grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts` |
| ACTIVE | 002 baseline PNGs stay byte-identical | `git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |

E2E gates run **serially** on port 3211; **3211 must be free before and after every Playwright run**; **3210 is the human's UAT dev server: OBSERVE ONLY.** The build gate MUST use `.next-gate` whenever that dev server may be live.

## 013-board-view

Contract: `specs/013-board-view/spec.md`; ledger: `specs/013-board-view/tasks.md`.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | focused spec for the unit's pins (a subset of the E2E row, not a substitute) | `pnpm --filter web exec playwright test e2e/<the unit's spec file>` |
| ACTIVE | focused a11y spec (a subset of the E2E row, not a substitute) | `pnpm --filter web exec playwright test e2e/a11y.spec.ts` |
| ACTIVE | focused localization spec (a subset of the E2E row, not a substitute) | `pnpm --filter web exec playwright test e2e/localization.spec.ts` |
| ACTIVE | web production build | `pnpm --filter web run build:gate` |
| ACTIVE | truth layer | `openspec validate --specs` |
| ACTIVE | gate write-isolation, tracked (008.1) | `git diff --exit-code && git diff --cached --exit-code` |
| ACTIVE | gate write-isolation, no stray artifacts (008.1) | `test -z "$(git ls-files --others --exclude-standard -- web/app web/e2e tests packages src)"` |
| ACTIVE | distDir restore (008.1) | `grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts` |
| ACTIVE | 002 baseline PNGs stay byte-identical | `git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |
| ACTIVE | the board's OWN baseline (DECIDED-2) | `test -d specs/013-board-view/screenshots && test -f web/playwright.board-capture.config.ts` — the board's baseline is reached by its OWN capture path; the 002 capture config must NOT be run, and the locked 002 PNGs are never re-captured |
| NOT CARRIED | tree empty (STRICT form) | `test -z "$(git status --porcelain)"` — **013 carries no tree-empty clause**: another line's untracked `docs/prd/` drafts are in this worktree, the same condition that made the human waive 010's item 9 on 2026-10-21. The always-applicable forms above are the gate. |

## product-reentry

Open Loop is read-only. Inspect product evidence, accepted 003 outcomes, deferred follow-ups, and
the current repository state. Do not run product gates or create code.

Pass signal: a bounded Product Re-entry Brief with evidence-backed candidates, an explicit
no-recommendation result, or focused questions identifying missing product evidence.

Prior completion evidence:
`specs/003-local-first-core/tasks.md`,
`specs/003-local-first-core/uat.md`.
