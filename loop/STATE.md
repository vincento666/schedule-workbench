# Loop Recovery Snapshot

## Current Checkpoint

- Slice 4 (006 table/timeline/estimates) **CLOSED — GOAL_SATISFIED** 2026-09-22. Human UAT PASS
  after 4 correction rounds (R1 week overlap readability, R2 equal-split revert + adaptive
  duration units + project tabs elevation, R3 column header rename, R4 timeline bar min-width +
  row-label start time). Evidence: `specs/006-table-timeline-estimates/tasks.md`; UAT record:
  `specs/006-table-timeline-estimates/uat.md` (status: pass).
- Delivered: table view (third top-level, sort/search/filter, inbox-last, row-select →
  inspector, localStorage, adaptive duration units, project tabs row); timeline week-Gantt
  (third calendar sub-toggle, Mon–Sun, proportional timed bars with 56px readable floor,
  cross-day whole-bar drag undoable, row label = start time); estimatedMinutes (core schema,
  inspector input + 按块时长填入 + clear path, over-estimate warning, table column); ride-alongs:
  hook extraction, 480 single-sourced, stop-route service layer, e2e hardening, month same-slot
  rows, week hover-expand + overlap readability, shared failure notice, axe suite.
- Also fixed a pre-existing data-loss bug: PUT /api/items/[id] had stripped actualMinutes on any
  edit since 005.2 (carried forward + regression-pinned).
- Final gates at close-out: root vitest 154/154, typecheck ×3, playwright 238/238,
  .next-gate build exit 0. Committed on main through the 006 close-out commit. Nothing pushed.
- Next: **Product Re-entry executed** — human selected next slice: true multi-day Gantt
  (endsDate, cross-column timeline bars, drag/undo interplay). Returns to Open Loop: new
  contract via grill-me + human acceptance before any code (006 Q3 had explicitly frozen
  multi-day/endsDate out of scope; this slice unfreezes it deliberately).
- Deferred candidates: undo-delete minutes restore (data loss, small), timeline weekStart
  threading (small), matrix .node-selected nested-interactive (medium), .month-cell-out
  contrast (small), chip classNames consolidation (small), undo()/handleDragEnd extraction
  (medium), month lead/trail aria-label month bug (small), global Ctrl+K search (006 frozen),
  unexplained one-off inspector-chunk flake (suite health).

Replace this checkpoint rather than appending a progress log.
