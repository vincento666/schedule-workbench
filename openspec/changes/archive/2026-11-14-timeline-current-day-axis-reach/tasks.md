## 1. The delta

- [x] 1.1 Carry the whole "Week column layout" requirement into the delta
      (`## MODIFIED Requirements`), with every scenario byte-identical except "The axis scrolls
      horizontally"
- [x] 1.2 Give that scenario the ruled reading — the current day opens at the RIGHT EDGE of the
      fixed label column AS FAR AS THE AXIS CAN REACH — and ONE bullet for the clamped day: on the
      last day of the visible week the axis is at its maximum scroll and the current day is the
      LAST visible segment
- [x] 1.3 Leave every other requirement, scenario and the `## Purpose` preamble untouched

## 2. The archive

- [x] 2.1 Validate the change (`openspec validate timeline-current-day-axis-reach`)
- [x] 2.2 The truth file is in its pre-change state, so the archive applies the delta cleanly
- [x] 2.3 Archive the change and re-paste the `## Purpose` preamble by hand if the tool drops it
- [x] 2.4 `openspec validate --specs` passes with the corrected capability truth

## 3. Proof

- [x] 3.1 The truth file's diff against its pre-change state is EXACTLY the intended change — the
      carried-over requirement is byte-identical and no scenario is weakened or deleted
- [x] 3.2 The truth layer's promise is unchanged on every day the axis can reach: the product
      already scrolls as far as it can, and this change only says so
