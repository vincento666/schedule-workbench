## Why

The timeline's whole-bar drag showed **exactly one piece of feedback**: the target day cell got an
outline, and that outline was driven by dnd-kit's `over` — the very state the house already
documented as one render stale (004.UAT R4 item 3). Meanwhile the **commit** resolved its target by
pointer hit-testing (`resolveTimelineTarget` + `timelineDragResult` in
`web/app/prototype/workspace.tsx`). Two consequences the user could see:

- The day that was highlighted could differ from the day the block actually landed on.
- **No time was shown at all.** 011.1 draws no tick marks and no tick labels, so even a correct
  outline said only roughly where the block would land — never the exact minute, which is the
  result the drag is about.

The human's request (2026-10-24) was for "预期落点幽灵位置显示效果" — a preview of where the block
would land if the pointer were released now. This change carries that promise into the truth
layer, and pins the one property that makes it worth having: **the ghost IS the drop**.

## What Changes

- **`timeline-view` — the requirement "Span interaction"** gains TWO scenarios:
  - **"A timed bar's whole-bar drag shows a landing ghost"** — while a TIMED bar is dragged as a
    whole, a ghost shows where it would land, carrying a **VISIBLE `HH:mm–HH:mm` label** (a visible
    text node — not a tooltip, not a `title` attribute, not an `aria-label`; the axis draws no
    ticks, so the label is the only place the exact landing minute can be read). The ghost's
    placement comes from the **SAME resolution the drop uses** — the pointer hit-tested against
    the axis with the currently selected tier — and **never** from a stale drag-overlay state, so
    the label and the committed `startsAt`/`endsAt` agree by construction. The ghost is **not a
    bar**: it does not change the number of rendered bars, it carries `aria-hidden="true"` and its
    own `data-testid`, and it is gone when the drag ends — on a drop and on a cancel. Nothing is
    written while the pointer moves; the only write happens at the drop.
  - **"The landing ghost covers the timed bars only"** — a DATE-LEVEL bar gets **no** timed landing
    ghost and keeps its day-granularity drag, while a multi-day TIMED span shifts as a whole, so
    its ghost shows the landing **DAY** while its label keeps the span's **own** time range — the
    ghost never implies that a span's time of day moves.
- **No truth scenario is weakened or deleted.** The requirement's own text and its eight existing
  scenarios are carried over byte-for-byte; the two new scenarios only ADD the delivered
  behaviour.
- **No new copy.** The label is the item's own two times in the app's existing `HH:mm–HH:mm` form
  (`barTimeRange`), and every string that exists stays zh-CN in `strings.ts`.
- **No change to the drop path.** The drop still resolves through `resolveTimelineTarget` +
  `timelineDragResult`; the ghost reads the same two functions through one shared resolver
  (`timelineLanding`), so the preview and the commit cannot drift.

## Capabilities

### New Capabilities

None. `timeline-view` already exists — this change adds the delivered behaviour to one of its
requirements.

### Modified Capabilities

- `timeline-view`: "Span interaction" — while a timed bar is dragged as a whole, the timeline shows
  a landing ghost at the place the drop would produce, carrying a visible `HH:mm–HH:mm` label that
  is the drop's own resolution; the ghost is not a bar, it disappears when the drag ends, and it
  writes nothing; a date-level bar gets no timed landing ghost, and a timed span's ghost shows the
  landing day while its label keeps the span's own time range.

## Impact

- Truth layer: `openspec/specs/timeline-view/spec.md` — updated through this change's archive (the
  house's archive route: the truth file is reverted to its pre-change state first, the change is
  archived, and the `## Purpose` preamble is re-pasted by hand if the tool drops it).
- Product code: `web/app/lib/timeline-layout.ts` (the shared landing resolver `timelineLanding`),
  `web/app/components/timeline-view.tsx` (the ghost and its label), `web/app/prototype/workspace.tsx`
  (the drag preview state and its lifetime), `web/app/globals.css` (the ghost's own styles).
- Tests: `web/e2e/timeline-view.spec.ts` — six pins: the ghost's visible label and the drop that
  agrees with it; the ghost is not a bar and is gone on a drop and on a cancel; the ghost's day
  comes from the pointer and not from dnd-kit's stale `over`; a date-level bar gets no ghost; a
  timed span's ghost shows the landing day and keeps the span's own time range; and the ghost
  writes nothing while the pointer moves.
- Not changed: the drop path and its resolution, the axis's tick marks (there are none), the
  16px bar floor, the resize handles, the edge-resize preview, the week grid's own drop preview,
  011's accepted items 1–14, the schema (no `schemaVersion` bump), the 002 baseline PNGs, and
  `docs/prd/`.
