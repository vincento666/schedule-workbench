# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 8 (010 Week Start Reachability) under
  `specs/010-week-start-reachability/spec.md` — **accepted by the human on 2026-10-21, as drafted**.
  State: **OPEN, execution authority STARTED, unit 010.1 closed as a unit, 010.2 BUILT and COMMITTED
  at `cace228` but NOT yet independently verified.** No slice-level Goal Gate verdict is claimed for
  010.
- Direction, settled by the human on 2026-10-20: **make `weekStart` reachable.** The human saw two
  candidates side by side — this session's 010 re-entry review's Direction 2 and a parallel session's
  larger team-project-workbench PRD — picked Direction 2, and **rolled the parallel session back on
  2026-10-21**. The team-workbench proposal is out of scope; its leftover `docs/prd/` files remain
  **untracked** and untouched by this slice.
- **010.1 is DONE and independently verified** (commits `241c3a7` implementation, `8bec3e7` ledger
  correction, `e66dfee` frozen-clock pin fix, `ed2b748` second ledger correction). It delivers the
  workspace **write path** for `weekStart`: a core `setWeekStart` mirroring `setDailyCapacityMinutes`
  (validated with a new named `weekStartSchema`, so an invalid value throws before any write);
  `PATCH /api/workspace` accepting `weekStart` alongside `dailyCapacityMinutes` (both optional, at
  least one required, ALL validation before any write, invalid → 400 and nothing written); an adapter
  method mirroring `updateDailyCapacity`; and the prototype's `commitWeekStart` mirroring
  `commitDailyCapacity` — deliberately NOT pushed onto the undo stack. It changed **no user-visible
  behavior**, so the OpenSpec truth layer did not change in that unit.
- **010.1 evidence**: three mutation proofs — M1 (the route accepts but does not persist → both e2e
  pins red at `Expected: "sunday" / Received: "monday"`), M2 (the route drops its own validation →
  only the invalid-value pin red, because the 400 body degenerates to the raw Zod issue JSON and no
  longer names the field), M3 (the core write keeps the OLD timestamp → exactly one pin red at
  `Expected: "2026-08-28T10:00:01.000Z" / Received: "2026-08-28T10:00:00.000Z"`) — plus RED 1
  (`TypeError: setWeekStart is not a function`, 3 red / 209 green). Independent Checker: `ALL GREEN`
  / `SATISFIED_CANDIDATE` twice, no Blocker/Major/Minor defect. Reviewer: `PASS` / `Goal trust: PASS`,
  risk low, **no code defect**, six low record/follow-up findings. All findings are recorded and
  dispositioned in `specs/010-week-start-reachability/tasks.md`.
- **One real defect was found and fixed inside 010.1**: the core pin's `updatedAt` assertion was
  timing-dependent — `writeWorkspaceFile` stamps `updatedAt` with MILLISECOND resolution, and 20–31
  of 40 warm iterations produced the identical string, so the pin could fail for a reason unrelated
  to the behavior. The pin now freezes the clock (only `Date` faked) and asserts an EXACT instant.
  A second trap was caught in the act: a core-side mutation that is not REBUILT is a silent FALSE
  GREEN, because the root Vitest suite imports the built `packages/core/dist` and
  `pnpm exec vitest run <file>` skips the root `pretest` build.
- **010.1 gates** (green on the final candidate): root vitest 32 files / 212 tests, root + web + core
  typechecks exit 0, full Playwright **278 passed** (2.7m), `build:gate` exit 0,
  `openspec validate --specs` **4 passed**, write-isolation before/after snapshots identical,
  `web/next-env.d.ts` + `web/tsconfig.json` unchanged with the distDir still importing
  `./.next/dev/types/routes.d.ts`, the 002 baseline PNGs untouched, the UAT dev server on 3210 still
  **PID 53795** and 3211 free. Nothing pushed — the repo has no remote.
