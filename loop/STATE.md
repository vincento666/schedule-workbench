# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** the **verification-hygiene** unit's own Goal Gate, at `specs/verification-hygiene/spec.md`
  (`contract_anchor: Accepted Scope`). Its bounded units have all landed: **VH.1 is CLOSED** (SATISFIED at its Goal Gate,
  2026-10-24), **VH.2 is built and independently audited** (its Goal Gate waits on this unit's acceptance item 13 —
  the item this unit's Goal Gate is now deciding), and **VH.3 is CLOSED** (SATISFIED; built, checked and reviewed on
  2026-11-10, COMMITTED as `f032ec1` on 2026-11-14). The one unit that had to land before item 13 could be
  re-measured, **011.5, landed on 2026-11-14** (committed as `353aee2`), closing the last date-dependent red. The
  pointer's active contract is now THIS unit's spec; machine status, verdicts, fingerprint and the next action live in
  `loop/CURRENT.md`, which wins over this checkpoint. The unit's evidence ledger is `specs/verification-hygiene/tasks.md`.
- **The unit's Goal Gate — MEASURED 2026-11-14: item 13 is UNMET and the Goal Gate is WAITING_HUMAN.** Every
  **measurable** clause of acceptance item 13 is met on the **COMMITTED tree at `353aee2`** — the full Playwright
  suite green, root vitest, the three typechecks, `build:gate`, `openspec validate --specs`, the tracked write isolation
  clean, no stray artifact, `web/next-env.d.ts` still importing `./.next/dev`, the 002 baseline PNGs byte-identical, and
  3211 free before and after every Playwright run. **The measured figures and the tree they were measured on are in
  `specs/verification-hygiene/tasks.md`'s row for this unit's Goal Gate** (measured 2026-11-14 on the tree at `353aee2`).
  The `git diff --exit-code` clause is worded for the **POST-COMMIT** tree and is measured on the committed tree that
  closes this unit. **The ONE outstanding clause is "3210 is PID 53795 and untouched"** — unsatisfiable literally, because
  the human's UAT dev server has been down since the host rebooted and the only way to make it hold would be to start
  that server with that exact PID, which this line must never do. The clause's intent ("this line never touches the
  human's UAT dev server") is preserved and is in fact **STRONGER** under the observed-state reading — the service's
  observed state is recorded as measured, and the run must not start, stop or restart it — which is recorded as a
  post-acceptance ruling OUTSIDE the Objective Acceptance block and is **PENDING THE HUMAN'S CONFIRMATION**. **Item 13
  is therefore recorded UNMET, not waived**, and the unit's Goal Gate is **WAITING_HUMAN**. 3210 was observed only (no
  listener, PID 53795 absent); nothing in this line started, stopped or restarted it.
- **Why both date-dependent reds are closed.** The month-calendar pin dropped onto `today + 7`, which does not exist in
  the rendered grid on a month-end; VH.3 reads the drop target out of the **rendered** grid instead. The 011.1
  timeline pin asserted an exact scroll that the axis clamps by 156 px when today is the last day of the visible week;
  011.5 derives the expectation from the surface under test (`scrollLeft === min(desired, maxScroll)`) and keeps the
  old exact geometry wherever the desired scroll is reachable. The house's own 008.4 lesson names the shape: a pin
  must survive the calendar moving.
- **The human's rulings on record.** (1) 2026-10-26 (`ask_cb260b61986b376207d2a678`): 011's promise is read as "as far
  as the axis can reach"; the correction is its own bounded unit (011.5); the Active Lessons' first prune is ordered,
  scope two; 011.3 and 011.4 are accepted as a whole at the recommended values. (2) 2026-10-26
  (`ask_d09db36491b8bc2bc118a3e6`, the human's "按你的"): the month-calendar red becomes VH.3, and the lessons file
  is the INBOX — at every merge or gate pass the qualifying rules are distilled into the root `AGENTS.md` and that
  file is then compressed with the `agents-md-slim` skill. The 011.4 rank question CLOSED on 2026-10-27: the rank
  stays scoped **per visible week**. (3) 2026-11-05: one incremental Reviewer ends a chain (a PASS closes it and its
  findings are recorded, not re-audited; only a BLOCK reopens it, over the changed lines alone; an attempt lost to a
  transport error carries no verdict and is not a round); the digested candidates are **DELETED** from the inbox and
  their one-line pointers live in `loop/LESSONS-ARCHIVE.md`.
- **The Active Lessons.** The section measures **22944 B / 22 blocks** against the 24000 B cap — the cap is NAMED in
  bytes but COMPARES characters (`${#body}`), so the two figures differ by the section's non-ASCII content, and the
  pack renders the section untruncated. The `## Candidate Inbox` is **empty**: its 18 entries were digested and
  DELETED on 2026-11-05, their pointers archived. The root `AGENTS.md` carries the distilled rules.
- **Acceptance integrity.** The hygiene contract's Objective Acceptance block is byte-identical
  (`a52af65cd42023ae2dd4e50a1e0c20d5`) and this unit did not edit it: the rewritten post-acceptance ruling sits
  OUTSIDE the block, so no criterion is narrowed, reordered or waived. VH.3 was a recorded **scope extension** (the
  human's order), not a narrowing. 011's block is byte-identical too (`2e9716f74f2d2810beab49f757b0aa4c`).
- **Harness facts on record.** The context pack's total budget is 96000 B and the Active Lessons cap 24000 B. The
  prune rule EXISTS (2026-10-24, at the top of the Active Lessons section) and its first application ran on 2026-10-26
  on the human's order. The `split_scope` manifest defect, the gate-log overwrite, the fingerprint's untracked-file
  stream, the "child turn without a verdict" gap, the sub-agent tool deviation and the harness's frozen server-side
  today stay deferred in `loop/TODO.md`.
- **Process notes.** Fingerprints are handoff-carried and are NOT written into the evidence file — the ledger rows
  name the fingerprint's presence, never its value; the pointer's `review_fingerprint` field is the one place it is
  written. The fingerprint's order is fixed: write the pointer first, compute it LAST over the final content, write
  the field after, and re-verify — a prose comment beside a stripped field is itself inside the hash. Gate commands get
  an explicit `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`; `cmd | tail && echo OK` takes
  tail's exit code and is banned. One Orchestrator per worktree writes `CURRENT.md` / `STATE.md` / `VERIFIERS.md` /
  learning artifacts. A pointer to a test or a symbol is cited by TITLE or SYMBOL, never by a line number, unless it
  is bound to the commit it was measured on. A count in an evidence record is a claim about the tree it was measured
  on, and must be labelled with that tree.
- **Evidence location:** `specs/verification-hygiene/tasks.md` for this unit (VH.1 / VH.2 / VH.3 and the unit's own
  Goal Gate row); `specs/011-gantt-time-axis/tasks.md` for 011.5 (and 011.1 / 011.2).
- **Next bounded action:** **the human's ruling on the 3210 clause** — `loop/CURRENT.md`'s `next` field carries the
  full statement. If the human backs the observed-state reading, item 13 is MET and this unit closes with a recorded
  **ruling** (not a waiver); if the human declines it, item 13 is recorded **WAIVED, not met**, the 008 pattern.
  Either way the pointer then moves to 011.3 / 011.4 (contracted, not started) and then Direction 2's T1. No push, no
  deploy.

Replace this checkpoint rather than appending a progress log.
