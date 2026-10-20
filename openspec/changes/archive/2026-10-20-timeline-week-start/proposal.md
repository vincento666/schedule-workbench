## Why

The workspace's `weekStart` is a first-class field (`packages/core/src/domain/workspace.ts`), and the
month grid and the week agenda both honored it — but the timeline hardcoded Monday, so the three
week-shaped views disagreed about which day the week starts. Slice 008 unit 008.2 closed that gap;
this change records the delivered behavior in the capability truth layer, which until now still
documented the timeline as deliberately ignoring the setting.

## What Changes

- The timeline's seven day columns now start on the workspace's `weekStart` day: Monday→Sunday for
  `weekStart: "monday"`, Sunday→Saturday for `weekStart: "sunday"`.
- `timeline-layout.ts` gains a `WeekStart` type, a `startOfWeek(iso, weekStart)` helper, and
  `weekDates(anchorIso, weekStart = "monday")`; the default keeps every existing caller on Monday.
- `TimelineView` takes `weekStart` as a required prop; the workspace passes
  `state.workspace.weekStart ?? "monday"`, exactly as it already did for the other two views.
- Every 007 span-geometry rule is re-pinned on the Sunday week at both the unit and the e2e level,
  while the Monday pins stay green and unweakened.
- **Not** a settings UI, **not** a schema change, **not** a new product surface: the field was
  already first-class, and it remains reachable today only through a workspace file.

## Capabilities

### New Capabilities

None. This change introduces no new capability.

### Modified Capabilities

- `timeline-view`: the "Week column layout" requirement changes — the columns follow the workspace's
  `weekStart` instead of always running Monday through Sunday.

## Impact

- Code: `web/app/lib/timeline-layout.ts` (new `WeekStart` / `startOfWeek`, `weekDates` gains a
  parameter), `web/app/components/timeline-view.tsx` (new required `weekStart` prop),
  `web/app/prototype/workspace.tsx` (passes the workspace's value down).
- Tests: `tests/web/timeline-layout.test.ts` (Sunday counterparts of the 007 span-geometry pins),
  `web/e2e/week-start-consistency.spec.ts` (new: three views agree under a Sunday workspace, the
  Monday default is unchanged, and the 007 geometry pins on the Sunday week).
- Unchanged on purpose: the matrix's four-week data range stays Monday-anchored
  (`web/app/api/state/route.ts`) — it is a date range, not a week view, and the accepted 008.2 scope
  names the month grid, the week agenda and the timeline only.