- **010.2 is BUILT and COMMITTED (`cace228`)** — the 周起始 field in the settings popover: a native
  `<select>` (周一 / 周日) that commits on change and is CONTROLLED by the prop, with the client
  re-reading the server's answer after the commit (`loadState()`) because the matrix's 28-day
  window is computed server-side in `/api/state`; the zh-CN strings in `strings.ts`; the
  `.popover-field select` CSS rule mirroring the input's; the e2e pins (Sunday window, refused
  commit, settings dialog absent on load, the 周一 control, the control's nativeness / accessible
  name / Tab position); an axe scan over the open popover; and the `workspace-settings` truth layer
  updated through the change-proposal → archive route (1 RENAMED + 3 modified scenarios).
  **010.2 evidence:** RED 1 (the locator `getByLabel('周起始')` resolved to 0 elements in the open
  dialog — assertion-level, not a build error) → GREEN 1 (the field, the commit, the server
  re-read) → RED 2 (`getByRole('alert')` found nothing on the refused path) → GREEN 2 (the inline
  error names the field, nothing is persisted, the controlled control reverts) → mutation proof M4
  (a control that renders but does not commit turns the Sunday window pin red at
  `Expected "2026-07-19" / Received "2026-07-20"` while the 周一 control stays green). The keyboard
  VALUE-CHANGE is deliberately NOT pinned: headless Chromium on macOS opens the OS popup instead of
  moving the selection (ArrowDown / ArrowRight / Alt+ArrowDown / End / ArrowUp all probed), so
  pinning it would be a platform-dependent pin — the control's nativeness, accessible name and Tab
  position are pinned instead. **010.2 gates** (green on `cace228`): root vitest 32 files / 212
  tests, root + web + core typechecks exit 0, full Playwright **284 passed**, `build:gate` exit 0,
  `openspec validate --specs` 4 passed, write-isolation before/after snapshots identical,
  `web/next-env.d.ts` + `web/tsconfig.json` unchanged with the distDir still importing
  `./.next/dev/types/routes.d.ts`, the 002 baseline PNGs byte-identical, the UAT dev server on 3210
  still **PID 53795** and 3211 free.
- **010.2's independent Checker returned `ALL GREEN` / `SATISFIED_CANDIDATE`** (no Blocker, no
  Major, no behavior defect). It re-derived the load-bearing proofs itself instead of trusting the
  ledger: **M4 re-applied independently** (the popover's `onChange` commit path neutered, with 3211
  confirmed FREE first so Playwright's `reuseExistingServer: !process.env.CI` could not reuse a
  stale server and skip the `.next-e2e` rebuild) → the Sunday pin red at
  `Expected: "2026-07-19" / Received: "2026-07-20"`, the refused-commit pin red, and **the 周一
  control green** (2 failed / 3 passed), restored byte-identically; **RED 1 reproduced verbatim**
  (the `14 × locator resolved to 0 elements / unexpected value "0"` string) and **RED 2 reproduced**
  (`element(s) not found`) by reconstructing the pre-010.2 and intermediate states, each restored
  byte-identically. Its gate run: root vitest 32 files / 212 tests, three typechecks exit 0, full
  Playwright **284 passed (2.8m)**, `build:gate` exit 0, `openspec validate --specs` 4 passed, the
  write-isolation tracked form clean, 0 stray artifacts in the source/test paths, `next-env.d.ts` +
  `tsconfig.json` unchanged with the distDir still importing `./.next/dev/types/routes.d.ts`, the 002
  baseline PNGs byte-identical, 3210 = **PID 53795** throughout and 3211 free at the end. **The
  STRICT tree-empty form FAILS with exactly one line, `?? docs/`** — the human's WAIVED clause,
  reported as WAIVED and NOT met, never as a pass. Its ONE **Minor record** finding is fixed in the
  ledger: the "green from the start" wording had covered three pins, but the Checker's own pre-010.2
  reconstruction gave 4 failed / 1 passed, so only the absent-on-load pin was green before the
  implementation — no assertion was weakened. Its limits: the `tdd` skill invocation and the
  chronological RED→GREEN order are Builder-attested only; 010.1's M1–M3 were not re-derived; and
  "survives a reload" for the UI path and "the views agree" after a UI-driven change hold by
  composition across the core, API, 008.2 and 010.2 pins, not by one end-to-end UI→all-views pin.
