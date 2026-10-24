## 1. The delta

- [x] 1.1 Carry the whole "Span interaction" requirement block into the delta
      (`## MODIFIED Requirements`), with every scenario byte-identical except the one being
      corrected
- [x] 1.2 Rename the scenario to "A date-level span's edge resize edits the corresponding date" and
      name the DATE-LEVEL SPAN in its WHEN line
- [x] 1.3 Add the clarifying bullet: a SINGLE-DAY date-level item has no left edge handle at all —
      only its right edge is draggable
- [x] 1.4 Leave every other scenario — and the requirement's own text — untouched

## 2. The archive

- [x] 2.1 Validate the change (`openspec validate verification-hygiene-vh1`)
- [x] 2.2 The truth file is in its pre-change state, so the archive applies the delta cleanly
- [x] 2.3 Archive the change and re-paste the `## Purpose` preamble by hand if the tool drops it
- [x] 2.4 `openspec validate --specs` passes with the corrected capability truth

## 3. Proof

- [x] 3.1 The truth file's diff against its pre-change state is EXACTLY the corrected scenario —
      the other requirements and the `## Purpose` preamble are byte-identical
- [x] 3.2 No product source changed: the delivered code already matches the corrected wording
