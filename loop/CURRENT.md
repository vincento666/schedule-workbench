# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/010-week-start-reachability/spec.md
contract_anchor: Accepted Scope
current_unit: 010.2
state: SLICE_CLOSED
# The machine-readable verdicts for the closed unit, so the push gate can read
# them. `status` is the field the write guard reads (`loop/hooks/pretool.sh`,
# require_open_write_surface). The house had only ever written `state`, so the
# guard refused EVERY product-source write ("CURRENT status does not authorize
# product writes") and the check was inert. The two fields answer different
# questions: `state` is this pointer's progress vocabulary, `status` is the
# machine authorization the hook expects. `status`, `checker`, `reviewer` and
# `review_fingerprint` are all stripped from the diff fingerprint, so writing
# them never invalidates a reviewed surface.
status: closed-loop
checker: ALL GREEN
reviewer: PASS
review_fingerprint: 802b36445e2f990a8995dd68267940ba79f8b7f47b64b6ee3139554751b4faed
verifier: loop/VERIFIERS.md
verifier_anchor: 010-week-start-reachability
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) A user can set the workspace's week start to 周日 from the settings popover; it
  is written to `workspace.json`, survives a reload, and the app renders the new value. (2) With 周日
  the matrix's 28 columns start on Sunday and run Sunday→Saturday four times, and the month grid, the
  week agenda and the timeline agree; with 周一 every view is exactly as it is today. (3)
  `PATCH /api/workspace` accepts `weekStart`; an invalid value returns 400 and writes nothing;
  `GET /api/state` reports the stored value; a PATCH that accepts the field without persisting it
  fails the pin. (4) No schema change, no new dependency, no new view, and no change to the 28-day
  window length, the day-of-week weekend styling, the week-start day math, or the single
  `"monday" | "sunday"` declaration. (5) A week-start change is not an undoable item mutation and
  does not touch the item/project files. (6) The new field's strings are zh-CN from `strings.ts`; it
  has an accessible name, is keyboard-operable, and the axe scan with the popover open has no
  critical/serious findings. (7) The captured default view is unchanged — a pin asserts the settings
  dialog is absent on load — and the 002 baseline PNGs stay byte-identical. (8) The
  `workspace-settings` truth layer carries the delivered behavior, added through an archived change
  proposal. (9) root vitest + 3 typechecks + full playwright + `.next-gate` build pass, with a final
  empty `git status --porcelain`, `web/next-env.d.ts` still importing `./.next/dev`, 3210 untouched
  and 3211 free.
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 8 (010) only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: f68f126
merge_target: main
frozen_scope: per the accepted 010 contract; exactly one core setter, one route field, one adapter
  method, one field in the EXISTING settings popover, plus their pins; no schema change and no
  `schemaVersion` bump; no new dependency; no new view; no general settings panel; no change to the
  28-day window length, the day-of-week weekend styling, the week-start day math, or the single
  union declaration; no re-capture of the 002 baseline PNGs (the settings popover is closed in the
  captured view); no CLI flag and no change to the fresh-workspace defaults; no `aiWritePolicy` /
  `defaultTimeZone` controls; no cross-view search/filter, no virtualization, no mobile agenda, no
  DST/timezone work, no team dimension, no board view, no agent/CLI or MCP work; nothing from
  `docs/prd/` (the team-project-workbench proposal was rolled back by the human and is out of scope);
  no `nested-interactive` fix (suspended by human decision); no OpenSpec backfill of slices 001–007;
  no mobile/AI/sync/deploy/push.
