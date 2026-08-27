# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 2 (004 views & inbox) under `specs/004-views-and-inbox/spec.md`
  (accepted 2026-08-01) — **complete**. Human UAT PASS 2026-08-27 after 4 correction rounds;
  Goal Gate: GOAL_SATISFIED.
- Delivered: view switching (matrix/month/week, localStorage), month calendar (+N popover with
  same-slot rows and start/end times), week agenda (06:00–24:00, sticky overlap lanes, drag
  ghost ≡ drop via shared pointer resolution, translucent live-stretch resize, draggable all-day
  strip with arrival ordering, fixed-corner hover "+"), undated inbox (two-way drag), custom
  stages, editable inspector, project rename/delete, full zh-CN, all mutations undoable.
- UAT correction rounds 1–4 (17 items) all FIXED with Builder TDD + independent Checkers;
  interaction language unified (status glyph always visible, right-edge delete overlay, accent
  ring = select/drag, overlay keeps source size). Evidence: specs/004-views-and-inbox/tasks.md,
  uat.md (status: pass).
- Harness hardening shipped alongside: e2e fully isolated from any live dev server (port 3211,
  dedicated data root, `.next-e2e` distDir; fail-fast without SCHEDULE_WORKBENCH_ROOT).
- Final gates: root vitest 47/47, typecheck ×3, playwright 146/146, build exit 0.
- Committed on main through `f3b72d9` (004 units + UAT rounds + isolation + loop state).
  Nothing pushed (user has not asked).
- Next: Product Re-entry Review — 005 candidates: table view, search/filter, timeline range
  bars (frozen out of 004), plus deferred UAT observations (week drag keyboard path, all-day
  reorder, month in-cell same-slot rows, overlap hover-expand, axe scans, optimistic failure
  notice). No new contract without human selection.

Replace this checkpoint rather than appending a progress log.
