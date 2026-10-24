# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** the **verification-hygiene change unit** at
  `specs/verification-hygiene/spec.md` — **ACCEPTED by the human on 2026-10-24, as drafted**
  (questionnaire `ask_de73b64763a43d627f9fa7ae`). The write surface is open for this unit's units
  (`loop/CURRENT.md` `status: contracted`), and the Objective Acceptance block (16 items) was not edited
  at acceptance — its md5 is `a52af65cd42023ae2dd4e50a1e0c20d5`.
- **Unit state: VH.1 is CLOSED — SATISFIED at its Goal Gate on 2026-10-24. VH.2 is OPEN.**
  `current_unit` is **VH.2** and `state` is `UNIT_VH_2_BUILDER`.
- **VH.1's verdict chain (all roles, in order).** Builder `e48218c` (four e2e pins, each proven RED by a
  recorded, reverted mutation; the truth layer's date-level SPAN wording through the archive route; the
  Active Lessons prune rule at `f10c196`) → Checker round 1 **SATISFIED_CANDIDATE** (0 Major + 6 Minor) →
  the human's post-acceptance **RULING** on VH.1.2's unsatisfiable phrase (`ask_204c2a21d344ac8bff3b0b48`,
  nothing relaxed) → Reviewer trust audit **PASS WITH FINDINGS** (0 Major + 6 Minor) → repair round 1
  `585bcfc` → incremental Reviewer 1 **PASS** (3 medium + 3 low) → repair round 2 `98ba0c6` (a
  reproducible FALSE GREEN and a field set that missed every write's `version`/`updatedAt` bump) →
  incremental Reviewer 2 **PASS** (1 medium + 5 low) → repair round 3 `fbe39cd` (the prototype-chain guard
  and the request-log coupling) → incremental Reviewer 3 **PASS** (2 medium + 3 low), dispositioned at
  `330b5a6` → the Compound Gate's eight Candidate Inbox entries → the learning write's incremental Reviewer
  **PASS WITH FINDINGS** (1 medium + 6 low), dispositioned at `51c6520`.
- **VH.2 — what it is (the contract's VH.2 and VH.2b sections).** Four bounded fixes, each with a RED
  before it: the settings surface's per-field error element; the empty timeline's axe scan and its
  `scrollable-region-focusable` violation; the tier control's first click after a drag; the unchecked
  `Object.entries` downcast — plus the controlled-revert question settled by REPRODUCTION (fixed with a
  RED pin, or refuted with recorded evidence). Every behavior it changes is carried in `openspec/specs/`
  through exactly ONE archived change proposal; no truth scenario may be weakened or deleted.
- **The facts already re-read in the source for VH.2** (the Builder must re-derive them, not trust this
  list): the settings popover holds ONE `error` state and renders ONE `role="alert"` paragraph for both
  fields; `WEEK_START_OPTIONS` casts `Object.entries(...)` to `[WeekStart, string][]` without a check; the
  timeline axe scan seeds a `time_block` before scanning, so it only ever scans a POPULATED timeline; the
  tier buttons bind `onClick` and nothing handles dnd-kit's post-drag click suppression; and
  `adapter.updateWeekStart` awaits an UNGUARDED `fetch`, so a transport failure rejects past the popover's
  `void` call (no `setError`, no re-render, the CONTROLLED `<select>` keeps the user's un-committed value),
  and a SECOND consecutive identical refusal hits React's `useState` eager bailout with the same visible
  consequence.
- **What the closed slice delivered (why the debt exists).** The timeline had two time axes that did
  not agree: the row axis carried a time and the column axis was seven separate cells with gutters,
  so a bar's width was not its duration. 011 gave the view **one continuous wall-clock axis** over
  the visible week — equal adjacent day segments, an undrawn tiered snapping grid that is ALSO the
  zoom — a title-bearing vertical axis, and the same axis now carries the **drag and the resize**:
  a timed bar's start follows the pointer with its duration preserved, the edge resize is
  tier-granular, and timed blocks (a `time_block` included) expose edge handles.
- **The two waivers (2026-10-23, questionnaire `ask_46540e78a0d137e7074c076e`).** (a) The narrowest
  bar's 2 CSS px grab affordance is **WAIVED, NOT MET** — the necessary consequence of acceptance item
  6, which REQUIRES the edge handles and is itself MET. Deferred to a later unit. (b) The house rule
  that a diff fingerprint never lives in the evidence file is **WAIVED for 011.1's two closed rows only**.
- **Acceptance integrity.** 011's items 1–14 are MET and were NEVER narrowed: the Objective Acceptance
  block is byte-identical (`2e9716f74f2d2810beab49f757b0aa4c`) from `ddaf555` onward. The hygiene
  contract's own block is byte-identical (`a52af65cd42023ae2dd4e50a1e0c20d5`) from acceptance onward. The
  human's VH.1.2 phrase is carried as a post-acceptance RULING, never as a change to a criterion.
- **The human's 2026-10-24 rulings (questionnaire `ask_30f385d083882597f507623d`, option a on all
  three).** (1) The team-project-workbench PRD
  (`docs/prd/2026-10-20-team-project-workbench-prd.md`) is **accepted as Direction 2's product
  intent**. (2) Direction 2's T1–T4 materialize as **`specs/012-*` … `specs/015-*`**, and the PRD file
  itself stays **untouched** in another line's untracked `docs/prd/` directory. (3) The **hygiene debt is
  cleared FIRST, as an independent unit**, and only then does Direction 2's T1 open.
- **Pending human decisions.** (1) The **Active Lessons' first prune** — the section is at 23873 B against
  the 24000 B cap, so VH.1's eight new lessons stayed in the Candidate Inbox (nothing deleted, nothing
  promoted, nothing truncated); the overflow was surfaced twice (`ask_0cf2219e510c16902e0d8366`,
  `ask_3ea47816607f3c8ba4616231`) and re-surfaced with the measured scopes (scope one 23849 B / 151 B of
  headroom, scope two 23231 B / 769 B, scope two recommended; seven of the eight lessons ride those
  scopes and the bounded-probe-window rule is the next prune cycle's candidate). (2) The **011.3 / 011.4
  Contract Gate** — the acceptance criteria are drafted and the questions put; the execution order is
  VH.2 → 011.3 → 011.4 → Direction 2 T1.
- **The gates on the current tree.** Root vitest 32 files / 217 tests; three typechecks exit 0; the full
  Playwright suite 300 passed; `build:gate` exit 0; `openspec validate --specs` 4 passed; the write
  isolation clean; no stray artifacts; the distDir restored; the 002 baseline byte-identical; **3210 =
  PID 53795 untouched**; 3211 free before and after every run. `docs/` is another line's untracked
  directory — read-only, never modified, staged or committed by this line.
- **Harness facts on record.** The context pack's total budget is 96000 B and the Active Lessons cap
  24000 B. The prune rule EXISTS (2026-10-24, at the top of the Active Lessons section in
  `loop/LESSONS.md`; the human ruled that introducing it deletes no lesson and the cap was NOT raised).
  The section is at **23873 B / 23871 characters** — 127 B of headroom — and the eight VH.1 lessons are in
  the Candidate Inbox, which the pack does not emit and which therefore cannot truncate. The
  `split_scope` manifest defect, the gate-log overwrite, the fingerprint's untracked-file stream and the
  "child turn without a verdict" gap stay deferred in `loop/TODO.md`.
- **Process notes.** Fingerprints are handoff-carried and are NOT written into the evidence file — the
  ledger row for a reviewed surface names the fingerprint's presence, never its value. Gate commands get an
  explicit `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`; `cmd | tail && echo
  OK` takes tail's exit code and is banned. One Orchestrator per worktree writes `CURRENT.md` / `STATE.md`
  / `VERIFIERS.md` / learning artifacts. A background child turn can end WITHOUT its verdict while
  reporting `succeeded` — the Orchestrator must check for the report block itself. The truth-layer archive
  route has TWO traps (revert the truth file FIRST, re-paste `## Purpose` by hand) and is RE-RUNNABLE from
  the committed tree. A ledger cell must never carry a literal pipe; prefer a pipe-free command form. A
  pointer to a test or a symbol is cited by TITLE or SYMBOL, never by a line number, unless it is bound to
  the commit it was measured on.
- **Evidence location:** `specs/verification-hygiene/tasks.md` for this unit; slice 9's evidence stays
  in `specs/011-gantt-time-axis/tasks.md`, and the re-entry review that routed the candidates is
  `.omx/drafts/2026-10-23-slice-011-product-reentry.md` (`ad5007d`).
- **Next bounded action:** **VH.2's Builder** — the four bounded fixes plus the controlled-revert
  reproduction, each with an observable RED before its fix, one archived truth proposal, and the full gate
  set green on the final tree. Then VH.2's Checker round and its own Reviewer, then the unit's Goal Gate.
  The two units the human added to slice 011 on 2026-10-24 (011.3 the landing ghost, 011.4 the
  user-controlled persisted row order) follow this unit, and Direction 2's Open Loop alignment follows
  them. No push, no deploy.

Replace this checkpoint rather than appending a progress log.
