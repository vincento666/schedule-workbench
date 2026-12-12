## Why

A workbench that plans for ONE person cannot grow into one that plans for a team without a
migration: the members and the "who is this for" pointer have to be in the data model BEFORE the
first person is added, or every later unit that needs them has to invent a way to carry them.

The PRD's §6 model increment is exactly that: an optional `members[]` on the workspace and an
optional `assigneeId` on the item, both additive, both with `schemaVersion` staying 1. This change
carries that model into the truth layer, together with the ONE rule that keeps it honest — the
dimension is turned on by an explicit action and by nothing else, and once it is on, `role` and
`agent` are stored and never consulted.

## What Changes

- **`workspace-settings` — the requirement "The team dimension is modelled, not enforced"** is
  ADDED, with its scenarios:
  - **"A workspace that never turned the dimension on is not written to"** — opening a workspace
    writes nothing: no member, no seeded stage, no file change.
  - **"The dimension turns on in one pass"** — the ONE explicit action on the settings surface
    writes the first member (the name the user typed) and the four default stages together.
  - **"The seed is idempotent"** — a second seed adds no duplicate; a renamed, recoloured or
    reordered default keeps its own values; a default the user deleted is not resurrected while any
    of the four default ids remains.
  - **"A member id is unique"** — two members may not share an id, and the rejected write leaves
    the list unchanged.
  - **"A dangling assignee is rejected"** — an `assigneeId` that names no member is rejected and
    the record is unchanged on disk.
  - **"An item without an assignee renders as before"** — every view renders an item that carries
    no `assigneeId` exactly as it did before the team dimension existed.
  - **"Removing the last member turns the dimension off"** — the workspace carries no `members`
    field again, and the seeded stages are left alone.
  - **"Nothing is enforced"** — `role` and `agent` are stored and never consulted; there is no
    login, no session, no auth middleware and no cross-device sync.
- **No truth scenario is weakened or deleted.** Every requirement the capability carried before
  this change is still there, byte for byte; the team dimension is ADDED beside them.
- **The stage seed's delete-all path is WAIVED, not met.** When the user deletes ALL FOUR default
  stages, turns the dimension off and turns it on again, the seed writes the four defaults again —
  nothing inside the accepted scope can avoid it, because "off" and "never on" are the same state
  and the audit trail is item-scoped. The human's ruling of 2026-12-10 records it as WAIVED, and
  the scenario above is worded so that it claims only what still holds.

## Capabilities

### New Capabilities

None. `workspace-settings` already exists — this change adds the delivered behaviour to it
rather than creating a second one.

### Modified Capabilities

- `workspace-settings`: the team dimension is modelled — an optional `members[]` on the workspace
  and an optional `assigneeId` on the item — turned on by ONE explicit action on the settings
  surface, seeded idempotently, removable, and enforced by nothing at all.

## Impact

- Truth layer: `openspec/specs/workspace-settings/spec.md` — updated through this change's
  archive (the house's archive route: the truth file is reverted to its pre-change state first,
  the change is archived, and the `## Purpose` preamble is re-pasted by hand if the tool drops it).
- Product code: `packages/core/src/domain/workspace.ts` (the optional `members[]` with its member
  type and role enum), `packages/core/src/domain/stage.ts` (the four default stages and the
  idempotent seed), `packages/core/src/domain/item.ts` (the optional `assigneeId`),
  `packages/core/src/application/schedule-service.ts` (the turn-on, the member management, the
  referential rule inside the single item write funnel),
  `web/app/api/workspace/route.ts` (the one extra field on the existing route),
  `web/app/api/items/[id]/route.ts` (the `assigneeId` is carried forward by every other write),
  `web/app/actions.ts` and `web/app/adapters/http-adapter.ts` (the seam),
  `web/app/components/settings-popover.tsx` and `web/app/prototype/workspace.tsx` (the control),
  `web/app/lib/strings.ts` (the zh-CN strings).
- Tests: `web/e2e/team-dimension.spec.ts`, `tests/core/team-dimension.test.ts`,
  `tests/harness/team-dimension-not-enforced.test.ts`,
  `tests/harness/team-dimension-truth-layer.test.ts`.
- Not changed: the `schemaVersion`, the item model's existing fields, how an item without an
  `assigneeId` renders, the stage CRUD, the settings surface's existing fields, the 002 baseline
  PNGs, and `docs/prd/`.
