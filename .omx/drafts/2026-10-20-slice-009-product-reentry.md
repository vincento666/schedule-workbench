# Slice 009 Product Re-entry Review (DRAFT — not a canonical contract)

date: 2026-10-20
status: direction selected — **Direction 1 (consistency completion and debt, no new product
surface)**, user 2026-10-20. The contract draft is at
`specs/009-view-consistency-completion/spec.md` (status: proposed — awaiting human acceptance).
Draft only: no canonical issue, PR, merge or product change until the Contract Gate passes.

## Closed Milestone Evidence

- Slice 6 (008 Consistency & Integrity) closed 2026-10-20 at `b877d18` + the decision commit, on
  `main`, **not pushed**. Goal Gate: **SATISFIED with one item WAIVED by the human** — the
  `nested-interactive` a11y entry stays open by decision, so 008 closes as an accessibility
  half-delivery; every other Goal predicate item is met.
- Slice gate re-run 2026-10-20: root vitest 203/203, typecheck ×3 exit 0, playwright 270/270
  (2.7m), `build:gate` OK, `git status --porcelain` empty after the gate, `next-env.d.ts` still
  importing `./.next/dev`. 3210 dev server (PID 53795) and `.local-data/default-workspace` never
  touched; 3211 free afterwards.
- Delivered across 008: 008.1 gate write-isolation (`646c036` — screenshot capture out of the
  default suite, `distdir-guard.mjs` keeping the tracked build files clean); 008.3 the month
  calendar's out-of-month contrast fix (`aad5039`); 008.4 the month-boundary and matrix render-edge
  e2e pins, with their dates read out of the rendered grid so they survive the calendar moving
  (`059526b`); 008.2 the timeline now honors the workspace's `weekStart`, with Sunday counterparts
  of the 007 span-geometry pins (`4c09a5a`).
- The OpenSpec capability-truth layer is **live**, not inert: `openspec/specs/timeline-view/spec.md`
  carries the current truth and the 008.2 change is archived as
  `openspec/changes/archive/2026-10-20-timeline-week-start/`.

## Product Re-entry Inputs

- **The PRD is a historical source and no longer exists on this machine.** It was the accepted
  product truth for slices 001–007 and is cited by those specs, but it was never maintained after
  the bootstrap slices (human statement, 2026-10-17) and is gone. The current product intent is the
  accepted slice specs plus the recorded decisions. Re-reading the PRD would be a deliberate act,
  not an assumption — and any candidate that depends on it (see Candidate D) needs the human to
  re-confirm intent before it can be contracted.
- The 008 Product Re-entry Review (`.omx/drafts/2026-10-15-slice-008-product-reentry.md`) recorded
  what PRD §12 named and what was never picked up: cross-view 搜索筛选 (delivered as a table-view
  chrome only), 虚拟化 (never started), 移动议程 (never started, and explicitly frozen by every
  slice), 可访问性 (largely delivered, with the two deferred items), DST/时区 (partial — the field
  exists, the views do not use it).
- Open points carried forward from 007 (spec gaps, not defects): the rollover panel shows a
  spanning overdue item's start date rather than its range; the FilePanel inspector rail could
  intercept view-switcher clicks (not reproducible at the tested 1280×800).
- Deferred engineering candidates (unchanged through 008): `timeline-layout.ts` module split
  (`span.ts`), `applyMove` options-object parameter refactor, `TimelineBar`/`TimelineSpanBar` markup
  dedup, `plainDate`/`date` naming alignment, and the `"monday" | "sunday"` union now duplicated in
  four places (`timeline-layout.ts`, `actions.ts`, `month-calendar.tsx`, `week-agenda.tsx`) while the
  core schema is the real source.
- The human's two 008 Goal Gate decisions (2026-10-20) are inputs to this review, not decisions
  about 009: the `nested-interactive` a11y finding stays suspended, and the matrix's four-week
  range was explicitly **scheduled** rather than accepted as out of scope.

## Candidate A — the matrix's four-week data range must follow `weekStart` (human-scheduled)

- Observation: `web/app/api/state/route.ts:44` computes `rangeStart` from a hardcoded `getMonday(today)`
  and returns `rangeStart … rangeEnd` (today + 27 days) to every client. The matrix renders those
  28 days as four week columns, so under `weekStart: "sunday"` the matrix's week columns still
  start on Monday while the month grid, the week agenda and the timeline all start on Sunday. This
  is the last cross-view disagreement the 008.2 work left behind, and the human scheduled it here
  on 2026-10-20.
- Severity: latent but real. There is still no write path for `weekStart` (`api/state` and
  `api/seed-fixtures` both write `"monday"`), so today only a directly edited or imported workspace
  file can produce a Sunday workspace — the inconsistency is reachable, just not through the UI.
