# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 5 (007 multi-day items + true Gantt) under
  `specs/007-multiday-gantt/spec.md` (accepted 2026-09-22). State: **CLOSED 2026-10-15 —
  GOAL_SATISFIED**. All 4 units + Reviewer fan-out + R1–R4 repair batch delivered; UAT closed by
  human authorization (see the closure-provenance block in `specs/007-multiday-gantt/uat.md` —
  the 11 legs were not a separate human click-through, so do not cite this file as one).
- Delivered (unchanged from the prior checkpoint): endsDate optional on task/milestone
  (schemaVersion 1, kind/range validated, PUT carry-forward pinned); timeline true-Gantt spanning
  bars with undoable whole-bar span drag + edge resize; inspector 结束日期 input; month + week
  per-covered-day repetition; table 日期 range display; rollover overdue by `endsDate ?? date` with
  span-preserving reschedule; undo-delete restores endsDate.
- Slice gate re-run 2026-10-15: root vitest 183/183, typecheck ×3 exit 0, playwright 266/266
  (2.6m), `.next-gate` production build OK. 3210 dev server and
  `.local-data/default-workspace` untouched; UAT fixtures created and removed, workspace restored
  to 12 items / 0 spans.
- Compound Gate finding (unfixed): `web/e2e/screenshots.spec.ts` writes into the tracked, locked
  002 baseline dir outside the e3e sandbox — a full gate run silently overwrote both
  `specs/002-interaction-prototype/screenshots/*.png` and left `web/next-env.d.ts` pointing at
  `.next-e2e`. Both restored via `git checkout --`; lesson extended in `loop/LESSONS.md`; the
  spec-side fix is still open and is a 008 candidate.
- Carried-forward open points (spec gaps, not defects): the rollover panel shows a spanning
  overdue item's start date rather than its range; the FilePanel inspector rail could intercept
  view-switcher clicks (not reproducible at the tested 1280×800).
- Deferred engineering candidates (unchanged): timeline-layout.ts module split (span.ts), applyMove
  options-object param refactor, TimelineBar/SpanBar markup dedup, plainDate/date naming alignment,
  month-boundary/matrix render-edge e2e pins (unit-covered), plus the 006 carry-over list.
- Process note: one Checker fingerprint BLOCK was a tooling deviation (context-pack.sh vs the
  pinned `git diff --stat | shasum -a 256`); pinned command is the protocol.
- Next: Slice 008 Product Re-entry Review — gather candidates from accepted roadmap, 007 delivery
  evidence, the deferred list, and the two open points above; a human selects before any canonical
  spec or code write. OpenSpec capability-truth layer is created but inert; it lands at the 008
  Contract Gate.

Replace this checkpoint rather than appending a progress log.
