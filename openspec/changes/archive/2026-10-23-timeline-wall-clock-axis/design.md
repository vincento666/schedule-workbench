## Context

The timeline (Gantt) view had two axes that did not agree, and the horizontal one was not a time
scale at all:

- `rowLabel` (`web/app/lib/timeline-layout.ts:110-114`) put a **time** on the vertical axis —
  `HH:mm` for a timed block, `M/D` for a date-level item. Its own comment called it a patch
  ("日期已由所在日列表达" — the date is already expressed by the day column it sits in), written
  because the column axis was invisible.
- The track was `repeat(7, minmax(0, 1fr))` with a `gap: 4px`
  (`web/app/globals.css:1572-1577`), so "one day" was not a fixed number of pixels and the same
  duration was a different number of pixels in every column. `barFraction` mapped 00:00–24:00 into
  a percentage of ONE day cell, and `trackOffsetCss` / `trackWidthCss` translated those fractional
  day coordinates back into CSS while **re-adding the gaps**.

011.1 replaces that with one coordinate system. The unit is a **pure presentation change**: no item
data is written, the schema does not move, and the drag and resize semantics stay exactly as they
are today (011.2 owns the wall-clock drag and the tick-granular resize).

## Goals / Non-Goals

**Goals:**

- One axis, one geometry function, one placement rule: the visible week as a continuous
  wall-clock line, and every bar placed against it.
- A bar's width is its duration's share of the week — a 60-minute bar is 1/168 of the axis,
  whatever day it sits on.
- A vertical axis that carries the item's identity, not a time.
- A tier (1h / 30min / 15min) that is the snapping grid AND the zoom, at a constant 8 CSS pixel
  grid step, and that is deliberately **not drawn**.

**Non-Goals:**

- No wall-clock drag, no tick-granular resize, no edge handles on timed blocks (011.2).
- No schema change, no `schemaVersion` bump, no new dependency, no new view.
- No change to the item model, the wall-clock predicates, the week-start rule, the matrix, the
  month grid, the table view or the week agenda (it owns its own 06:00–24:00 axis).
- No drawn time ticks, no fit-to-viewport mode, no day-scoped axis level.

## Decisions

**The axis domain is the visible week, built from `weekDates(anchor, weekStart)` — the same seven
days the columns show today.** The domain is 00:00 on the week's first day → 24:00 on the seventh,
10080 minutes. Reusing the existing week rule means the timeline cannot drift from the month grid
or the week agenda about which day the week starts (the 008.2 consistency property is preserved by
construction, not by a second rule).

**One geometry function: `axisBar(node, axis)`.** The old code had three coordinate systems for
one track (`barFraction` in percent-of-a-day-cell, `spanGeometry` in fractional day coordinates,
and the CSS offsets that re-added the gutters). The new one works in axis minutes and returns
pixels. A date-level item is a full-day band, a timed item starts at its `startsAt` and ends at its
`endsAt`, and a span is one interval — so the three cases collapse into one rule instead of two
placement rules (one for a single-day bar inside its cell, one for a spanning bar in the track).

**The "carries a time range" rule replaces the two old timed-ness rules.** The old code decided
"timed" by kind for a single-day bar (`kind === "time_block"`) and by the presence of both times
for a span. The model already decides it: `only time_block items may carry startsAt/endsAt`,
except on a span — so "has both ends" is the one rule that covers both cases, and it agrees with
the old kind-based rule on every model-valid single-day item.

**The gutter goes; the boundary is drawn on the axis.** The day cells become absolutely
positioned segments of the axis, each exactly a seventh of it, with a 1px left border marking the
boundary. A 4px gutter would have made the same duration a different number of pixels in every
column — which is the whole defect.

**The scrollport is the body, and the label column is sticky inside it.** The header row moved
inside the scroll container so the week dates scroll in lockstep with the rows *structurally*
rather than through a scroll-event synchronisation. The row label is `position: sticky` on the
left inside a row that is as wide as the axis, so it stays put while the axis scrolls under it.

**The view opens on the current day.** A Gantt that opens on an empty Monday 00:00 is worse than
useless. The axis scrolls to the current day's segment; when the visible week does not contain
today, it opens on the week's first day.

**The tick grid is not drawn.** The human's decision ("我不需要可视的刻度，只要可拖拽的刻度即可")
is why the scale may be this wide: the grid step is a constant 8 CSS pixels, and the only thing
the scale has to buy is a step the pointer can be aimed at. The week dates stay visible as the
axis's only markers.

**The 56px floor is reversed, not shrunk.** Its reason — fitting a status glyph plus about four
Chinese characters inside the bar — moved to the left column, which now carries the title. So the
floor drops to what the status glyph needs (16px, which is also two grid steps at every tier) and
a bar's width is its duration.

**The tier is view-local state.** It is not in `workspace.json`, not in the schema, and not in
`localStorage` — it does not survive a reload. This deliberately differs from the calendar-mode
sub-toggle, which *is* persisted under `sw.calendarMode`.

## Risks / Trade-offs

- **A sub-floor bar is wider than its duration.** A 30-minute bar is 8px at the default tier, so
  the 16px floor stretches it. That is the price of keeping the status glyph readable, and it is
  bounded: the floor is two grid steps, so every bar at or above the floor is exact.
- **The sticky label overlays the axis.** The label column covers the leftmost 120px of the
  scrollport, as the task list does in a mainstream Gantt. The axis's scroll origin is therefore
  the label's right edge, and the "opens on today" position is measured from there.
- **The day-granular drag and resize still resolve their target through the day cells**, which
  remain the droppable background. 011.1 does not change them; 011.2 re-points them at instants.
