## 1. The delta

- [x] 1.1 Carry the whole "Span interaction" requirement into the delta
      (`## MODIFIED Requirements`), with its eight existing scenarios byte-identical
- [x] 1.2 Add "A timed bar's whole-bar drag shows a landing ghost" — the ghost, its VISIBLE
      `HH:mm–HH:mm` label, the preview-equals-commit resolution (never a stale drag-overlay
      state), the ghost-is-not-a-bar rule, its lifetime and the no-write rule
- [x] 1.3 Add "The landing ghost covers the timed bars only" — a date-level bar gets no timed
      landing ghost, and a timed span's ghost shows the landing day while its label keeps the
      span's own time range
- [x] 1.4 Leave every other requirement, scenario and the `## Purpose` preamble untouched

## 2. The archive

- [x] 2.1 Validate the change (`openspec validate timeline-landing-ghost`)
- [x] 2.2 The truth file is in its pre-change state, so the archive applies the delta cleanly
- [x] 2.3 Archive the change and re-paste the `## Purpose` preamble by hand if the tool drops it
- [x] 2.4 `openspec validate --specs` passes with the corrected capability truth

## 3. Proof

- [x] 3.1 The truth file's diff against its pre-change state is EXACTLY the intended change —
      the carried-over requirement is byte-identical and no scenario is weakened or deleted
- [x] 3.2 The ghost's promise is the drop's own promise: the e2e pins read the ghost's label,
      drop, and assert the committed times equal the label
