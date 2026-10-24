## Why

The truth layer's date-level edge-resize scenario names a case the product does not have. The
scenario "A date-level item's edge resize edits the corresponding date" says "**WHEN** a user drags
the left edge handle of a DATE-LEVEL item", but a **single-day** date-level item has NO left handle
at all — `hasLeftHandle` is a span or a timed item (`web/app/components/timeline-view.tsx:76-78`).
Only a date-level **span** does.

The wording is imprecise, not false (the scenario is simply unsatisfiable for a single-day item),
but a reader cannot tell which case the scenario covers, and the truth layer is the place where a
future change reads what the product promises. The finding was recorded by 011.2's Reviewer
(`loop/TODO.md`, "Truth-layer wording for an item that has only one edge handle") and is claimed by
the verification-hygiene change unit, unit VH.1.5.

## What Changes

- The scenario is renamed to name the case it governs: **"A date-level span's edge resize edits the
  corresponding date"**, and its WHEN line reads "the left edge handle of a DATE-LEVEL **SPAN**".
- The scenario gains ONE clarifying bullet: a SINGLE-DAY date-level item has no left edge handle at
  all — only its right edge is draggable.
- **No scenario's meaning changes.** Every other scenario of "Span interaction" is carried over
  byte-for-byte, and no scenario is weakened or deleted. The product's behavior does not change —
  the delivered code already matches the corrected wording.

## Capabilities

### New Capabilities

None. `timeline-view` already exists — this change corrects its wording rather than creating a
second capability.

### Modified Capabilities

- `timeline-view`: "Span interaction" — the date-level edge-resize scenario is scoped to the
  DATE-LEVEL SPAN case and states that a single-day date-level item has no left edge handle.

## Impact

- Truth layer: `openspec/specs/timeline-view/spec.md` — updated through this change's archive
  (the house's archive route: the truth file is reverted to its pre-change state first, the change
  is archived, and the `## Purpose` preamble is re-pasted by hand if the tool drops it).
- Product code: **none**. The delivered behavior already matches the corrected wording — the left
  handle exists only for a span or a timed item, and a date-level item's resize stays
  day-granular.
- Tests: none in this change — the e2e pins that cover the timeline's edges live in the same unit's
  evidence work, not in the truth-layer delta.
- Not touched: the schema, the item model, the wall-clock predicates, the week-start rule, the
  matrix, the month grid, the table view, the week agenda, the 002 baseline PNGs, and `docs/prd/`.
