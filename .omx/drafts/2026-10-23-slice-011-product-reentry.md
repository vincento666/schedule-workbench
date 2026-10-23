# Slice 011 Product Re-entry Review (DRAFT — not a canonical contract)

date: 2026-10-23
status: **DRAFT — a recommendation, not a contract.** Slice 011 (the Gantt time axis) closed on 2026-10-23
as **SATISFIED WITH TWO HUMAN WAIVERS**. No canonical PRD, spec, issue, PR, merge or product change
follows from this document without NEW human authorization; a selected direction returns to Open Loop
for alignment and then a Contract Gate.

## Closed Milestone Evidence

- **Slice 9 (011 Gantt Time Axis) is CLOSED** on `main`, **not pushed** (the repo has no remote). Goal Gate:
  **UNIT 011.2 SATISFIED WITH TWO HUMAN WAIVERS**, and 011.2 was the slice's LAST unit, so the SLICE
  closes with it. The acceptance items 1–14 are **MET** and were **never narrowed** — the Objective
  Acceptance block is byte-identical (`2e9716f74f2d2810beab49f757b0aa4c`) from `ddaf555` onward, and
  both human rulings are recorded as a post-acceptance RULING and a post-acceptance WAIVER, never as a
  change to a criterion.
- **The two waivers (2026-10-23, questionnaire `ask_46540e78a0d137e7074c076e`, option a on both).**
  (a) **The narrowest bar's 2 CSS px grab affordance is WAIVED, NOT MET** — the necessary consequence of
  acceptance item 6, which REQUIRES the edge handles and is itself MET (measured: 011.1 gave a same-day
  `time_block` no handles and a 16px move target; 011.2 gives it both handles and a 2px strip, because
  each 8px handle covers 7 of the bar's 16 pixels). Deferred to a later unit. (b) **The house rule that a
  diff fingerprint never lives in the evidence file is WAIVED for 011.1's two closed rows only.**
- **Delivered across 011:** 011.1 (`af13a4f`, repairs `7461fe6` / `ddaf555` / `632acd8`) — the timeline
  now carries **ONE continuous wall-clock axis** over the visible week (seven equal, adjacent segments, the
  gutter gone), the tier (1h / 30min / 15min, default 30min) as BOTH an undrawn snapping grid AND the zoom
  with a constant 8 CSS px grid step, the row label carrying the item's title (>=120px, sticky) instead of
  a mixed date/time, the bar's time range in its accessible name and tooltip, the 56px floor reversed to
  16px with its measured bound annotated, and the tier view-local and unpersisted. 011.2 (`acf74e4`,
  repairs `f6a4c53` / `f100638`) — the drop target resolves to an **instant** by pointer hit-testing, a
  timed bar's start follows the pointer with the duration preserved, the edge resize is tier-granular, timed
  blocks (a `time_block` included) expose edge handles, the deferred F-1 ARIA repair rode along, and every
  change persists and is undoable — **with zero product-code change after `acf74e4`**: the two repair rounds
  touched the truth layer and the ledger only.
- **Verification:** three independent Checker rounds, each SATISFIED_CANDIDATE (round 1's single Major was a
  genuine conflict between two of the contract's own clauses, closed by the HUMAN'S RULING with no code
  change; rounds 2 and 3 with 0 Major); round 2 **measured the ruled behaviour on the real UI** (a timed
  multi-day span shifts by whole days with its times untouched; its edge handles move the edge along the
  wall clock, snapped to the tier). The Reviewer's trust audit returned **PASS WITH FINDINGS** (risk
  medium, 7 findings) and two incremental reviews of the post-audit surface returned **PASS WITH FINDINGS**
  (risk low) — every finding dispositioned. The gates on the final tree: root vitest 32 files / 217 tests,
  three typechecks exit 0, the full Playwright suite 296 passed, `build:gate` exit 0,
  `openspec validate --specs` 4 passed, the write isolation clean for every path the unit owns, 0 stray
  artifacts, the distDir restored, the 002 baseline byte-identical, 3210 = PID 53795 untouched, 3211 free.

## Product Re-entry Inputs

