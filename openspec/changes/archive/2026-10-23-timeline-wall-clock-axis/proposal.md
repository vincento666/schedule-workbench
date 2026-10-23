## Why

The timeline view had two axes that did not agree, and neither of them was a time scale:

- The **row axis carried a time** — `rowLabel` returned `HH:mm` for a timed block and `M/D` for a
  date-level item (`web/app/lib/timeline-layout.ts:110-114`). Its own comment called it a patch:
  the date was "already expressed by the day column it sits in". It was written because the column
  axis was invisible.
- The **column axis was seven separate cells with 4px gutters** (`web/app/globals.css:1572-1577`),
  so a bar's width was not its duration: `barFraction` mapped 00:00–24:00 into a percentage of ONE
  day cell, and `trackOffsetCss` / `trackWidthCss` then added the inter-cell gaps back into the
  geometry.

The result read as neither a calendar nor a Gantt: there was no time scale to read against, and the
only place a user could read a time was a two-character patch in a 48-pixel column.

## What Changes

- **One axis, one geometry function, one placement rule.** `timelineAxis` builds the axis (the
  visible week, 00:00 → 24:00, 10080 minutes) and `axisBar` maps every bar's `[start instant, end
  instant)` onto it. The three old coordinate systems (`barFraction`, `spanGeometry`,
  `trackOffsetCss` / `trackWidthCss`) are gone.
- **The 4px gutter is gone.** The seven day cells become equal, adjacent segments of the axis and
  the boundary between two days is drawn on the axis.
- **Every bar is placed against the axis**, not against a day cell: a date-level item is a full-day
  band, a timed block is the proportional share of its duration, and a span is ONE bar from its
  start instant to its end instant, clipped to the visible week, keeping its squared continuation
  ends.
- **The 006.UAT R4 56px readability floor is reversed.** Its reason — fitting a status glyph plus
  about four Chinese characters inside the bar — moved to the left column, so the floor drops to
  what the status glyph needs (16px) and a bar's width is its duration.
- **The row label shows the item's title** — no date, no time — in a column at least 120 CSS pixels
  wide that stays fixed while the axis scrolls. The row label's own time is retired with its reason.
- **The bar keeps its title; its time range travels in its accessible name and its tooltip.**
- **The tick tier (1h / 30min / 15min, default 30min) is the snapping grid AND the zoom**, with a
  constant 8 CSS pixel grid step (1h → a 1344px week, 30min → 2688px, 15min → 5376px). No time tick
  marks and no tick labels are rendered — the week dates are the axis's only markers. The tier is
  view-local: not in `workspace.json`, not in the schema, not persisted, and it does not survive a
  reload.
- **The axis scrolls horizontally** and the view opens on the current day.
- The capability's truth changes accordingly: the week layout, the bar geometry, the width floor
  and the spanning-bar wording are rewritten, and two requirements are added (the tier, and the
  title-bearing vertical axis).

## Capabilities

### New Capabilities

None. `timeline-view` already exists — this change modifies it rather than creating a second one.

### Modified Capabilities

- `timeline-view`: the horizontal axis becomes one continuous wall-clock line over the visible week
  with equal, adjacent day segments; every bar is placed against that axis and its width is its
  duration; the readable width floor drops from 56px to 16px and its containment reference becomes
  the track; the spanning bars are re-worded in axis terms; the tick tier (the grid and the zoom,
  deliberately undrawn) and the title-bearing vertical axis are added.

## Impact

- Code: `web/app/lib/timeline-layout.ts` (the axis geometry), `web/app/components/timeline-view.tsx`
  (one bar component, the tier control, the scroll-on-today behaviour, the title row label),
  `web/app/globals.css` (the axis CSS: the scrollport, the sticky label column, the day segments,
  the 16px floor, the tier control), `web/app/lib/strings.ts` (the zh-CN tier strings).
- Tests: `tests/web/timeline-layout.test.ts` (the axis pins; the old `barFraction` / `rowLabel` /
  `spanGeometry` pins are replaced in place), `web/e2e/timeline-view.spec.ts` (the rendered axis,
  the tier control, the title row label, the horizontal scroll, the time range in the accessible
  name), `web/e2e/week-start-consistency.spec.ts` (the sunday-week floor pin moves from 56px to
  16px and from the day cell to the track).
- Truth layer: `openspec/specs/timeline-view/spec.md` — updated through this change's archive.
- Not touched: the schema (no `schemaVersion` bump), the item model, the wall-clock predicates,
  the week-start rule, the matrix, the month grid, the table view, the week agenda (it owns its own
  06:00–24:00 axis), the 002 baseline PNGs, the drag and resize semantics (011.2 owns the wall-clock
  drag and the tick-granular resize), and `docs/prd/`.
