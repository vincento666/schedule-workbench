# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 2 (004 views & inbox) under `specs/004-views-and-inbox/spec.md`
  (accepted 2026-08-01). All 12 build units done; Checker ALL GREEN per unit; Reviewer fan-out
  BLOCK → bounded repair (004.12-repair, 8 items) → incremental Reviewer PASS (low risk).
- Completed/verified: view switching (matrix/month/week-agenda, localStorage), month calendar
  (chips, +N more, create, day-drag), week agenda (06:00–24:00 continuous axis, 30/Alt-15 snap,
  overlap side-by-side, drag create/move/resize), undated inbox (two-way drag incl. week grid),
  custom stages (default empty, management UI, undo incl. cascade restore), full zh-CN
  localization via `web/app/lib/strings.ts`, fold-ins (turbopack.root + TS 5.9.3 for web build,
  local-timezone today via core `todayInTimeZone`, editable inspector, project rename/delete),
  all data mutations undoable. Gates: root 42 tests, 3 typechecks, playwright 126 passed,
  `next build` exit 0. Evidence: `specs/004-views-and-inbox/tasks.md`.
- Key decisions: endsAt="24:00" allowed end-only (004.10b core schema); "no date ⇒ no times"
  invariant; undo switch exhaustive; web client imports core via `./wall-clock` / `./stage`
  subpath exports (barrel pulls node:fs); playwright pinned to TZ=Asia/Shanghai.
- Remaining/risks: human UAT (acceptance 14) not done — uat.md skeleton to be filled; deferred
  candidates recorded for next slice (NodeChip merge, orphan projectId, fault-injection tests,
  axe scan of new surfaces, week-agenda keyboard path, collapsed-rail drop target). All 004 work
  is uncommitted on main (user has not authorized commits).
- Evidence/next: `loop/CURRENT.md` (state: WAITING_HUMAN_UAT), tasks.md checker/reviewer rows.
  Next: human UAT legs per spec acceptance 14 → record in `specs/004-views-and-inbox/uat.md` →
  Goal Gate → Compound Gate lessons (fingerprint self-reference fix, handoff-carried
  fingerprint convention, subagent resume/backup pattern).

Replace this checkpoint rather than appending a progress log.
