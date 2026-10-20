# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 6 (008 Consistency & Integrity) under
  `specs/008-consistency-and-integrity/spec.md` (accepted 2026-10-17, Direction 1 only). State:
  **all four units BUILT and Checker-verified; the Goal Gate has NOT closed** — acceptance item 4
  (the `nested-interactive` a11y finding) is deliberately unmet, so the Goal predicate cannot close
  on it, and the human call on that item is outstanding.
- Delivered (commits on `main`, nothing pushed): 008.1 gate write-isolation (`646c036` — screenshot
  capture out of the default suite, `distdir-guard.mjs` keeping `next-env.d.ts`/`tsconfig.json`
  clean, restore moved to the end of the build); 008.3 as a HALF-UNIT (`aad5039` — the month
  calendar's out-of-month contrast fixed, the `nested-interactive` finding measured and left open);
  008.4 month-boundary + matrix render-edge e2e pins (`059526b` — dates read out of the rendered
  grid, so the pins survive the calendar moving); 008.2 timeline `weekStart` consistency (`4c09a5a` —
  the timeline now follows the workspace's week start, with Sunday counterparts of the 007
  span-geometry pins). The OpenSpec capability-truth layer is live and carrying the 008.2 change
  (`c7343d3`, archived as `2026-10-20-timeline-week-start`).
- Slice gate re-run 2026-10-20: root vitest 203/203, typecheck ×3 exit 0, playwright 270/270 (2.9m),
  `build:gate` OK, working tree identical to the pre-gate baseline. 3210 dev server (PID 53795) and
  `.local-data/default-workspace` untouched; 3211 free afterwards.
- Reviewer trust audit 2026-10-20: verdict TRUSTWORTHY WITH CORRECTIONS. The records matched the
  artifacts on every count it could recompute; the corrections it asked for (the half-unit wording
  for 008.3, the a11y entry's stale "Unproven" comment, the fingerprint wording, the `base` pointer,
  this checkpoint, the OpenSpec truth layer's week-start-dependent scenario) have been applied.
- Open, deliberately: the `nested-interactive` a11y finding (008 acceptance item 4) — the measured
  `role` override removes the violation but costs the chip its accessible name and its drag
  announcement, so it was reverted and the entry kept. This is a product call, not an engineering
  one.
- Open, deliberately: the matrix's four-week data range is still Monday-anchored
  (`web/app/api/state/route.ts`), so under a `sunday` workspace the matrix's week columns still
  start on Monday. The accepted 008.2 scope names the month grid, the week agenda and the timeline
  only, and the matrix is a date range rather than a week view.
- Carried-forward open points (unchanged from 007): the rollover panel shows a spanning overdue
  item's start date rather than its range; the FilePanel inspector rail could intercept
  view-switcher clicks (not reproducible at the tested 1280×800).
- Deferred engineering candidates (unchanged): timeline-layout.ts module split (span.ts), applyMove
  options-object param refactor, TimelineBar/SpanBar markup dedup, plainDate/date naming alignment,
  the duplicated `"monday" | "sunday"` unions (now in four places), plus the 006 carry-over list.
- Process notes: fingerprints are handoff-carried and are not written into the evidence file — the
  Checker's independent recomputation disagreed with the Builder's, so a recorded fingerprint is not
  evidence; and `cmd | tail && echo OK` takes tail's exit code — gate commands get an explicit
  `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`.
- Next: the Goal Gate decision for 008 — the Reviewer audit is done, the Checker evidence is in
  `specs/008-consistency-and-integrity/tasks.md`, and what remains is the human call on
  `nested-interactive` (keep it open, or authorize the accessible-name trade-off) plus the explicit
  acceptance of the Monday-anchored matrix range. After that, the Product Re-entry Review for the
  next slice.

Replace this checkpoint rather than appending a progress log.
