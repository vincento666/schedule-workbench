## Why

The truth layer did not say what the settings surface does with TWO fields, what the timeline's
empty scrollport offers a keyboard user, or what the tier control does right after a drag. VH.2
fixed three recorded defects, and each fix changed a promise the truth layer should state: the two
settings fields SHARED one error element, so a successful commit of one cleared the other field's
error; the timeline's EMPTY scrollport was never scanned and was not reachable by keyboard; and the
tier control's FIRST click after a drag was swallowed, so the second one switched the tier. The
truth layer's promise for a refused week start is NOT changed — the product already honoured it.

## What Changes

- **`workspace-settings` — the requirement "The settings surface edits workspace configuration"**
  gains one bullet on EACH of its two inline-error scenarios: the error belongs to the rejected
  FIELD, and a successful commit of another field does not clear it. The requirement's own text and
  its other three scenarios are carried over byte-for-byte.
- **`timeline-view` — a NEW requirement "The timeline's scrollport is keyboard-reachable"**: the
  scrollport is focusable, so a keyboard user can reach and scroll it, and the timeline leaves no
  scrollable region without keyboard access.
- **`timeline-view` — the requirement "The tick tier is the grid and the zoom"** gains ONE
  scenario: the tier control answers the FIRST activation after a drag, and no second activation
  is needed. The requirement's own text and its four existing scenarios are carried over
  byte-for-byte.
- **No truth scenario is weakened or deleted.** The truth layer's promise for a refused week start
  — "the control shows the last committed value" — is NOT changed by this proposal: the product
  already honoured it, and this unit's reproduction REFUTED the doubt that it did not.

## Capabilities

### New Capabilities

None. `workspace-settings` and `timeline-view` already exist — this change adds to their promises
rather than creating a second capability.

### Modified Capabilities

- `workspace-settings`: "The settings surface edits workspace configuration" — each field's inline
  error is that field's own, and a successful commit of another field does not clear it.
- `timeline-view`: "The tick tier is the grid and the zoom" — the tier control answers the first
  activation after a drag.

## Impact

- Truth layer: `openspec/specs/workspace-settings/spec.md` and
  `openspec/specs/timeline-view/spec.md` — updated through this change's archive (the house's
  archive route: the truth files are reverted to their pre-change state first, the change is
  archived, and the `## Purpose` preamble is re-pasted by hand if the tool drops it).
- Product code: `web/app/components/settings-popover.tsx`, `web/app/components/timeline-view.tsx`
  and `web/app/lib/week-start.ts` — the three fixes this unit made, in the same change unit.
- Not changed: the truth layer's promise for a refused week start, the settings surface's two
  settings, the week-start rule, the item model, the schema, the timeline's edges, the 002 baseline
  PNGs, and `docs/prd/`.
