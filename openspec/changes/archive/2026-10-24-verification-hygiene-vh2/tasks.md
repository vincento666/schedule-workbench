## 1. The delta

- [x] 1.1 Carry the whole "The settings surface edits workspace configuration" requirement into the
      delta (`## MODIFIED Requirements`), with every scenario byte-identical except the two
      inline-error scenarios, which each gain ONE bullet
- [x] 1.2 Carry the whole "The tick tier is the grid and the zoom" requirement into the delta
      (`## MODIFIED Requirements`), with every scenario byte-identical except the new one
- [x] 1.3 Add the new requirement "The timeline's scrollport is keyboard-reachable"
      (`## ADDED Requirements`) — the scrollport is focusable and the timeline leaves no scrollable
      region without keyboard access
- [x] 1.4 Leave every other requirement, scenario and the `## Purpose` preamble untouched

## 2. The archive

- [x] 2.1 Validate the change (`openspec validate 2026-10-24-verification-hygiene-vh2`)
- [x] 2.2 The truth files are in their pre-change state, so the archive applies the delta cleanly
- [x] 2.3 Archive the change and re-paste the `## Purpose` preamble by hand if the tool drops it
- [x] 2.4 `openspec validate --specs` passes with the corrected capability truth

## 3. Proof

- [x] 3.1 Each truth file's diff against its pre-change state is EXACTLY the intended change — the
      carried-over requirements are byte-identical and no scenario is weakened or deleted
- [x] 3.2 The truth layer's promise for a refused week start ("the control shows the last
      committed value") is unchanged: the product already honoured it, and this unit's reproduction
      refuted the doubt that it did not