evidence_location: specs/010-week-start-reachability/tasks.md
goal_gate: slice 010 — **SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN, 2026-10-21. The slice is
  CLOSED.** The intended verdict was put on the table BEFORE the slice-level Reviewer ran, and the
  Reviewer reached it independently: `PASS` / risk low / **Goal trust: PASS**, with the statement that
  no criterion was quietly narrowed, no gate weakened and no defect hidden. Candidate `cace228` plus
  the records commits; the whole-slice diff re-derived as 27 paths from the contract-acceptance commit
  `fdd38a9`. 010.1 `ALL GREEN` / `SATISFIED_CANDIDATE` (twice) and 010.2 `ALL GREEN` /
  `SATISFIED_CANDIDATE`, each re-deriving the mutation proofs and the RED shapes itself. Acceptance
  items 1–10 are MET, and **item 9's clause "the final `git status --porcelain` is empty" is WAIVED BY
  THE HUMAN** (2026-10-21, "豁免该项") — **waived, NOT met**, because it cannot hold while another
  line's live `docs/prd/` drafts stay in the tree and 010's contract forbids touching them. The REST of
  item 9 is MET and was verified: root vitest 32 files / 212 tests, three typechecks exit 0, the full
  Playwright suite 284 passed, `build:gate` exit 0, `web/next-env.d.ts` still importing
  `./.next/dev/types/routes.d.ts`, 3210 untouched (PID 53795) and 3211 free. The criterion text is
  NOT re-written (`specs/010-week-start-reachability/spec.md:202` still reads it) and the waiver is
  recorded in the slice ledger, here, in `loop/STATE.md` and in `loop/VERIFIERS.md`'s 010 section —
  deliberately NOT in the OpenSpec truth layer, which carries BEHAVIOR truth. No other item is waived,
  no criterion was narrowed, and the contract was NOT re-written to make anything pass. **Deferred and
  deliberately NOT closed by this slice:** the slice Reviewer's F-3 (the unchecked `Object.entries`
  downcast), F-4 (the shared error line's cross-clear) and F-5 (the controlled-revert dependency),
  recorded in the ledger's 010.2 row with their reasons; the carried-forward 007/009 open points (the
  FilePanel inspector-rail observation, the four deferred engineering candidates, the three 009-era
  unpinned truth-layer scenarios, the `.local-data/default-workspace` note), which the slice's own
  Deferred table does NOT close; and `loop/spec-flow.md`'s PRD-storage convention — which 010 did
  NOT close, but which the 010/011 closure line wrote back on 2026-10-22 from the surviving copy
  `docs/prd/README.md`, after the human confirmed that the convention belongs to that line and that
  the team-project-workbench line does not write `loop/spec-flow.md`. Slice 009's outcome, for
  provenance only: **SATISFIED 2026-10-20, no item waived**. Slice 008's outcome, for provenance
  only: SATISFIED with ONE ITEM WAIVED BY THE HUMAN — the `nested-interactive` a11y entry STAYS OPEN
  by human decision. Evidence:
  specs/010-week-start-reachability/tasks.md.
