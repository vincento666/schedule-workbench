## 1. The axis

- [x] 1.1 Add the axis geometry to `timeline-layout.ts`: `timelineAxis` (the visible week as one
      continuous wall-clock line — 00:00 on the first day → 24:00 on the seventh, 10080 minutes),
      `axisInterval` / `axisBar` (ONE placement rule for every bar) and `barTimeRange`
- [x] 1.2 Add the tier ladder: `TimelineTier` (1h / 30min / 15min, default 30min), the constant
      8 CSS pixel grid step and the scale it implies (1344px / 2688px / 5376px)
- [x] 1.3 Remove the three old coordinate systems (`barFraction`, `spanGeometry`,
      `trackOffsetCss` / `trackWidthCss`) and the `rowLabel` patch
- [x] 1.4 Render every bar against the axis in the track — one bar component for timed, date-level
      and spanning items alike — keeping the squared continuation ends and their markers
- [x] 1.5 Make the seven day cells equal, adjacent segments of the axis (the 4px gutter is gone;
      the day boundary is drawn on the axis)

## 2. The view

- [x] 2.1 The row label shows the item's TITLE — no date, no time — in a column at least 120 CSS
      pixels wide that stays fixed while the axis scrolls
- [x] 2.2 The bar keeps its title; its time range travels in its accessible name and its tooltip
- [x] 2.3 The tick tier control (a named group of three buttons, keyboard-operable), view-local:
      not in `workspace.json`, not in the schema, not persisted
- [x] 2.4 The axis scrolls horizontally, the header's dates scroll in lockstep with the rows, and
      the view opens scrolled to the current day
- [x] 2.5 Reverse the 006.UAT R4 56px readability floor to the status glyph's 16px, keeping the
      left clamp that keeps a bar inside the track

## 3. Proof

- [x] 3.1 Unit pins: a 60-minute bar is exactly 1/168 of the week on any day; the tier ladder's
      constant 8px grid step; a 23:30 → 00:30 span crosses exactly one day boundary; a date-level
      item occupies exactly one day segment; a span starting before the week clips to 0 and keeps
      its continuation marker; the bar's time range
- [x] 3.2 E2E pins: seven equal adjacent segments with no gutter; no time tick marks or tick
      labels rendered; the row label shows the title and no date/time; the tier control switches the
      scale (1h is half of 30min) and is keyboard-operable; the axis scrolls and the label column
      stays fixed; the view opens on the current day; the bar's accessible name and tooltip carry
      its time range
- [x] 3.3 Update the replaced pins in place, each with a comment naming the requirement it now
      serves (the row-label pin, the per-day-cell proportionality pin, the 56px floor pin, the
      date-level pin, the three span-geometry pins, the day-granularity resize pins, and the
      sunday-week floor pin in `week-start-consistency.spec.ts`)
- [x] 3.4 Mutation proofs: a bar still sized by the old per-day-cell fraction turns the 1/168 pin
      red; a restored 4px gutter turns the "equal and adjacent segments" pin red; the 56px floor
      left in place turns the "a 30-minute bar is exactly its duration" pin red
- [x] 3.5 Gates: the root vitest suite, the three typechecks, the full Playwright suite, the
      `.next-gate` production build, `openspec validate --specs`, the tracked-clean and stray-file
      checks, the `next-env.d.ts` check and the 002 baseline's byte-identity

## 4. Truth layer

- [x] 4.1 The delta: "Week column layout" (equal adjacent segments on one axis), "Single-day bars"
      (the axis-proportional geometry and the 16px floor), "Spanning bars cross day segments"
      (renamed, in axis terms), and two added requirements — the tick tier as the grid and the
      zoom, and the title-bearing vertical axis
- [x] 4.2 Validate the change (`openspec validate timeline-wall-clock-axis`), archive it and rename
      the archived directory to the repo's date-prefixed convention
- [x] 4.3 `openspec validate --specs` passes with the updated capability truth
