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
010's clause on 2026-10-21 and 012 carries none — both dispositions are in `loop/VERIFIERS-ARCHIVE.md`.
The push gate is separate: `loop/hooks/pretool.sh`'s prepush phase still requires an empty
`git status --porcelain`.

## 012-team-dimension-model

**ACTIVE — the human accepted the contract on 2026-11-20** (the Contract Gate settled in ONE questionnaire
round, `ask_5d273e486152c3adcc71ae49`). The contract is `specs/012-team-dimension-model/spec.md`; the
evidence ledger is `specs/012-team-dimension-model/tasks.md`.

012 is Direction 2's T1: the workspace gains an OPTIONAL `members[]`, the item gains an OPTIONAL
`assigneeId`, and the four default stages are seeded once and idempotently — the team is MODELLED, never
enforced. There is no login, no session, no auth middleware and no cross-device sync. The PRD that
carries this intent lives in another line's untracked `docs/prd/` directory and is READ-ONLY here.

**Unit 012.1 is CLOSED at the Goal Gate (SATISFIED 2026-12-12) and COMMITTED on `main` as `4ea11d1`;
`loop/CURRENT.md` records it as post-commit VERIFIED.** The always-applicable gates are in
`## Global gates`; the rows below are the ones specific to this unit. The last full run of the unit's
gates is the Checker's round 3 (root suite **35 files / 236 tests**, three typechecks, the focused spec
**11 passed**, the FULL Playwright suite **334 passed** run ALONE, `build:gate`,
`openspec validate --specs` **4/4**, the distDir restored, the 002 baseline byte-identical).

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | focused spec for 012.1's pins (a subset of the row above, not a substitute) | `pnpm --filter web exec playwright test e2e/team-dimension.spec.ts` |
| NOT CARRIED | tree empty (STRICT form) | `test -z "$(git status --porcelain)"` — **012 carries no tree-empty clause**: another line's untracked `docs/prd/` drafts are in this worktree, the same condition that made the human waive 010's item 9 on 2026-10-21. The always-applicable forms in `## Global gates` are the gate. |

## product-reentry

Open Loop is read-only. Inspect product evidence, accepted 003 outcomes, deferred follow-ups, and
the current repository state. Do not run product gates or create code.

Pass signal: a bounded Product Re-entry Brief with evidence-backed candidates, an explicit
no-recommendation result, or focused questions identifying missing product evidence.

Prior completion evidence:
`specs/003-local-first-core/tasks.md`,
`specs/003-local-first-core/uat.md`.