- **010.2 still needs the slice-level Reviewer's trust audit**; the Compound Gate and the slice
  Goal Gate follow. The expected slice verdict is **SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN**
  (acceptance item 9's tree-empty clause), unless a later finding says otherwise.
- **The 010.1 records write is CLOSED (2026-10-21).** The 010.1 Compound Gate learning write
  (`loop/LESSONS.md`) + the 010.1 ledger/CURRENT/STATE records went to an incremental Reviewer:
  round 1 returned **BLOCK** on six record findings — one HIGH (`base` in CURRENT.md pointed at the
  wrong diff base: `context-pack.sh` feeds it to `git diff --name-only`, so the 010.2 reviewer's
  inventory would have included 010.1's 10 paths), one fabricated figure (a "20x" ratio in
  LESSONS.md that nothing in the repo supported), one misattributed evidence chain, two
  near-duplicate lessons that belonged merged into existing Active Lessons, and two understatements
  (the "all 8 gates are green" phrase, and the carried-forward open points dropped by the checkpoint
  replacement) — and round 2 returned **PASS** with five further non-blocking findings (the
  `base`-advance wording, two pointer ranges, a quoted command missing its pathspec, the context
  pack's byte budget, and the operative-versus-absolute phrasing). All eleven are fixed: the records
  landed in `e5fe108`, and the pack one was completed in `94ecbae` (the derived Active Lessons
  section is now capped at 8000 B and the budget raised to 64000; the underlying bound stays a
  deferred harness capability in `loop/TODO.md`).
- **Compound Gate done for 010.1**: four new Active Lessons were drafted, and the incremental Reviewer
  merged two of them into existing lessons rather than appending them: the final result is TWO new
  standalone Active Lessons — rebuild the core before a core-side mutation proof, and quote the
  command you actually ran (an escaped pipe is a BRE alternation, not a literal one) — plus two
  increments folded into existing blocks (sub-second timestamp pins freeze the clock and assert an
  exact instant; the write-isolation gate's operative form is before/after snapshot EQUALITY, not
  "the tree is empty").
- **Next bounded action:** a **slice-level Reviewer** audits whether 010.2's diff, its evidence and
  the completion claim are trustworthy, then the **Compound Gate**, then the **slice Goal Gate**. The
  `workspace-settings` truth file ALREADY EXISTED (it was added at the acceptance commit
  `fdd38a9`), so 010.2 **UPDATED** it rather than creating it, and the scenario "The week
  start cannot be changed (open gap)" — whose clause "a Sunday workspace cannot be produced through
  the app" was false at the API level once 010.1 made the write path real — was RENAMED to "can be
  changed from the settings surface" through the repo's change-proposal → archive route.
- **Open, deliberately (recorded, not pinned):** a two-field PATCH performs two separate core writes,
  so a failure in the second can leave a partial write (all validation still precedes all writes, so
  every REJECTED body writes nothing); the route's error string hardcodes the enum values in prose
  (not a union declaration, no change now); `commitWeekStart` had no caller until 010.2 gave it one
  (the web tsconfig does not enable `noUnusedLocals`, so the gap never failed a typecheck); the truth
  layer's "a settings change is not undoable" scenario is true by construction but unpinned. **Carried-forward open points from 007/009 are
  unchanged and still open** (they are NOT superseded): the FilePanel inspector-rail observation
  (never reproduced at 1280×800), the four deferred engineering candidates (the `timeline-layout`
  module split, the `applyMove` options-object refactor, the `TimelineBar`/`TimelineSpanBar` markup
  dedup, the `plainDate`/`date` naming alignment), the three 009-era unpinned truth-layer scenarios
  ("an outside click does not dismiss the dialog", "改期明天 moves a spanning item's end", "标记完成
  preserves the dates"), and the note that `.local-data/default-workspace` was never written. See
  `.omx/drafts/2026-10-20-slice-010-product-reentry.md:66-67` (the `.local-data/default-workspace`
  note) and `:86-99` (the FilePanel observation, the three unpinned truth-layer scenarios and the
  four engineering candidates), and `specs/009-view-consistency-completion/spec.md:85`. Slice 010's
  own Deferred table (8 items, each with a reason) does NOT close them either — its LAST item IS the
  same three unpinned truth-layer scenarios, DEFERRED rather than closed, and the other seven are
  010's own exclusions.
- **Human ruling on the untracked `docs/prd/*` files — 2026-10-21: KEEP them and amend the gate's
  wording.** They are another line's live, still-unaccepted proposal (the PRD was rewritten at 13:20
  that day; its README calls it "DRAFT — 人工暂未接受为合同" and holds the only surviving copy of the
  PRD storage convention that `loop/spec-flow.md` lost in the roll-back), so deleting them would
  destroy another line's active work and a pending human decision — and 010's contract forbids
  touching `docs/prd/` anyway. `loop/VERIFIERS.md`'s 010 section now carries the write-isolation
  gate in three forms: tracked-clean (`git diff --exit-code && git diff --cached --exit-code`), no
  stray artifacts inside the source/test paths (`git ls-files --others --exclude-standard -- web/app
  web/e2e tests packages src`, which is exactly where a leftover probe spec would be collected by
  the next run — the 008.4 incident), and the STRICT empty-tree form kept as the slice-CLOSURE
  expectation. **The human WAIVED the strict form for slice 010 on the same day (2026-10-21,
  "豁免该项"):** acceptance item 9's clause "the final `git status --porcelain` is empty" is
  **waived, not met** — it cannot hold while another line's live PRD drafts stay in the tree. The
  criterion text is NOT re-written (`specs/010-week-start-reachability/spec.md:202` still reads it),
  and the REST of item 9 (root vitest, three typechecks, the full Playwright suite, the
  `.next-gate` production build, `web/next-env.d.ts` still importing `./.next/dev`, 3210
  untouched, 3211 free) must be MET and verified at the slice gate. The waiver is recorded in the
  slice ledger, `loop/CURRENT.md`, `loop/STATE.md` and `loop/VERIFIERS.md`'s 010 section —
  deliberately NOT in the OpenSpec truth layer, which carries BEHAVIOR truth and not
  verification-workflow decisions. **Slice 010 therefore closes as SATISFIED WITH ONE CLAUSE WAIVED
  BY THE HUMAN, not SATISFIED outright.** Still open, unrelated to the waiver:
  `loop/spec-flow.md`'s PRD-storage convention is still missing — the surviving copy is
  `docs/prd/README.md`, and that README says the human applies it once the other session ends.
- Not verified by anyone: the chronological RED→GREEN order of 010.1's units (both pins enter history
  at `241c3a7`, so no intermediate commit exists — the failure strings are authentic and re-derivable,
  the sequence is not derivable from the tree), and the `tdd` skill invocation (attested by the
  Builder's session record). Slice 009's provenance, unchanged: closed SATISFIED with **no item
  waived**; slice 008 closed SATISFIED with ONE ITEM WAIVED BY THE HUMAN (the `nested-interactive`
  a11y entry stays OPEN).
- **Harness fix (2026-10-21):** the incremental Reviewer found that `loop/context-pack.sh --role
  <role>` exited **2 for every role** — the pack needed 41457 B against a 24000 B default, so the
  harness's own mandated first step (`AGENTS.md:3`) failed and every agent had to read the files by
  hand. Raising the default was NOT a bound: the pack grew past 48000 again (49545 B) as the waiver
  records landed, and the refusal recurs for every role. So the fastest-growing DERIVED section —
  **Active Lessons** — is now capped at 8000 B with a marker naming the canonical file (the pack is
  derived context; its own header says the canonical files remain authoritative), while the
  RECOVERY CHECKPOINT is deliberately not capped, and the default budget is 64000. All four roles
  render at ~45.4 KB. The underlying bound is still unset, and the Reviewer also found that
  `split_scope` splits the prose `frozen_scope` on commas, so the git pathspecs match nothing and
  `changed_path_count` is 0 regardless of `base` (the base steers only the diff fingerprint). Both
  are recorded as deferred harness capabilities in `loop/TODO.md` rather than fixed ad hoc.
- Process hazard on record (2026-10-20): **two sessions acted as Orchestrator on this worktree at
  once.** A parallel session ("调研项目管理产品并输出增量PRD") wrote `docs/prd/*` and rewrote
  `loop/CURRENT.md` + `loop/spec-flow.md`; a `git checkout`-style revert of those two files also
  discarded this session's uncommitted `CURRENT.md` edit, and the parallel session's own
  `loop/spec-flow.md` PRD-storage convention was lost with it. `loop/README.md` allows only one
  Orchestrator per worktree to write `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning
  artifacts. The human rolled that session back on 2026-10-21; the `docs/prd/` files were left on
  disk untracked and are NOT committed by this slice.
- Process notes: fingerprints are handoff-carried and are not written into the evidence file — the
  Checker's independent recomputation disagreed with the Builder's, so a recorded fingerprint is not
  evidence; and `cmd | tail && echo OK` takes tail's exit code — gate commands get an explicit
  `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`.

Replace this checkpoint rather than appending a progress log.
