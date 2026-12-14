# Verifiers

The rows every unit runs are in `## Global gates`; a unit's section adds only what is specific to that
unit. The closed units' sections are verbatim in `loop/VERIFIERS-ARCHIVE.md`.

## Global gates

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

The two `git diff --exit-code` rows are written against the tree AFTER the unit's commit: while a
candidate is uncommitted its own changes make them exit 1. Record them by intent (no gate modified a
tracked file) and re-measure after the commit; never report them as met before it, and never count them
as a unit failure while it is pending.

The e2e gate stays self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT dev
server on 3210 and `.local-data/default-workspace` must never be touched. The e2e gates must run
**serially** in this worktree — two concurrent e2e runs share the `.next-e2e` distDir and the fixed e2e
port, so one run's rebuild replaces the chunks the other is serving and the victim fails in bulk with
`ECONNREFUSED ::1:3211`, which reads like a mass product defect. The build gate MUST use `.next-gate`
whenever that dev server may be live.

The tree-empty STRICT form (`test -z "$(git status --porcelain)"`) is NOT a global row: the human WAIVED
010's clause on 2026-10-21, and neither 012 nor 013 carries one — all three dispositions are in
`loop/VERIFIERS-ARCHIVE.md`. The push gate is separate: `loop/hooks/pretool.sh`'s prepush phase still
requires an empty `git status --porcelain`.

## 013-board-view

**ACTIVE — the human accepted the contract on 2026-12-12** (the Contract Gate settled in ONE questionnaire
round, `ask_afdbf4547030e4191695d635`). The contract is `specs/013-board-view/spec.md`; the
evidence ledger is `specs/013-board-view/tasks.md`.

013 is Direction 2's T2: a first-class 看板 view beside the matrix, the calendar and the table. Columns are
the workspace's EXISTING stages, swimlanes are its members (degrading to 任务类型 / 项目 when there are none),
and a card carries 标题 / 阶段 / 负责人 / 截止日 / 估算-实际. Unit **013.1** is the READ-ONLY board and opens no
write path; unit **013.2** is the move — a `stageId`-only write through the EXISTING item route, with a
pointer and a keyboard gesture resolving the landing against the live DOM — plus the ONE optional
`wipLimit` stage field. Neither unit executes a permission.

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

The e2e gate stays self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT dev
server on 3210 and `.local-data/default-workspace` must never be touched. The e2e gates must run
**serially** in this worktree — two concurrent e2e runs share the `.next-e2e` distDir and the fixed e2e
port, so one run's rebuild replaces the chunks the other is serving and the victim fails in bulk with
`ECONNREFUSED ::1:3211`, which reads like a mass product defect. **3211 must be free before and after every
Playwright run, and while a Builder is running the Orchestrator runs no Playwright at all.** The build gate
MUST use `.next-gate` whenever the UAT dev server may be live.



## product-reentry

Open Loop is read-only. Inspect product evidence, accepted 003 outcomes, deferred follow-ups, and
the current repository state. Do not run product gates or create code.

Pass signal: a bounded Product Re-entry Brief with evidence-backed candidates, an explicit
no-recommendation result, or focused questions identifying missing product evidence.

Prior completion evidence:
`specs/003-local-first-core/tasks.md`,
`specs/003-local-first-core/uat.md`.
