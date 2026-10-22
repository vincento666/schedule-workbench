# Slice 011 Product Re-entry Review (DRAFT — not a canonical contract)

date: 2026-10-21
status: **DRAFT — a recommendation, not a contract.** Slice 010 closed on 2026-10-21 as **SATISFIED
WITH ONE CLAUSE WAIVED BY THE HUMAN**. No canonical PRD, spec, issue, PR, merge or product change
follows from this document without NEW human authorization; a selected direction returns to Open Loop
for alignment and then a Contract Gate.

## Closed Milestone Evidence

- **Slice 8 (010 Week Start Reachability) is CLOSED** on `main`, **not pushed** (the repo has no
  remote). Goal Gate: **SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN** — every Objective Acceptance
  item is met, and the ONE exception is acceptance item 9's clause "the final `git status --porcelain`
  is empty", which the human waived on 2026-10-21 ("豁免该项") because it cannot hold while another
  line's live PRD drafts stay in the tree. The criterion text was **not** re-written, the waiver is
  recorded in the slice ledger, `loop/CURRENT.md`, `loop/STATE.md` and `loop/VERIFIERS.md`, and it is
  deliberately **not** in the OpenSpec truth layer (that layer carries behavior truth). The REST of
  item 9 was verified: root vitest 32 files / 212 tests, three typechecks exit 0, the full Playwright
  suite 284 passed, `build:gate` exit 0, `web/next-env.d.ts` still importing `./.next/dev`, 3210
  untouched (PID 53795) and 3211 free.
- **Delivered across 010:** 010.1 (`241c3a7`, corrections `8bec3e7` / `e66dfee` / `ed2b748`) — the
  workspace **write path** for `weekStart` (a core `setWeekStart`, `PATCH /api/workspace` accepting
  `weekStart` with all validation before any write, an adapter method, and a `commitWeekStart` that
  is deliberately not undoable). 010.2 (`cace228`) — the **周起始 field** in the existing 设置 popover
  as a native `<select>` (周一 / 周日), controlled by the prop, committing on change, with the client
  re-reading the server's answer because the matrix's 28-day window is computed server-side; plus the
  zh-CN strings, the CSS rule, five e2e pins, an axe scan over the open popover, and the
  `workspace-settings` truth layer updated through an archived change proposal (1 RENAMED + 3
  modified scenarios).
- **Verification:** 010.1 Checker `ALL GREEN` / `SATISFIED_CANDIDATE` (twice) and 010.2 Checker
  `ALL GREEN` / `SATISFIED_CANDIDATE`; both re-derived the mutation proofs and the RED shapes
  themselves rather than trusting the ledger, and both restored every temporary mutation
  byte-identically. 010.1 Reviewer `PASS` / `Goal trust: PASS` (no code defect) and the **slice-level
  Reviewer** `PASS` / risk low / `Goal trust: PASS`, review mode unified, with 7 low findings — three
  record defects and one coverage gap fixed (the coverage gap got its own mutation proof, M5), and
  three deferred with their reasons. The Reviewer reached the slice verdict **independently** and
  stated that no criterion was quietly narrowed, no gate weakened and no defect hidden.
- **Two real defects were found and fixed inside the slice**, not after it: the millisecond-resolution
  `updatedAt` pin (010.1 — now a frozen clock and an exact instant) and the loop's write guard being
  inert because `loop/CURRENT.md` carried `state` but not the `status` field the hook reads (so the
  guard refused every product-source write; `status` now exists).
- **The truth layer now carries four capabilities** — `matrix-view`, `rollover`, `timeline-view`,
  `workspace-settings` — with 010's change archived as
  `2026-10-21-workspace-settings-week-start`.

## Product Re-entry Inputs

