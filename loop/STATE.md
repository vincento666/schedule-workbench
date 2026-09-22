# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 5 (007 multi-day items + true Gantt) under
  `specs/007-multiday-gantt/spec.md` (accepted 2026-09-22, Q1–Q8 + ◦ pins). State:
  **WAITING_HUMAN_UAT** — all 4 units + Reviewer fan-out (Safety BLOCK→fixed, Test-sufficiency
  and Maintainability PASS-WITH-NOTES) + R1–R4 repair batch landed and re-verified.
- Delivered: endsDate optional on task/milestone (schemaVersion 1, kind/range validated, PUT
  carry-forward pinned); timeline true-Gantt spanning bars (continuous cross-column, timed
  first/last-day proportional clip, squared continuation ends, 56px floor) with undoable
  whole-bar span drag + edge resize; inspector 结束日期 input (set/clear/invalid-revert,
  hidden on time_block/undated); month + week per-covered-day repetition (week via all-day
  strip, start-day chip drags the whole span); table 日期 range display; rollover overdue by
  endsDate ?? date with span-preserving reschedule and all-field inbox clearing; undo-delete
  restores endsDate (Safety HIGH fixed); shared shiftedSpanEnd helper.
- Final gates: root vitest 183/183, typecheck ×3, playwright 266/266, all Checker-verified.
- Committed on main through `456a82e` (007.review-repair). Nothing pushed.
- Deferred candidates: timeline-layout.ts module split (span.ts), applyMove options-object
  param refactor, TimelineBar/SpanBar markup dedup, plainDate/date naming alignment,
  month-boundary/matrix render-edge e2e pins (unit-covered), plus the 006 carry-over list.
- Process note: one Checker fingerprint BLOCK was a tooling deviation (context-pack.sh vs the
  pinned `git diff --stat | shasum -a 256`); pinned command is the protocol.
- Next: human UAT per `specs/007-multiday-gantt/uat.md` (port 3210); findings → bounded
  correction rounds; PASS → Goal Gate + Compound Gate + Product Re-entry.

Replace this checkpoint rather than appending a progress log.
