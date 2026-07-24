# Slice 0 (002) Product Re-entry Review

date: 2026-07-24
status: recommendation-pending-human-selection

## Closed Milestone Evidence

- Slice 0 contract (`spec.md`) acceptance 1-7 complete: Checker ALL GREEN (independent re-runs),
  Reviewer PASS (low risk, Goal trust PASS), human UAT PASS 5/5 legs (`uat.md`).
- Delivered: fixture-only desktop matrix (3 projects x 28 days), pointer drag + keyboard-equivalent
  move through one typed `move_item` seam, inspector, light/dark themes, ARIA grid with roving
  focus, non-color status, 44px hit areas, preference fallbacks, axe 0 serious/critical,
  deterministic screenshots. Canonical workspace JSON never touched (no `src/storage` import).
- UAT-driven corrections folded in: chips constrained to cells, then day columns widened to 150px
  for readable untruncated titles.
- e2e 15/15, CLI 14/14, both typechecks green. Commits 13f6bab..17547ad on local main. No push,
  no deploy, no remotes.

## Product Re-entry Inputs

- Accepted roadmap: `900 产品管理/920 Spec/定制日程管理 Web 站产品规划-v0.1.md` §12 垂直切片路线.
- Carry-over engineering follow-ups from 002 review (all low, recorded in `tasks.md` 002.5 notes):
  1. `turbopack.root` repair — required before any unit needing `next build`.
  2. Real `ScheduleAdapter` contract test when a real application adapter exists.
  3. Optional aria-live move announcer (UAT accepted its absence for the prototype).
  4. Multi-node-cell keyboard cycling; 5. grab cancel-on-blur.
- Known later data-safety work (from 001 re-entry): undo, proposal reject/edit, idempotent
  recovery, file locking.

## Recommendation

Recommend **Slice 1: 本地优先核心闭环** per the accepted roadmap §12: create projects/nodes,
reschedule against the real workspace JSON through the seam proven in Slice 0, undo, refresh
recovery, import/export. Public behavior RED candidates (from the roadmap): create a node via UI
and reschedule, position persists after refresh; undo restores the original date.

Scope notes for the future contract:
- Slice 1 mutates canonical workspace JSON — explicitly outside Slice 0's frozen scope; it needs a
  newly accepted spec (undo semantics, atomic write policy, refresh recovery, import/export
  failure safety per product plan §13).
- Fold in follow-ups 1-2 at Slice 1 start (production build + real adapter are natural there);
  3-5 are candidates, not requirements.
- No model/AI proposal UI (Slice 3), no sync/MCP (Slice 4), no virtualization (Slice 2).

Alternative (not recommended as the next slice): a small hardening slice for follow-ups 1+3-5.
It delivers no roadmap value and its items fit naturally inside Slice 1/2.

## Awaiting Human

No new code, spec, or product change is authorized by this review. Human selects Slice 1 (or
another candidate), then requirement alignment -> spec -> Contract Gate -> implementation.
