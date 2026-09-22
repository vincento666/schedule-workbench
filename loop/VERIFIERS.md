# Verifiers

## 007-multiday-gantt

Active gates for the accepted 007 contract
(`specs/007-multiday-gantt/spec.md`). Every unit closes only with the applicable
subset green; the slice gate requires all of them.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `SCHEDULE_WORKBENCH_NEXT_DIST_DIR=.next-gate pnpm --filter web run build` |

The e2e gate is self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e` distDir);
it must never touch a live dev server on 3210 or `.local-data/default-workspace`. The build
gate MUST use the `.next-gate` distDir whenever the UAT dev server may be live on 3210;
restore `web/next-env.d.ts` and `web/tsconfig.json` and remove `.next-gate` afterward.
Check `lsof -i :3211` before/after e2e for orphaned harness servers. Kill processes only by
port-verified PID (006.4b incident). The axe runner pin lands with the unit that adds chrome.

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## 006-table-timeline-estimates (closed)

Active gates for the accepted 006 contract
(`specs/006-table-timeline-estimates/spec.md`). Every unit closes only with the applicable
subset green; the slice gate requires all of them.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `SCHEDULE_WORKBENCH_NEXT_DIST_DIR=.next-gate pnpm --filter web run build` |

The e2e gate is self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e` distDir);
it must never touch a live dev server on 3210 or `.local-data/default-workspace` — prove zero
writes when in doubt (004.UAT R3 item 9). The build gate MUST use the `.next-gate` distDir
whenever the UAT dev server may be live on 3210 (stock build writes `.next` and corrupts the
dev cache — 004.UAT R4 incident; codified 006.2); restore `web/next-env.d.ts` and
`web/tsconfig.json` and remove `.next-gate` afterward. A killed playwright run can orphan its
3211 webServer — check `lsof -i :3211` before/after e2e. The 006.4 axe runner is pinned when
that unit starts.

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## 005-execution-layer (closed)

Closed 2026-08-31: human UAT PASS, Goal Gate GOAL_SATISFIED. Gates below were the slice gates
(final evidence: root 107 tests, playwright 195 passed, build exit 0). Kept as the regression
baseline their commands still provide.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `pnpm --filter web run build` |

The e2e gate is self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e` distDir);
it must never touch a live dev server on 3210 or `.local-data/default-workspace` — prove zero
writes when in doubt (004.UAT R3 item 9).

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## 004-views-inbox (closed)

Closed 2026-08-27: human UAT PASS, Goal Gate GOAL_SATISFIED. Gates below were the slice gates
(final evidence: root 47 tests, playwright 146 passed, build exit 0). Kept as the regression
baseline their commands still provide.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `pnpm --filter web run build` |

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## product-reentry

Open Loop is read-only. Inspect product evidence, accepted 003 outcomes, deferred follow-ups, and
the current repository state. Do not run product gates or create code.

Pass signal: a bounded Product Re-entry Brief with evidence-backed candidates, an explicit
no-recommendation result, or focused questions identifying missing product evidence.

Prior completion evidence:
`specs/003-local-first-core/tasks.md`,
`specs/003-local-first-core/uat.md`.

## Closed-Loop Command Candidates

These commands are historical candidates, not active gates. A newly accepted contract must select
and prove the exact applicable subset under its own verifier anchor.

| Status | Purpose | Command | Last evidence |
|---|---|---|---|
| CANDIDATE | test | `rtk pnpm run test` | 2 files / 13 tests PASS on 2026-07-23 |
| CANDIDATE | typecheck | `rtk pnpm run typecheck` | PASS on 2026-07-23 |
| CANDIDATE | project skill | `rtk uv run --with pyyaml python /Users/vincento/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/schedule-workbench` | PASS on 2026-07-23 |
| CANDIDATE | Loop audit | `rtk python3 /Users/vincento/.codex/skills/universal-work-loop/scripts/audit_loop.py --project-root . --target L1` | L1 PASS on 2026-07-30 |
| CANDIDATE | hook smoke | `rtk ./loop/hooks/test-hooks.sh` | PASS on 2026-07-23 |
| CANDIDATE | web typecheck | `rtk pnpm --filter web run typecheck` | PASS on 2026-07-24 |
| CANDIDATE | browser E2E | `rtk pnpm --filter web exec playwright test` | 14 tests PASS on 2026-07-24 |

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.
