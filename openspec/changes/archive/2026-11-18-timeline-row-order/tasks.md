## 1. The delta

- [x] 1.1 Carry the whole "Week column layout" requirement into the delta
      (`## MODIFIED Requirements`), with its six existing scenarios byte-identical
- [x] 1.2 EXTEND "Row ordering" — the derived order (`plainDate`, then `startsAt`) stays the
      promise for every week the user has not rearranged; the user's order is added beside it
- [x] 1.3 Add "Only a manual gesture reorders the rows" — an inspector edit, an edge resize and
      an undo change a start time and move no row
- [x] 1.4 Add "A block drag's vertical component moves the row" — the two-axis drag, the rows
      between shifting, and the 8 CSS pixel threshold (a displacement of exactly 8 pixels does
      not move the row)
- [x] 1.5 Add "The row title reorders without touching the time" — the explicit gesture
- [x] 1.6 Add "The row order persists" — the reload, the ONE optional item field, no
      `schemaVersion` bump, no migration, and the old workspace that keeps the derived order
- [x] 1.7 Add "A rank belongs to the week it was made in" — the first reorder materializes that
      week only, the rank carries the week and the position, and a cross-week item is un-ranked
      in its new week
- [x] 1.8 Add "No other surface's order changes" — the table view, the week agenda and the
      month grid
- [x] 1.9 Carry the whole "Span interaction" requirement into the delta with its ten existing
      scenarios byte-identical, and add "The landing ghost shows the landing row"
- [x] 1.10 Leave every other requirement, scenario and the `## Purpose` preamble untouched

## 2. The archive

- [x] 2.1 Validate the change (`openspec validate timeline-row-order`)
- [x] 2.2 The truth file is in its pre-change state, so the archive applies the delta cleanly
- [x] 2.3 Archive the change and re-paste the `## Purpose` preamble by hand if the tool drops it
- [x] 2.4 `openspec validate --specs` passes with the corrected capability truth

## 3. Proof

- [x] 3.1 The truth file's diff against its pre-change state is EXACTLY the intended change —
      the two carried-over requirements keep every existing scenario, one scenario is extended
      and the rest are added
- [x] 3.2 The truth layer's promises are pinned by the unit's e2e pins, each proven red by a
      recorded, reverted mutation
