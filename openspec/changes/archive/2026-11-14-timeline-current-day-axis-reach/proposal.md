## Why

The truth layer said the view opens scrolled so the current day starts at the RIGHT EDGE of the
fixed label column, with no qualification. That promise is **unsatisfiable on the last day of the
visible week**: the axis is then already at its maximum scroll, 156 CSS pixels short of the
current day's start, so the current day can only be the LAST visible segment. The product is not
wrong — it scrolls exactly as far as the axis can reach — but the truth layer described a position
the axis cannot always take. The human's 2026-10-26 ruling reads the promise as "as far as the axis
can reach", and this change carries that reading into the truth layer.

## What Changes

- **`timeline-view` — the requirement "Week column layout"**, scenario "The axis scrolls
  horizontally": the bullet that says the view opens on the current day gains the qualifier **as
  far as the axis can reach**, and the scenario gains ONE bullet for the clamped day — on the last
  day of the visible week the axis is at its maximum scroll and the current day is the **LAST**
  visible segment.
- **No truth scenario is weakened or deleted.** The requirement's own text and its other five
  scenarios are carried over byte-for-byte, and the scenario that changes only GAINS the clamped
  day's behaviour — the promise it already made on every reachable day still holds there.
- **No product change.** The product already scrolls as far as the axis can; this change makes the
  truth layer say so.

## Capabilities

### New Capabilities

None. `timeline-view` already exists — this change corrects one scenario of one of its
requirements.

### Modified Capabilities

- `timeline-view`: "Week column layout" — the scenario "The axis scrolls horizontally" states that
  the current day opens at the right edge of the fixed label column as far as the axis can reach,
  and that on the last day of the visible week the axis is at its maximum scroll and the current day
  is the last visible segment.

## Impact

- Truth layer: `openspec/specs/timeline-view/spec.md` — updated through this change's archive (the
  house's archive route: the truth file is reverted to its pre-change state first, the change is
  archived, and the `## Purpose` preamble is re-pasted by hand if the tool drops it).
- Product code: none. The axis already scrolls as far as it can.
- Not changed: the axis's geometry (the 120px label column, the seven equal day segments, the 8px
  tier grid), the bar floor, the edge handles, the drag, the resize, the tier, the other five
  scenarios of the requirement, the other requirements of the capability, the 002 baseline PNGs, and
  `docs/prd/`.
