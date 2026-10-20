## Why

The workspace's `weekStart` is a first-class field, and after slice 008.2 the month grid, the week
agenda and the timeline all start their week on the workspace's week-start day. The matrix was the
last view that disagreed: `web/app/api/state/route.ts` computed its 28-day data window from a
hardcoded `getMonday(today)`, so under a `sunday` workspace the board still started on Monday while
every other week-shaped view started on Sunday.

## What Changes

- The matrix's data window starts on the week-start day of the week containing today: under
  `weekStart: "monday"` it starts on Monday exactly as before, under `"sunday"` it starts on Sunday.
- The window's LENGTH (28 days) never changes — only its first day. The locked 002 baseline PNG is
  a Monday workspace, so the visible board under `monday` does not move.
- The `"monday" | "sunday"` union gets one source: a new `web/app/lib/week-start.ts` owns the type
  and the week rule. The four places that wrote the union out collapse to that one declaration:
  the timeline layout module deletes its copy (the week rule moved out with it) and the actions
  seam, the month calendar and the week agenda import the type.
- **Not** a settings UI, **not** a schema change, **not** a new product surface: the field was
  already first-class and remains reachable only through a workspace file or an import.

## Capabilities

### New Capabilities

None. This change introduces no new capability.

### Modified Capabilities

- `matrix-view`: the "board spans four weeks" requirement changes — the window's first day follows
  the workspace's `weekStart` instead of always being Monday.

## Impact

- Code: `web/app/lib/week-start.ts` (new — the week rule, the week-start type and the matrix
  window), `web/app/lib/timeline-layout.ts` (the week rule moves out), `web/app/api/state/route.ts`
  (the window comes from the shared rule instead of a local `getMonday`),
  `web/app/components/timeline-view.tsx`, `web/app/components/month-calendar.tsx`,
  `web/app/components/week-agenda.tsx`, `web/app/actions.ts` (the union now comes from one place).
- Tests: `tests/web/week-start.test.ts` (new — the week rule, the window under both week starts,
  and a consistency pin between the module's day math and the shared one),
  `web/e2e/matrix-week-start.spec.ts` (new — the window's column ORDER under both week starts).
- Unchanged on purpose: the weekend styling is decided by the day of the week, not by the column's
  position, so it holds under either week start.
