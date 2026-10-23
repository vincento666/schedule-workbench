## Why

011.1 gave the timeline ONE continuous wall-clock axis over the visible week, but the interaction
on that axis was still **day-granular** — the gesture the Gantt exists for was missing:

- The **drop target resolved to a DATE**, not an instant: `resolveTimelineTarget` hit-tested
  `.timeline-day-col` and returned a day string (`web/app/prototype/workspace.tsx:124-138`), and the
  commit wrote only `plainDate` / `endsDate`. So "make this meeting start at 10:00 instead of
  09:30" was not available in this view at all.
- The **edge handles were day-granular** — `timelineResizeResult` took a `targetDay`
  (`web/app/prototype/workspace.tsx:846-867`) — and a **`time_block` had no handles at all**
  (`web/app/components/timeline-view.tsx:51-54`, and the capability truth's "Time blocks offer no
  resize handles").
- 011.1's axis carried a **tick tier** (1h / 30min / 15min, default 30min) as the undrawn snapping
  grid and the zoom, but nothing snapped to it: the grid existed only as a scale.

The human's ruling (2026-10-23, after the acceptance): **the snap step follows the currently
selected tier** — at the 1h tier a dragged block lands on a whole hour, at the 30min tier on a half
hour, at the 15min tier on a quarter hour.

## What Changes

- **The drop target becomes an INSTANT.** The pointer hit-test resolves a date AND a minute against
  the axis, never dnd-kit's stale `over` — the existing truth-layer rule ("the target is resolved by
  hit-testing the pointer against the axis, never from a stale drag-overlay state"), extended from a
  date to an instant.
- **挂钟拖拽 (the human's decision).** Dragging a timed item moves its start instant to follow the
  pointer, snapped to the current tier, and **the duration is preserved** — the end moves by the
  same delta.
- **A date-level item keeps its day-granularity drag** — it gains no time of day — and a multi-day
  span still **shifts as a whole**: both endpoints move by the same wall-clock delta, so its length
  in days AND its time of day are preserved.
- **The multi-day span's carve-out is stated in the truth layer.** The scenario "A timed item's
  drag follows the pointer on the wall clock" carried no span carve-out, so it contradicted the
  same file's "Whole-bar drag preserves span length". The human ruled on 2026-10-23 (questionnaire
  `ask_8308b58da10214a31fdaeace`): **a timed item that spans multiple days shifts as a whole, by
  whole days** — its `plainDate` and `endsDate` move by the same number of days, so its length in
  days AND its time of day are unchanged — and **its exact times stay editable through the
  tier-granular edge handles**. The delivered code already behaves that way: the wall-clock drag
  path declines any item carrying an `endsDate`, so the span falls back to the whole-span shift.
- **Edge resize becomes tick-granular for timed items, and `time_block`s GAIN handles.** A dragged
  edge moves along the wall clock, snapped to the tier, with a **minimum duration of one tier
  interval** and the model's own bounds respected: a same-day timed block stays inside its own day
  (a `time_block` may not carry `endsDate`; a same-day range requires `endsAt` after `startsAt`),
  and a timed span's start stays on its first day and its end on its last day.
- **The two date-level resize scenarios are SCOPED to a date-level item.** "Edge resize edits the
  corresponding date" and "Shrinking to one day clears the span end" read as if they governed every
  item's edge resize, which contradicts this change's own scenario "A timed span's edge resize is
  tick-granular" — a timed item's edge moves along the wall clock, snapped to the tier, and a timed
  span never shrinks to one day. Both scenarios now name the date-level item they govern, which is
  the delivered behaviour: an item that carries no time range keeps the day-granularity resize
  (`web/app/lib/timeline-layout.ts:386-397`).
- **The preview is the commit**: the one shared resize result drives both the drag preview and the
  drop — now in instants instead of dates.
- **Persistence and undo are unchanged**: every change persists across reload and is undoable, and
  the undo restores the dates AND the times.
- **The F-1 ARIA repair** (deferred from 011.1's trust audit, confirmed by the human on
  2026-10-23): `.timeline-body` becomes a `rowgroup` and the empty state moves OUT of it — a
  rowgroup holding no rows trips `aria-required-children`.
- The capability's truth changes accordingly: "Span interaction" is rewritten in instant terms, and
  TWO scenarios are reversed — "Time blocks offer no resize handles" and "Only task and milestone
  spans are resizable".

## Capabilities

### New Capabilities

None. `timeline-view` already exists — this change modifies it rather than creating a second one.

### Modified Capabilities

- `timeline-view`: the drop target resolves to an instant; a timed item's drag follows the pointer
  on the wall clock with its duration preserved; the edge resize is tick-granular and a
  `time_block` exposes edge handles; the rows live in a rowgroup with the empty state outside it.

## Impact

- Code: `web/app/lib/timeline-layout.ts` (the pointer → instant mapping, the tier-interval snap and
  the drag/resize results — the pure logic, unit-pinned), `web/app/components/timeline-view.tsx`
  (the handles on timed blocks, the left handle on a timed item, the tier projection, the rowgroup
  and the empty state), `web/app/prototype/workspace.tsx` (the instant resolution, the shared
  resize result, the wall-clock drag).
- Tests: `tests/web/timeline-layout.test.ts` (the new pure-logic pins),
  `web/e2e/timeline-view.spec.ts` (the wall-clock drag, the timed block's handles and its tier
  snap, the day-granularity drag of a date-level item, the span's whole-span shift, the rowgroup
  and the empty state).
- Truth layer: `openspec/specs/timeline-view/spec.md` — updated through this change's archive.
- Not touched: the schema (no `schemaVersion` bump), the item model, the wall-clock predicates,
  the week-start rule, the matrix, the month grid, the table view, the week agenda (it owns its own
  06:00–24:00 axis and its own 30-minute snap), the 002 baseline PNGs, and `docs/prd/`.