- Scope that would be needed: the range start must follow the workspace's `weekStart`; the matrix's
  column headers and its weekend/weekday styling must agree with the new first day; the existing
  006 matrix pins must stay green under `monday` and gain `sunday` counterparts, on the same
  column-count principle the 008.2 geometry pins were fixed to use. A `weekStart` settings UI stays
  out of scope, and no schema change is needed — the field is already first-class.
- Risk: low-to-moderate. It touches an API route and the matrix geometry, so the 002 baseline PNG
  (locked 2026-07-24, a Monday workspace) must not move — the visible matrix under `monday` is
  unchanged by construction, and that has to be proven, not assumed.

## Candidate B — the deferred engineering list (pure debt, no product surface)

- The `timeline-layout.ts` module split, the `applyMove` options-object refactor, the
  `TimelineBar`/`TimelineSpanBar` markup dedup, the `plainDate`/`date` naming alignment, and the
  duplicated `WeekStart` unions (which should come from the core schema rather than being written
  out four times).
- Value: the 008.2 change is what made the union visible in four places — the duplication grew
  with the feature, and every future `weekStart` consumer risks a fifth copy. The module split
  would also give the 007 span geometry its own file, which is the piece most likely to be touched
  next (Candidate A's matrix geometry is its cousin).
- Risk: low, but it is pure refactoring — the contract must forbid it from riding along with a
  behavior change, exactly as 008.2's contract did.

## Candidate C — the two carried-forward 007 open points

- The rollover panel shows a spanning overdue item's **start date** rather than its range, while
  the overdue rule itself is span-aware (`isOverdueBefore` uses `endsDate ?? date`). The panel and
  the rule therefore disagree for spans.
- The FilePanel inspector rail could intercept view-switcher clicks (not reproducible at 1280×800).
  Not reproduced, so it is an observation without a reproduction — it needs a repro or a dismissal,
  not a blind fix.
- Risk: the rollover change is user-visible on an existing panel (007's UAT evidence covers the
  panel), so it needs its own acceptance.

## Candidate D — the PRD §12 capability gaps (need product intent re-confirmed first)

- 搜索筛选 as a **cross-view** capability (today it is a table-view chrome only), 虚拟化 (never
  started; premature until the board demonstrably has a scale problem), DST/时区 (partial — the
  field exists and `today-timezone.spec.ts` pins today-in-timezone, but the views do not use it),
  移动议程 (never started; explicitly frozen by every slice, so taking it is a deliberate unfreeze).
- These are the only candidates that are **new product surface**. They need the human to
  re-confirm what §12 meant, because the reconstruction rests on a single citation line in
  `specs/003-local-first-core/product-reentry.md:19-20` and the source document is gone.

## Candidate E — the suspended `nested-interactive` a11y finding (available, not recommended)

- The only measured fix removes the axe violation with no DOM restructuring, but the chip loses its
  accessible name and its drag announcement. It was measured, reverted, and suspended by human
  decision on 2026-10-20. It stays on the shelf as a product decision, not an engineering backlog
  item; the cost of the alternative is recorded in
  `specs/008-consistency-and-integrity/tasks.md`.

## Recommendation

Two defensible directions; pick one, do not mix them in a single slice.

### Direction 1 — finish the consistency story and the debt (no new product surface)

**A → B → C.** The human already scheduled A, and it is the last known cross-view disagreement; B
is the debt the 008 work made visible; C is the small user-visible spec gap. Suggested unit order
**A → B → C**, with B folding into A only where it is genuinely entangled (the `WeekStart` union
de-duplication is entangled with A; the module split is not).

- A before B if the priority is cross-view correctness; B before A if the priority is keeping the
  code base honest. My own ordering puts **A first** — the human scheduled it, it is user-visible
  the moment any workspace can set a Sunday week start, and it is the last place where the three
  week-shaped views can disagree.
- C is small and has an unresolved sibling (the FilePanel click interception has no reproduction),
  so C should not be contracted until the rollover half is separated from the unreproduced half.

### Direction 2 — a PRD capability slice

Take one of Candidate D's items as a new product slice (the strongest is cross-view 搜索筛选).
This is a deliberate unfreeze of "no new product surface" and needs the human to re-confirm what
§12 meant before anything is contracted, because the PRD is gone.

### What I would not do

- Contract a feature slice on the §12 reconstruction without the human re-confirming intent. If
  §12 can be pasted back into the conversation, Direction 2 becomes as solid as Direction 1.
- Fold Candidate E back in "because the axe rule is still there". It was measured and declined for
  a reason; re-opening it is a product decision, not a cleanup task.
- Backfill slices 001–007 into the OpenSpec capability-truth layer. The layer now carries a real
  change and validates; a historical backfill would turn it into a second source of truth, which
  `loop/spec-flow.md` forbids ("never maintain permanent dual writes").
