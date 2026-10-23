## 1. The axis API (the pure logic)

- [x] 1.1 Add the pointer → instant mapping to `timeline-layout.ts`: `minuteInDay` (the pointer's
      position inside one day segment of the axis is its minute of the day) and `TimelineInstant`
- [x] 1.2 Add the tier-interval snap (`snapToTier` — at the 1h tier a whole hour, at the 30min
      tier a half hour, at the 15min tier a quarter hour) and `minutesToClock` (1440 → "24:00")
- [x] 1.3 Add the wall-clock drag result (`timelineDragResult`): the start follows the pointer with
      the duration preserved, and the item stays inside its own day
- [x] 1.4 Add the resize result (`timelineResizeResult`): the tick-granular edge move for a timed
      item — one tier interval minimum, the model's own bounds — and the day-granularity resize
      for a date-level item

## 2. The view

- [x] 2.1 Give a timed item — a `time_block` included — both edge handles; a date-level item keeps
      its day-granularity resize and its single left edge
- [x] 2.2 Publish the tier to the workspace (the view-local tier is the snap the workspace needs)
- [x] 2.3 The F-1 ARIA repair: `role="rowgroup"` on `.timeline-body`, the empty state moved OUT
      of it

## 3. The workspace

- [x] 3.1 The drop target resolves to an INSTANT by pointer hit-testing against the axis — never
      from dnd-kit's stale `over`
- [x] 3.2 The shared resize result drives BOTH the preview and the drop (the preview is the
      commit), in instants instead of dates
- [x] 3.3 The wall-clock drag commits the start instant with the duration preserved, through the
      undoable schedule seam (the undo restores the dates AND the times)

## 4. Proof

- [x] 4.1 Unit pins: the pointer → instant mapping, the tier-interval snap, the wall-clock drag,
      the tick-granular resize, the one-tick minimum, the model's bounds, and the date-level
      resize's unchanged day-granularity
- [x] 4.2 E2E pins: the wall-clock drag (the duration preserved, persisted, undoable), the
      `time_block`'s edge handles and their tier snap, the date-level drag's day-granularity, the
      span's whole-span shift, and the rowgroup with the empty state outside it
- [x] 4.3 Mutation proofs: a date-only drag turns the wall-clock pin red; a 5-minute snap instead
      of the tier turns the resize pin red; `canResize` still excluding `time_block` turns the
      handles pin red
- [x] 4.4 Gates: the root vitest suite, the three typechecks, the full Playwright suite, the
      `.next-gate` production build, `openspec validate --specs`, the tracked-clean and stray-file
      checks, the `next-env.d.ts` check and the 002 baseline's byte-identity

## 5. Truth layer

- [x] 5.1 The delta: "Span interaction" (the instant drag, the tick-granular resize, the undo of
      the times), "Single-day bars" (the reversal of "Time blocks offer no resize handles"), "Week
      column layout" (the rowgroup and the empty state outside it) and "The tick tier is the grid
      and the zoom" (the tier as the drag and resize snap)
- [x] 5.2 Validate the change (`openspec validate timeline-wall-clock-interaction`), revert the
      truth file to its pre-change state, archive it and re-apply the `## Purpose` preamble by hand
- [x] 5.3 `openspec validate --specs` passes with the updated capability truth
- [x] 5.4 The multi-day span carve-out (the human's ruling of 2026-10-23,
      `ask_8308b58da10214a31fdaeace`): the timed-drag scenario states that a timed item spanning
      MULTIPLE DAYS shifts as a whole by whole days — its `plainDate` and `endsDate` move by the
      same number of days, so its length in days AND its time of day are unchanged — and that its
      exact times stay editable through the tier-granular edge handles
- [x] 5.5 The two date-level resize scenarios ("Edge resize edits the corresponding date",
      "Shrinking to one day clears the span end") are SCOPED to a DATE-LEVEL item, so the truth
      layer no longer contradicts this change's own "A timed span's edge resize is tick-granular"