- **The reachability gap is CLOSED.** Before 010, `weekStart` was first-class in the schema and every
  week-shaped view honored it, but no code path could set it to `"sunday"` — so the correctness work
  of 008.2 and 009.1 was invisible to every user. It is now one click in the settings popover. **The
  three write paths that still hardcode `weekStart: "monday"`** (`web/app/api/state/route.ts`,
  `web/app/api/seed-fixtures/route.ts`, the CLI's workspace-init in `src/cli/main.ts`) are **not** an
  open gap: 010's accepted contract made "a new workspace still starts on 周一" a DELIBERATE
  exclusion, so the fresh-workspace default stays where it is by decision, not by oversight.
- **Three truth-layer statements are still true but unproven** (carried forward from 007/009, not
  closed by 010, and not closed by 010's own Deferred table either): "An outside click does not
  dismiss the dialog" (`web/app/components/rollover-dialog.tsx:71` — the overlay has no `onClick`);
  "改期明天 … a spanning item's end moving with it" (`web/app/prototype/use-rollover.ts:128` uses the
  same `spanShiftPatch`, but 007.4 pinned only 改期今天 / 收回收件箱 on a span); and the corrected
  "标记完成 preserves the dates" scenario (the 005.5 pin asserts `status` only).
- **010's own deferred follow-ups** (all low, all recorded, all reproducible-cheap): the unchecked
  `Object.entries` downcast in `web/app/components/settings-popover.tsx:13` (a third option key would
  carry a value outside the union — the route's `safeParse` still prevents any corrupt write); the
  shared `role="alert"` element serving BOTH settings fields (so a successful commit of one clears the
  other's visible error); and the controlled-revert dependency (a transport failure, or a SECOND
  consecutive identical refusal, leaves the control showing an un-committed value — the mechanism is
  derived, not reproduced, and the same unguarded-`fetch` shape pre-dates 010 in the 005.6 capacity
  path).
- **The four deferred engineering candidates stand**, with the same reasons as before: the
  `timeline-layout.ts` module split, the `applyMove` options-object refactor, the
  `TimelineBar`/`TimelineSpanBar` markup dedup, and the `plainDate`/`date` naming alignment (the
  largest blast radius, because `items/*.json` stores `plainDate`).
- **The FilePanel inspector-rail observation is still an observation without a reproduction** (never
  reproduced at 1280×800). It is a question to settle, not a known defect.
- **The `nested-interactive` a11y finding stays OPEN by human decision** (slice 008's pattern) — it is
  available, and it is still not recommended without the human saying so.
- **Two things are waiting on the HUMAN, not on an agent.** (1) The **team-project-workbench
  direction**: a parallel session's research (`docs/prd/2026-10-20-competitive-research.md`, a DRAFT
  that says so) and PRD (`docs/prd/2026-10-20-team-project-workbench-prd.md`) are untracked, still
  unaccepted, and the human rolled that session back on 2026-10-21 after picking 010's Direction 2.
  The research is genuine external feedback — its TL;DR argues the project's real differentiation is
  not a feature list but three assets that already exist (`proposal`/`approval` write policy, the
  `audit` chain, and the local-JSON single source of truth with a CLI/skill dual channel) — but it is
  evidence for a direction, not an accepted direction. (2) **`loop/spec-flow.md`'s PRD-storage
  convention was still missing when this review was drafted**: the surviving copy is
  `docs/prd/README.md`. **Update 2026-10-22:** the human confirmed that the convention belongs to
  the 010/011 closure line, and that line has written it back into `loop/spec-flow.md` — it is no
  longer a pending human action.
- **The product intent source is unchanged:** the PRD that drove slices 001–007 is historical and no
  longer exists on this machine, so the current intent is the accepted slice specs plus the recorded
  decisions. Any candidate that depends on the old PRD's §12 capability gaps needs the human to
  re-confirm intent before it can be contracted.

## Candidate A — pin the three true-but-unproven truth-layer scenarios (no surface)

- Observation: three scenarios in the truth layer are correct today but have no test, and each is a
  behavior a user depends on — the rollover dialog must not close on an outside click, 改期明天 on a
  span must move the end with it, and 标记完成 must not wipe the dates.
- Scope: e2e pins in `web/e2e/rollover.spec.ts` (or a sibling), each mutation-proven red. No product
  code changes, no new surface, no dependency.
- Risk: very low. The discipline it carries: a pin must be anchored on the dimension that
  DISTINGUISHES the behavior (007.4 already pins 改期今天 / 收回收件箱 on a span — 改期明天 should use
  the same shape), must not weaken anything it replaces, and must survive the calendar moving.

## Candidate B — 010's own deferred follow-ups, as one small unit (no surface)

- Observation: the three deferred items above are all recorded but all real; each is a few lines.
- Scope: type the option list so the union cannot be violated (or declare `weekStartNames` as
  `Record<WeekStart, string>`), scope the shared error line per field, and make the popover's error
  path uniform (catch the rejection, and restore the control's value directly the way the 005.6
  capacity path restores `input.value` instead of relying on a re-render). The last one needs a
  REPRODUCTION first — that is exactly why it sits in the Candidate Inbox and not in a lesson.
- Risk: low, but it is a behavior change to a delivered surface, so it needs its own RED→GREEN cycle
  and its own verification. Worth its own unit rather than a rider.

## Candidate C — one of the four deferred engineering items, as its own slice (no surface)

- The `timeline-layout.ts` module split, the `applyMove` options-object refactor, the
  `TimelineBar`/`TimelineSpanBar` markup dedup, and the `plainDate`/`date` naming alignment. The
  reasons 009 and 010 gave still hold: the first two are mechanical with a real regression net, the
  third has demonstrated blast radius (the chip's markup IS the test surface), and the fourth is a
  persisted-data-contract rename.
- Value: real for maintainability; zero user-visible change. `plainDate`/`date` has the largest blast
  radius and the clearest payoff.

## Candidate D — settle the FilePanel inspector-rail observation (repro or dismiss)

- Observation: the FilePanel's inspector rail could intercept view-switcher clicks. It has never
  reproduced at 1280×800, so it stays an observation. A candidate that reproduces it turns it into a
  defect; a candidate that cannot reproduce it at other viewports either dismisses it or records the
  viewports it was checked at.
- Scope: read-only investigation plus, at most, one pin. Risk: very low.

## Candidate E — the suspended `nested-interactive` a11y finding (available, NOT recommended)

- The finding stays OPEN by human decision (slice 008's pattern). It is available and it is still not
  recommended without the human saying so.

## Candidate F — the team-project-workbench direction (needs the human's intent FIRST)

- The research's own framing: a "local-first, agent-native small-team dev workbench", whose minimum
  deliverable set is 8 capabilities (team identity/permissions, a board view, task-metadata
  extension, an agent interface layer, a unified activity stream, automation rules, a team dashboard,
  an optional capability profile). The research itself names the biggest risk as NOT the UI but the
  trust model for multi-user sync and permissions.
- This is a DIRECTION, not a unit: it would need its own Open Loop (intent alignment, a PRD, human
  acceptance, a Contract Gate). It also collides with 010's frozen scope on the team dimension, and it
  would land on a worktree that has already had two Orchestrators on it at once.
- **Recommended handling: an Open Loop conversation, not a slice**, and only if the human wants that
  direction — with the multi-user sync/permission trust model answered FIRST, because the research
  itself says that is where the risk is.

## Recommendation

**Direction 1 — close the verification and hygiene debt, no new product surface (Candidates A + B,
possibly D).** It is the same shape as the previous two slices' closers: everything the app already
promises is either pinned or honestly recorded, the pinned truth layer stops carrying unproven
statements, and 010's own deferred follow-ups are closed rather than carried a third time. Nothing
here adds chrome, a dependency, a view or a schema change, and every pin it adds is a pin that a
mutation can turn red.

**Direction 2 — take the team-project-workbench direction (Candidate F).** Viable and well-evidenced
by the research, but it is a NEW product direction, not the next unit of this one, and its hardest
question (multi-user sync and permission trust) is a product-intent question that this repository
cannot answer on its own.

**What I would NOT do:** open a slice that mixes the two. A slice that carries both a verification
debt closer and the start of a team dimension would have two unrelated success predicates, two
different frozen scopes, and one contract that cannot be judged. Pick one; if the human picks
Direction 2, the verification debt in Candidates A and B waits for the slice after it.

**Two items were on the human's list before any of it becomes a contract:** (1) the PRD-storage
convention for `loop/spec-flow.md` — **settled 2026-10-22**: the human confirmed it belongs to the
010/011 closure line, and that line wrote it back from the surviving copy `docs/prd/README.md` (the
same untracked `docs/prd/` files are still the reason acceptance item 9's tree-empty clause was
waived for 010, and that waiver is unchanged); and (2) whether the team-project-workbench direction
is wanted at all now that 010's reachability gap is closed — **still open**. Nothing in this
review creates either.

## Provenance

- Delivery evidence for 010: `specs/010-week-start-reachability/tasks.md` (per-unit rows plus the
  slice Reviewer trust audit, the Compound Gate scan and the Goal Gate row).
- Runtime pointer and recovery checkpoint: `loop/CURRENT.md`, `loop/STATE.md`.
- The previous review this one continues: `.omx/drafts/2026-10-20-slice-010-product-reentry.md`
  (Candidates A–G there map to the candidates here; its Candidate A is now DELIVERED as slice 010).
- External feedback input: `docs/prd/2026-10-20-competitive-research.md` — a DRAFT from a parallel
  session, read as evidence for a direction, never as an accepted contract.
