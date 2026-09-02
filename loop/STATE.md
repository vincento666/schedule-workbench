# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 4 (006 table/timeline/estimates) under
  `specs/006-table-timeline-estimates/spec.md` (accepted 2026-09-01 after 2 grill-me rounds,
  Q1–Q12 + pins). State: **WAITING_HUMAN_UAT** — all units delivered, Reviewer fan-out done
  (3 lenses PASS-WITH-NOTES), 5-item repair batch landed incl. one BLOCKER fix (R3 e2e race).
- Delivered: table view (third top-level, sort/search/filter chips, inbox-last, row-select →
  inspector, localStorage); timeline week-Gantt (third calendar sub-toggle, Mon–Sun,
  proportional timed bars, cross-day whole-bar drag undoable, pointer hit-test per dnd-kit
  lesson); estimatedMinutes (core schema, inspector input + 按块时长填入 + clear path,
  over-estimate warning in inspector + table, table column); ride-alongs: workspace.tsx hook
  extraction (use-focus-timer/use-rollover), 480 single-sourced in core + consistency pin,
  stop route via getActiveTimer, e2e hardening (budgets/midnight guards/held-response gate),
  month same-slot rows, week overlap hover-expand, shared optimistic-failure notice
  (6 rollback points), axe suite with real a11y fixes (grid semantics, contrast, resize
  handle) and 2 enumerated KNOWN_ISSUES.
- Repair batch also fixed a pre-existing data-loss bug: PUT /api/items/[id] had been
  stripping actualMinutes on any edit since 005.2 (now carried forward + regression-pinned).
- Process incident (remediated): a Builder killed the live 3210 UAT server mistaking it for
  a 3211 orphan; clean restart performed. VERIFIERS.md now codifies the .next-gate build
  distDir + port-verify-before-kill discipline.
- Final gates: root vitest 145/145, typecheck ×3, playwright 233/233, .next-gate build exit 0.
- Committed on main through `def69ed` (+ review-repair commit pending). Nothing pushed.
- Deferred close-out candidates: undo-delete minutes restore (data loss, small), timeline
  weekStart threading (small), matrix .node-selected nested-interactive (medium),
  .month-cell-out contrast (small), chip classNames consolidation (small), undo()/
  handleDragEnd extraction (medium), month lead/trail aria-label month bug (small),
  unexplained one-off inspector-chunk flake (suite health).
- Next: human UAT per `specs/006-table-timeline-estimates/uat.md` (port 3210); findings →
  bounded correction rounds; PASS → Goal Gate + Compound Gate + Product Re-entry.

Replace this checkpoint rather than appending a progress log.
