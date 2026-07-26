# Slice 1 (003) Product Re-entry Review

date: 2026-07-26
status: recommendation-pending-human-selection

## Closed Milestone Evidence

- Slice 1 contract acceptance 1-11 complete: Checker ALL GREEN (1-10), Reviewer PASS
  (incremental, after [id]-traversal repair), human UAT PASS (`uat.md`, 11 correction rounds).
- Delivered: local-first single-user workbench — `@schedule-workbench/core` shared package;
  auto-initialized default workspace; project/node creation via anchored popovers; pointer +
  keyboard moves with in-cell insert positions; inline delete confirm; inline title edit; undo
  (move/create/delete/edit); refresh recovery; JSON export/import with timestamped backups;
  full async ScheduleAdapter seam; ARIA grid with roving focus; themes; collapsible inspector.
- e2e 54/54, root 15 tests, 3 typechecks green. 30+ local commits on main; no push, no remotes.

## Product Re-entry Inputs

- Accepted roadmap: `900 产品管理/920 Spec/定制日程管理 Web 站产品规划-v0.1.md` §12
  (Slice 2: 搜索筛选、虚拟化、移动议程、可访问性、DST/时区).
- Reference analysis: `specs/003-local-first-core/reference-analysis.md` (Notion-like multi-view
  database; timeline range bars; undated bucket; custom stage sets; view settings panel).
- User direction 2026-07-26: complete the **single-user** board first — including **main view
  switching** and a calendar sub-view whose vertical axis is a detailed time schedule;
  collaboration semantics (assignees, locks, sharing) go to a later multi-user PRD.
- Engineering follow-up queue (from 003 reviews/UAT):
  - **High**: Chinese project titles crash creation (empty slug in `putProject`).
  - `turbopack.root` repair (enables `next build`).
  - Kind/status editing, F2 keyboard edit trigger, editable inspector form, project
    rename/delete, styled tooltip, import referential validation + transactional replace,
    aria-live move announcer, optimistic race windows, UTC-vs-local today edge.

## Recommendation

Recommend **Slice 2: 视图完成与收件箱 (views & inbox)** as the next slice, focused on the
user-confirmed direction rather than the roadmap's original Slice 2 ordering:

1. **View switching** (single-user, matrix remains primary): matrix / month calendar /
   table views sharing the same workspace state; calendar offers a **detailed-schedule
   sub-view** (vertical time axis, day/week agenda) as its first time-precision surface.
2. **Undated inbox**: collect items without dates; drag from inbox into the matrix
   (PRD §6.1 step 1); "undated (N)" affordance.
3. **Custom stage sets**: user-definable status sequences with colors
   (大纲→脚本→初稿→封面→发布 for content production), replacing the fixed
   planned/in_progress/done for nodes that opt in.
4. **Chinese localization** of UI chrome (user's working language).
5. **Search/filter** panel (roadmap Slice 2 item, view-settings style).

Explicitly deferred within this recommendation: timeline range bars with edge-resize handles
(needs startsAt/endsAt semantics — candidate for the following slice), virtualization and
1000-node scale work, mobile agenda, DST/timezone hardening, AI proposals (Slice 3),
sync/collaboration (multi-user PRD).

The engineering high-priority item (Chinese-title slug crash) should fold into this slice's
first unit regardless of final scope.

Alternative (not recommended as the next slice): roadmap-ordered Slice 2 (scale/a11y/DST).
The user has directed view completion first; scale work has no user pressure yet.

## Awaiting Human

No new code, spec, or product change is authorized by this review. Human selects or reshapes
the Slice 2 candidate; then requirement alignment (grill-me) -> spec -> Contract Gate ->
implementation.