next: **Slice 010 is CLOSED** (SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN). The slice's execution
  authority is spent, and no next unit is accepted, so the next bounded action is the README's
  **Product Re-entry Review**: recommend the next candidates from the accepted roadmap, the delivery
  evidence and the known risks — and it must NOT create a canonical PRD/spec, issue, PR, merge or
  product change without NEW authorization from the human. The review's draft goes to `.omx/drafts/`;
  a selected direction returns to Open Loop for alignment and a Contract Gate. **It is drafted:
  `.omx/drafts/2026-10-21-slice-011-product-reentry.md`** — it recommends Direction 1 (close the
  verification and hygiene debt, no new product surface: pin the three true-but-unproven truth-layer
  scenarios, close 010's own deferred follow-ups, and settle or dismiss the FilePanel observation),
  and it names Direction 2 (the team-project-workbench direction) as available but requiring a
  product-intent conversation first. **One thing is waiting on the HUMAN, not on an agent:** whether
  the team-project-workbench direction is wanted now that 010's reachability gap is closed. (The
  second item — the PRD-storage convention for `loop/spec-flow.md` — was settled on 2026-10-22:
  the human confirmed it belongs to the 010/011 closure line, and that line wrote it back from the
  surviving copy `docs/prd/README.md`; the same untracked `docs/prd/` files are still the reason
  acceptance item 9's tree-empty clause was waived for 010, and that waiver is unchanged.) What
  follows is the slice's history, kept because the records are its evidence, not its
  state. **010.1 is DONE**
  (`241c3a7` + `8bec3e7` + `e66dfee` + `ed2b748`; evidence in
  `specs/010-week-start-reachability/tasks.md`) — the workspace write path: a core `setWeekStart`
  mirroring `setDailyCapacityMinutes`, `PATCH /api/workspace` accepting `weekStart` alongside
  `dailyCapacityMinutes` (both optional, at least one required, all validation before any write), an
  adapter method mirroring `updateDailyCapacity`, and the prototype's `commitWeekStart` mirroring
  `commitDailyCapacity` — including the "settings are not undoable" semantics. It changed no
  user-visible behavior, so the truth layer did not change in that unit. **010.2 is BUILT and
  COMMITTED (`cace228`)** — the 周起始 field in the settings popover: a native `<select>` (the
  repo's existing pattern for a two-option choice) with the two zh-CN options 周一 / 周日, committed
  on change and CONTROLLED by the prop, with the client **re-reading the server's answer** after the
  commit (`loadState()`) because the matrix's 28-day window is computed server-side in `/api/state`
  while the month grid, week agenda and timeline read `weekStart` out of the state — a client that
  only patched its local state would move three views and not the matrix; the zh-CN strings in
  `strings.ts`; the `.popover-field select` CSS rule mirroring the input's; the e2e pins (the Sunday
  window, a refused commit, the settings dialog absent on load, the 周一 control, and the control's
  nativeness / accessible name / Tab position); an axe scan over the open popover; and the
  `workspace-settings` truth layer updated through the change-proposal → archive route (1 RENAMED +
  3 modified scenarios — the old "The week start cannot be changed (open gap)" scenario is gone,
  because 010.1 made the write path real). **010.2 is INDEPENDENTLY VERIFIED, and so is the slice.** The 010.2 RED/TDD record: RED 1 (e2e:
  the popover had no week-start field → the locator resolved to zero elements) → GREEN 1 (the field
  + the commit + the server re-read) → RED 2 (the refused commit had no `role="alert"` element) →
  GREEN 2 (inline error + revert + nothing persisted) → mutation proof M4 (a control that renders
  but does not commit turns the Sunday window pin red at `Expected "2026-07-19" / Received
  "2026-07-20"` while the 周一 control stays green) → the axe scan → the "settings dialog absent on
  load" pin → the truth file through the change-proposal → archive route. The keyboard VALUE-CHANGE
  is deliberately **NOT** pinned (headless Chromium on macOS opens the OS popup instead of moving
  the selection — a platform-dependent pin); the control's nativeness, accessible name and Tab
  position are pinned instead. **The independent Checker is DONE** — `ALL GREEN` /
  `SATISFIED_CANDIDATE`, no Blocker, no Major, no behavior defect; it re-derived the M4 mutation
  proof and BOTH RED shapes itself (M4 with 3211 confirmed free first, so the Playwright
  `reuseExistingServer` path could not skip the `.next-e2e` rebuild), re-ran every gate with counts
  (32 files / 212 tests, three typechecks, 284 Playwright, `build:gate`, `openspec` 4 passed, and
  the STRICT tree-empty form failing on `?? docs/` alone — the waived clause, reported as WAIVED and
  not met), and raised ONE Minor **record** finding, now fixed in the ledger: the "green from the
  start" wording had covered three pins, but the Checker's own pre-010.2 reconstruction gave 4 failed
  / 1 passed, so only the absent-on-load pin was green before the implementation. **Then the
  slice-level Reviewer** audited the whole 27-path slice: `PASS` / risk low / **Goal trust: PASS**,
  7 low findings — F-1, F-2 and F-6 fixed, F-7 fixed with its own mutation proof (M5), F-3, F-4 and
  F-5 deferred with their reasons — and it reached the slice verdict INDEPENDENTLY. **The Compound
  Gate** folded two increments into existing Active Lessons, added the gate-window lesson, and held
  one candidate in the Candidate Inbox; the **Goal Gate** closed the slice as **SATISFIED WITH ONE
  CLAUSE WAIVED BY THE HUMAN**. Any unit that cannot produce a quoted RED, or any gate that would
  require weakening an existing assertion, returns to Open Loop instead of proceeding. **Records:**
  the 010.1 Compound Gate learning write (`loop/LESSONS.md` — two new Active Lessons, plus two
  merged into existing ones) and the 010.1 ledger/CURRENT/STATE records went to an incremental
  Reviewer on 2026-10-21: round 1 returned BLOCK on six record findings (one high — `base` pointed
  at the wrong diff base; one fabricated figure; one misattributed evidence chain; two near-duplicate
  lessons; two understatements), round 2 returned PASS with five further non-blocking findings (the
  `base`-advance wording, two pointer ranges, a quoted command missing its pathspec, the context
  pack's byte budget, and the operative-versus-absolute phrasing), and all of them are fixed in
  `e5fe108` — the pack one completed in `94ecbae`, which capped the derived Active Lessons section and
  raised the pack budget to 64000, with the underlying bound still a deferred harness capability in
  `loop/TODO.md`. That cap was set BELOW the section's own size, so the pack silently truncated the
  newest lessons; the slice's closure raised it to 16000 B (the section is ~14700 B) and recorded a
  prune rule as a deferred capability. This pointer advance moved `base` to `94ecbae`, the parent of the
  010.2 content commit `cace228`, so the 010.2 reviewer's change surface was 010.2's own work (the 008
  precedent, `00a9672`). **The slice's own pointer advance** was the commit after the closure
  commit: it advanced `base` to `1e89c34` and rewrote `review_fingerprint` over the new base in
  the same commit — necessary because `base` is not stripped from the fingerprint stream, and
  convergent because `review_fingerprint` is stripped. **The PRD-storage write-back** (`f68f126`,
  2026-10-22) was a separate, human-authorized records change made after the slice closed; this
  pointer commit advances `base` to it and rewrites the fingerprint the same way. The tracked
  write-isolation form was OBSERVED after each of the two commits: `git diff --exit-code` exit 0
  and `git diff --cached --exit-code` exit 0, with `git status --porcelain` showing only
  `?? docs/`.

A pin is only a pin if it stays true after the calendar moves. 008.4's first draft passed today and went
red in January 2027 because its dates were computed from "last day of month + 1" instead of read out of
the grid that actually rendered; derive dates from the surface under test, or freeze the clock in the
test, and prove the time-dependence with a frozen-clock run rather than reasoning about it. Related: a
red that comes from a compile error is not evidence — check what actually failed.

Two standing constraints learned in 008.1 that carry into every later unit: a gate that leaves
tracked files modified has failed even when every test passes; and unit tests asserting "if called,
it works" are not a substitute for a gate-level assertion that it is called at all.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
