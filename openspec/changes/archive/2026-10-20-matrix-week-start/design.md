## Context

`weekStart` has been part of the workspace schema since the domain model was written, and three of
the four week-shaped views honor it. The matrix did not, because its 28-day window is computed
server-side in `web/app/api/state/route.ts` and handed to every client as `rangeStart` /
`rangeEnd`; the route had its own local `getMonday`, duplicating the week rule that
`timeline-layout.ts` already owned.

The same duplication had a second face: the `"monday" | "sunday"` union was written out in four
places while the core schema was the real source. Slice 008.2 added a fifth consumer and the
duplication grew with the feature.

## Goals / Non-Goals

**Goals:**

- One rule decides the first day of a week, and every view that shows a week uses it.
- The union has one source in the web app.

**Non-Goals:**

- No settings UI, no write path for `weekStart`, no change to the workspace schema.
- No change to the matrix's 28-day window length, and no rewrite of the weekend styling.
- No refactoring of the matrix component itself.

## Decisions

**A new `web/app/lib/week-start.ts` module, self-contained.** The module is imported by the root
Vitest suite (NodeNext) and by the Next app (bundler), so — like `timeline-layout.ts`,
`table-view.ts` and `capacity.ts` — it must stay free of runtime relative imports. That is why the
week rule MOVED there instead of the module importing it from `timeline-layout.ts`: a runtime
relative import inside a module the root suite imports is exactly what that convention forbids.
[Alternative considered: keeping the week rule in `timeline-layout.ts` and importing it from the
route — rejected, because it leaves a workspace-wide type living in a module named after the
timeline, and the matrix window would have to live there too.]

**The day math is duplicated, and the duplication is pinned.** `week-start.ts` carries its own
three-line day shift, because it cannot import `shiftIsoDay` from `timeline-layout.ts`. The repo
already has the practice for this (005.7-repair pinned the duplicated time math with a consistency
test), so `tests/web/week-start.test.ts` measures what `week-start.ts` computes with the SHARED
`diffIsoDays` — a drift in this module's copy, or in the shared difference math, shows up as a
disagreement. It does NOT catch a drift in the shared `shiftIsoDay` itself; that one is covered by
the pre-existing `shiftedSpanEnd` pins in `tests/web/timeline-layout.test.ts`. A drift that only
affects the monday branch is caught by the absolute-date pins and by the weekday pin (the week's
first day must be the week-start DAY), not by the consistency pin itself.

**The route keeps returning `rangeStart` / `rangeEnd`.** The API contract does not change: the
window is still two ISO dates, and the client still expands them into columns. Only the first
date moves.

**The pins assert the column ORDER, not one date.** A date alone cannot distinguish a Monday week
from a Sunday week if it only looks at a single column (the 008.2 lesson), so the e2e reads every
column's weekday back and requires the whole sequence to repeat four times.

## Risks / Trade-offs

- [The locked 002 baseline PNG could move] → the baseline is a Monday workspace, and the Monday
  result is pinned to today's exact dates by a unit test, so the visible board under `monday` is
  unchanged by construction.
- [A week-start change could silently break the matrix's keyboard navigation] → the arrow-key
  grab moves through `days`, which is derived from the window, so it follows the window; the
  existing matrix pins stay green.
- [The weekend styling could be mistaken for something that must move] → it is decided by the day
  of the week; an e2e pins that Saturday and Sunday keep their marker under a Sunday window and
  that Friday does not.