- **The reachability and readability gaps are CLOSED.** Before 011, the timeline had two time axes that
  did not agree (the row axis carried a time, the column axis was seven separate cells with gutters, so a
  bar's width was not its duration) and the vertical axis mixed a date with a title. The horizontal axis is
  now one continuous wall-clock axis, the vertical axis carries the title, and **the same axis carries the
  drag and the resize** — the Gantt's most basic scheduling gesture ("make this meeting start at 10:00
  instead of 09:30") became available for the first time.
- **The previous review's Candidates A and B were NOT taken.** The 2026-10-21 review (the one this document
  continues) recommended "Direction 1 — close the verification and hygiene debt" (Candidates A + B) or
  "Direction 2 — take the team-project-workbench direction" (Candidate F). The human asked for the
  timeline's axis instead, and that became slice 011, with Direction 2 ordered to follow it. So both
  hygiene candidates are **still open**:
  - **Candidate A (three true-but-unproven truth-layer scenarios, still unpinned):** "An outside click does
    not dismiss the dialog" (`web/app/components/rollover-dialog.tsx:71` — the overlay has no `onClick`);
    "改期明天 … a spanning item's end moving with it" (`web/app/prototype/use-rollover.ts:128` uses the
    same `spanShiftPatch`, but 007.4 pinned only 改期今天 / 收回收件箱 on a span); and the corrected
    "标记完成 preserves the dates" scenario (the 005.5 pin asserts `status` only).
  - **Candidate B (010's own deferred follow-ups, all real, all recorded, all reproducible-cheap):** the
    unchecked `Object.entries` downcast in `web/app/components/settings-popover.tsx:13`; the shared
    `role="alert"` element serving BOTH settings fields (so a successful commit of one clears the other's
    visible error); and the controlled-revert dependency (a transport failure, or a SECOND consecutive
    identical refusal, leaves the control showing an un-committed value — mechanism-derived, not
    reproduced, and the same unguarded-`fetch` shape pre-dates 010 in the 005.6 capacity path).
- **011's own deferred leftovers** (all recorded in `loop/TODO.md`, all cheap, none of them blocking): the
  waived grab affordance on the narrowest bar; an **empty-timeline axe scan** (the human ruled on
  2026-10-23 to defer it — the empty timeline carries a serious `scrollable-region-focusable` violation
  that pre-dates 011 and that no gate has ever scanned); a standing e2e pin for a **timed multi-day span's
  edge resize** (the behavior the human's ruling makes load-bearing is currently unit-pinned only); the
  truth layer's wording for a date-level item that has only ONE edge handle; the first tier click after a
  dnd-kit drag being swallowed; the Active Lessons prune rule (the section measures 22505 B against the
  24000 B cap, and the cut drops the NEWEST lessons first).
- **The four deferred engineering candidates still stand** with the same reasons the 009 and 010 reviews
  gave: the `timeline-layout.ts` module split, the `applyMove` options-object refactor, the
  `TimelineBar`/`TimelineSpanBar` markup dedup, and the `plainDate`/`date` naming alignment (the largest
  blast radius, because `items/*.json` stores `plainDate`).
- **The `nested-interactive` a11y finding stays OPEN by human decision** (slice 008's pattern) — available,
  and still not recommended without the human saying so.
- **The team-project-workbench direction is now the human's ordered next line, and its PRD EXISTS.** The
  parallel session's research (`docs/prd/2026-10-20-competitive-research.md`) and PRD
  (`docs/prd/2026-10-20-team-project-workbench-prd.md`, 379 lines, **DRAFT — 内容已定稿，四轮对齐，无未决项，
  人工尚未接受为合同**) are still untracked and unaccepted. The PRD is genuinely strong: four rounds of
  alignment, a four-slice plan (T1 model reservation → T2 board view → T3 agent-friendly CLI/skill + the
  first AI workflow → T4 health dashboard), a second-phase roadmap, PRD-level acceptance criteria, and a
  §13 list whose items are all already decided. **Its own §0.1 premise has only been strengthened by 011:**
  it was written assuming slice 010 was the last closed slice, and slice 011 has since added a Gantt view
  whose axis, drag and resize are exactly the kind of surface a board view must live beside.
- **One concrete collision the PRD cannot resolve itself: its slice numbering.** The PRD maps T1–T4 to
  `specs/011-*` … `specs/014-*` (and its §10 acceptance items 2–3 name `specs/011-*/spec.md` and the
  `loop/CURRENT.md` pointer). **Slice 9 is `specs/011-gantt-time-axis`.** T1–T4 must therefore be
  `specs/012-*` … `specs/015-*`, and the PRD's own text says otherwise — which means either the PRD file
  must be corrected or the materialization must carry the correction and the PRD must be left as a dated
  historical record. The PRD file lives in the **other line's** untracked directory, and this line's
  acceptance history has twice been waived around those files (010's tree-empty clause, 011's frozen
  scope's "nothing from `docs/prd/`"), so **the ownership of that file is the human's call, not this
  line's**.

## Candidate 1 — the 010 review's hygiene candidates A + B, as one small unit (no surface)

- Observation: three truth-layer scenarios that the app already promises are still unpinned, and 010's
  three deferred follow-ups are still real and still recorded rather than closed.
- Scope: e2e pins in `web/e2e/rollover.spec.ts` (or a sibling), each mutation-proven red; the option-list
  typing, the per-field error scope, and the popover's controlled-revert path — the last needing a
  REPRODUCTION first, which is exactly why it sits in the Candidate Inbox and not in a lesson.
- Risk: low, but it touches a delivered surface, so it needs its own RED→GREEN cycle and its own
  verification. Worth its own unit rather than a rider.

## Candidate 2 — 011's own deferred leftovers, as one small unit (no surface)

- Observation: five recorded items plus the Active Lessons prune rule; all are cheap, none is blocking, and
  two of them (the empty-timeline scan and the timed-span edge pin) would make 011's delivered behavior
  permanently checkable rather than merely recorded.
- Scope: the empty-timeline axe scan and its fix, the timed multi-day span's edge-resize e2e pin, the
  truth-layer wording, the tier click's swallow, and the Active Lessons prune rule. **The waived grab
  affordance is NOT in this unit** — the human waived it as a consequence of an accepted criterion, and
  changing the handles or the accepted 16px floor is a product decision, not hygiene.
- Risk: low.

## Candidate 3 — Direction 2, the team-project-workbench PRD (the human's ordered next line)

- What it is: a local-first, agent-native small-team workbench on the same data base — the personal
  schedule stays "my day" and the team board is "our board", and the Agent and the human share one
  interface and one audit line. Its differentiation is not a feature list but three assets the repo
  already has: the `proposal`/`approval` write policy, the `audit` chain, and the local-JSON single
  source of truth with a CLI/skill dual channel.
- What it needs first: **the human's acceptance of the PRD** (its §10 acceptance item 1), the **slice
  numbering corrected to 012–015**, and then T1's own Contract Gate (T1 = the team dimension in the data
  model as OPTIONAL fields, no `schemaVersion` bump, no migration, no permission enforcement — plus the
  seed stages reusing the existing `workspace.stages` CRUD).
- Why it is not a continuation of 011: it is a NEW product direction with its own scope, its own
  non-goals and its own acceptance; it does not inherit 011's contract, and 011's frozen scope explicitly
  excluded everything about teams, boards and Agent interfaces.

## Recommendation

**Direction 2 (Candidate 3) is the next line, on the human's 2026-10-22 ordering.** The PRD is drafted,
aligned four times and unblocked; 011's closure strengthened rather than weakened its premise; and the
product's own gaps the PRD names (board, members, roles, activity, Agent interface, metrics) are all
still zero.

**But the hygiene first, as a SMALL unit, not as a rider on Direction 2.** Candidates 1 and 2 are both
cheap, both unpinned-but-true (or recorded-but-unfixed) debt in the slices this line just closed, and
mixing them into Direction 2's first slice would give one contract two unrelated success predicates —
the exact mistake the 2026-10-21 review warned about. The human's call is the ORDER: a small hygiene
unit now, or the hygiene folded into whichever later slice touches those surfaces.

**What I would NOT do:** open a slice that mixes the hygiene debt with the start of a team dimension; and
I would NOT treat the PRD's slice numbering (`011–014`) as still valid — `specs/011-gantt-time-axis` is
slice 9's, and the materialization has to be `012–015`.

## Provenance

- Delivery evidence for 011: `specs/011-gantt-time-axis/tasks.md` (the per-unit rows, the incremental-review
  row and the Goal Gate row).
- Runtime pointer and recovery checkpoint: `loop/CURRENT.md`, `loop/STATE.md` (slice 9 is CLOSED; the
  product write surface is `status: draft`).
- The previous reviews this one continues: `.omx/drafts/2026-10-21-slice-011-product-reentry.md`
  (Candidates A–F there map to the candidates here; its Candidate A/B/Direction 1 were NOT taken — the
  human asked for the timeline axis instead, which became slice 011) and
  `.omx/drafts/2026-10-20-slice-010-product-reentry.md`.
- External feedback input: `docs/prd/2026-10-20-competitive-research.md` and
  `docs/prd/2026-10-20-team-project-workbench-prd.md` — DRAFTs from a parallel session, read as evidence
  for a direction, never as an accepted contract.
