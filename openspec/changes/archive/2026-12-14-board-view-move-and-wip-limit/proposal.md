## Why

013.1 delivered a board that can only be READ. A board a team lead cannot act on is a report, not a
workbench: the PRD's §5-T2 asks for the card to be moved between columns, with columns reordered
through the stage surface the repository already owns, and for the column header's WIP hint to have
a limit behind it when the team sets one.

The write it needs already exists. `PUT /api/items/[id]` is read-modify-write and carries every
field it does not mention forward, so a move is ONE field on the EXISTING route — no new route, no
new funnel, and nothing that bypasses `putItem`. The limit is ONE optional field on the stage, and
the stage array's existing add / rename / recolour / move / delete surface already knows how to
edit a stage.

This change carries that into the truth layer. It touches the SAME `board-view` capability, it
renames the two requirements whose own wording asserted "no write path" and "no limit", and it
deletes no scenario and weakens none: every scenario that still describes delivered behaviour is
carried over verbatim.

## What Changes

- **The move**, in ONE new requirement — "A card moves through the existing item route, writing only
  its stage": the pointer gesture and the keyboard equivalent, the landing resolved against the LIVE
  DOM by one shared resolution, ONLY `stageId` written, and the item funnel's existing rules (an
  `actor: "ai"` write under `manual_each` still lands as a pending proposal; a dangling
  `assigneeId` is still rejected).
- **The column order**, in ONE new requirement — "Column order changes only through the existing
  stage reorder": the board adds no ordering mechanism, and a reorder changes the workspace's own
  stage array through the existing service call.
- **The WIP limit**, in ONE new requirement — "The WIP limit is one optional stage field": a
  positive integer, `schemaVersion` still 1, no migration, an absent field meaning "no limit" and
  rendering exactly as 013.1 rendered, set and cleared from the EXISTING 阶段 surface, surviving
  every stage path, and emphasising only a column whose count EXCEEDS its limit.
- **Two renames, each with its body re-stated** — the two requirements whose own names asserted that
  the board opens no write path and that no limit exists:
  - `The board is a first-class view and it opens no write path` →
    **`The board is a first-class view, and reading it opens no write path`**. The view-switcher,
    absent-DOM and `sw.view` scenarios are carried over verbatim, and so is "Reading the board writes
    nothing". What changes is the headline: the board's ONE write is the move, specified above.
  - `The column header shows the count, and nothing is enforced` →
    **`The column header shows the count, and the board enforces nothing`**. The count scenario and
    the role/agent scenario are carried over verbatim; the old "no limit and no emphasis" scenario is
    replaced by the two scenarios that are true now (an over-limit column is emphasised, and a
    column without a limit is not), and "enforces nothing" is made explicit: no card is hidden,
    filtered or blocked by a limit.
- **No weakened scenario and no dropped claim.** Nothing is removed from the capability; the two
  renames keep every scenario that still describes delivered behaviour, byte for byte.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `board-view`: the move, the column reorder being the stage surface's own, and the ONE optional
  `wipLimit` stage field with its emphasis — plus the two renamed requirements above.

## Impact

- Truth layer: `openspec/specs/board-view/spec.md` — MODIFIED through this change's archive (the
  house's archive route: the change is archived and the truth file is written from the delta).
- Product code: `packages/core/src/domain/stage.ts` (the one optional field),
  `packages/core/src/application/schedule-service.ts` (`addStage` carries the field forward on a
  replace and accepts it explicitly; `setStageWipLimit` sets and clears it),
  `web/app/api/stages/route.ts` and `web/app/api/stages/[id]/route.ts` (the existing stage routes,
  one more body shape each), `web/app/lib/board-view.ts` (the derived over-limit flag and the ONE
  landing resolution), `web/app/components/board-view.tsx` (the gesture, the keyboard equivalent and
  the emphasis), `web/app/components/stage-manager.tsx` (the limit field),
  `web/app/prototype/workspace.tsx` (the move through the existing item write), `web/app/lib/strings.ts`
  and `web/app/globals.css`.
- No item schema change, no `schemaVersion` bump, no migration, no new route, no second item-write
  path, and the locked 002 baseline is untouched.
