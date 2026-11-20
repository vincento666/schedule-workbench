## Why

The timeline's row order was DERIVED from the time: `timelineRows` sorted by `plainDate`, then by
`startsAt`, so **any** change of a start time re-sorted the rows. The human reported exactly that on
2026-10-24 ("调整开始时间后,开始时间更前的不应该自动排在更前面,应该只有人为拖动可以改变活动的前后
顺序") — moving a start time silently moved the row, and there was no way to ARRANGE the rows: the
order was a function of the times, so a deliberate arrangement could not be expressed, let alone
kept.

This change carries the human's ruling into the truth layer: the row order becomes **user-controlled
and persisted**. Only a manual gesture reorders; the arrangement survives a reload; and the rank
belongs to the week it was made in — because a timed block may span several weeks, so the order
that can be expressed is the order of the week on screen.

## What Changes

- **`timeline-view` — the requirement "Week column layout"** gains SIX scenarios and ONE extended
  scenario:
  - **"Row ordering"** is EXTENDED, not weakened: the derived order (`plainDate`, then `startsAt`)
    remains the promise for every week the user has NOT rearranged, and the new clause states the
    user's order for a week they have.
  - **"Only a manual gesture reorders the rows"** — an inspector edit, an edge resize and an undo
    change a start time, and none of them moves a row.
  - **"A block drag's vertical component moves the row"** — the drag is two-axis: the vertical
    component moves the block into another row (it takes that row's position and the rows between
    shift), the horizontal component still moves the block in time, and a vertical displacement of
    **at most 8 CSS pixels** changes the time alone — 8 pixels is the threshold, and a displacement
    of exactly 8 pixels does not move the row.
  - **"The row title reorders without touching the time"** — the explicit gesture on a row's title.
  - **"The row order persists"** — a reload shows the same order; the order lives in ONE optional
    field on the item, next to the item's other optional fields, with **no `schemaVersion` bump and
    no migration**; a workspace whose items carry no such field keeps the derived order and has
    nothing written until the user rearranges it.
  - **"A rank belongs to the week it was made in"** — the first manual reorder materializes THAT
    week only, the rank records the week as well as the position, and an item that changes week by
    another route is un-ranked in its new week and joins it by the derived order among that week's
    un-ranked items.
  - **"No other surface's order changes"** — the table view, the week agenda and the month grid keep
    their own ordering.
- **`timeline-view` — the requirement "Span interaction"** gains ONE scenario:
  - **"The landing ghost shows the landing row"** — while the drag's vertical component is active the
    011.3 ghost shows the ROW the bar would take, and it keeps showing the landing time.
- **No truth scenario is weakened or deleted.** The two requirements are carried over with every
  existing scenario byte-identical, except the one EXTENSION above (the derived-order promise is
  kept, and the user's order is added beside it).
- **No new copy, no new view and no new dependency.** The rank is a field on the item, and the
  reorder gestures are the existing drag surfaces.

## Capabilities

### New Capabilities

None. `timeline-view` already exists — this change adds the delivered behaviour to two of its
requirements.

### Modified Capabilities

- `timeline-view`: "Week column layout" — the rows of a week the user has rearranged keep the order
  the user arranged; only a manual gesture reorders; the order persists across a reload in one
  optional item field (no `schemaVersion` bump, no migration); a rank belongs to the week it was made
  in; and no other surface's order changes.
- `timeline-view`: "Span interaction" — the landing ghost shows the landing row while the drag's
  vertical component is active, and keeps showing the landing time.

## Impact

- Truth layer: `openspec/specs/timeline-view/spec.md` — updated through this change's archive (the
  house's archive route: the truth file is reverted to its pre-change state first, the change is
  archived, and the `## Purpose` preamble is re-pasted by hand if the tool drops it).
- Product code: `packages/core/src/domain/item.ts` (the ONE optional item field and its input-schema
  entry), `packages/core/src/timeline-rank.ts` (the rank's codec — the week AND the position),
  `web/app/lib/timeline-layout.ts` (the rank-aware row derivation and the 8-pixel threshold),
  `web/app/components/timeline-view.tsx` (the row-title reorder surface, the row's identity, the
  landing row of the ghost), `web/app/prototype/workspace.tsx` (the landing-row resolution, the
  reorder commit, the undo entry), `web/app/api/items/[id]/route.ts` (the field is carried forward
  by every other write), `web/app/adapters/http-adapter.ts` (one item's writes are serialized, so a
  gesture that starts right after a reorder cannot lose the rank).
- Tests: `web/e2e/timeline-view.spec.ts` — nine pins.
- Not changed: the item model's existing fields, any other persisted value, the `schemaVersion`, the
  table view's / week agenda's / month grid's ordering, 011.3's landing-TIME behavior, the axis's
  ticks, the 16px bar floor, the resize handles, the 002 baseline PNGs, and `docs/prd/`.
