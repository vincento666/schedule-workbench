# 002 Human UAT

status: pass
performed: 2026-07-24, desktop, by Vincento against http://localhost:3210/prototype (HEAD f25e920 + width correction)

## Leg Verdicts

| Leg | Verdict | Notes |
| --- | --- | --- |
| Desktop pointer | PASS | 1:1 drag, 8px hysteresis, spring settle; invalid drop is a no-op; inspector follows |
| Real touch | PASS | No scroll conflicts |
| Keyboard-only | PASS | Single tab stop, visible focus, Space grab/commit, Escape cancel, focus follows committed node |
| Short drag recording | PASS | Lift + settle clean, no jitter |
| Visual / feel | PASS (after one correction) | Correction below |

## Corrections Applied During UAT

1. Node chips overflowed their day cells (first visual pass) → chips constrained to cell width
   with ellipsis (`matrix-layout.spec.ts`, commit 13f6bab).
2. Chips then read as too narrow to identify ("○ D…") → day columns widened 72px → 150px so
   fixture titles render untruncated; columns stay uniform and aligned across rows; truncation
   remains as the fallback for longer real-world titles (hover `title`, `aria-label`, and the
   drag overlay still reveal full text). Verified by the no-truncation e2e test and regenerated
   `screenshots/prototype-{light,dark}.png`.

## Reviewer Observation Points (accepted in UAT)

- No aria-live move announcer: accepted for the prototype; candidate for a later slice.
- Space grabs only the first node of a multi-node cell: accepted (fixtures are single-node; later slice).
- Grab state latches on Tab-out mid-grab: accepted (Escape cancels; harmless to data).
