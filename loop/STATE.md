# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** the **verification-hygiene** unit is **CLOSED** — its Goal Gate was **SATISFIED on
  2026-11-16** and acceptance item 13 is **MET**. The contract is `specs/verification-hygiene/spec.md`
  (`contract_anchor: Accepted Scope`); the unit's evidence ledger is `specs/verification-hygiene/tasks.md`. The
  pointer still carries THIS unit's contract because it is the unit that just closed (the 011.5 / VH.3 precedent:
  the closing commit keeps the closed unit in the pointer, and the next unit's transition happens when its work
  opens). Machine status, verdicts, fingerprint and the next action live in `loop/CURRENT.md`, which wins over this
  checkpoint.
- **Why item 13 is MET.** Its ONE non-measurable clause — "**3210 is PID 53795 and untouched**" — was unsatisfiable
  literally: the human's UAT dev server has been down since the host rebooted, and the only way to satisfy the
  literal check would be to start that server with that exact PID, which this line must never do. On **2026-11-16 the
  human ratified the observed-state reading** (questionnaire `ask_ee68bd70ef6f1f6956cb2d69`, option a): the
  service's observed state is recorded as measured, and the run must not start, stop or restart it. That preserves
  the clause's intent and is **STRONGER** than the literal PID check (it forbids three actions where the literal one
  forbade one). **So item 13 is MET under the human's ruling — not waived — and no criterion is narrowed.** The
  ruling is recorded OUTSIDE the Objective Acceptance block, so the block's md5 stays `a52af65cd42023ae2dd4e50a1e0c20d5`.
- **The unit's own work, all landed.** VH.1 is CLOSED (SATISFIED at its Goal Gate, 2026-10-24); VH.2 is built and
  independently audited (its Goal Gate waited on item 13, which this unit's Goal Gate has now decided); VH.3 is
  CLOSED (SATISFIED; built, checked and reviewed on 2026-11-10, COMMITTED as `f032ec1` on 2026-11-14); and 011.5 —
  the one unit that had to land before item 13 could be re-measured — landed on 2026-11-14 (committed as `353aee2`),
  closing the last date-dependent red. Every truth-layer change rode exactly ONE archived change proposal per unit.
- **The gates on the COMMITTED tree at `353aee2`, measured 2026-11-14** — the full Playwright suite green, root
  vitest, the three typechecks, `build:gate`, `openspec validate --specs`, the tracked write isolation clean, no
  stray artifact, `web/next-env.d.ts` still importing `./.next/dev`, the 002 baseline PNGs byte-identical, and 3211
  free before and after every Playwright run. **The measured figures and the tree they were measured on are in
  `specs/verification-hygiene/tasks.md`'s rows for this unit's Goal Gate (its gate measurement and its Goal Gate verdict).** The `git diff --exit-code` clause is worded
  for the **POST-COMMIT** tree and was measured on the committed tree at `00ef2de` (2026-11-16): `git diff --exit-code`
  and `git diff --cached --exit-code` both exit 0 with ZERO tracked modifications. 3210 was observed only (no
  listener, PID 53795 absent); nothing in this line started, stopped or restarted it.
- **The human's rulings on record.** (1) 2026-10-26 (`ask_cb260b61986b376207d2a678`): 011's promise is read as "as far
  as the axis can reach"; the correction is its own bounded unit (011.5); the Active Lessons' first prune is ordered,
  scope two; 011.3 and 011.4 are accepted as a whole at the recommended values. (2) 2026-10-26
  (`ask_d09db36491b8bc2bc118a3e6`, the human's "按你的"): the month-calendar red becomes VH.3, and the lessons file
  is the INBOX — at every merge or gate pass the qualifying rules are distilled into the root `AGENTS.md` and that
  file is then compressed with the `agents-md-slim` skill. The 011.4 rank question CLOSED on 2026-10-27: the rank
  stays scoped **per visible week**. (3) 2026-11-05: one incremental Reviewer ends a chain (a PASS closes it and its
  findings are recorded, not re-audited; only a BLOCK reopens it, over the changed lines alone; an attempt lost to a
  transport error carries no verdict and is not a round); the digested candidates are **DELETED** from the inbox and
  their one-line pointers live in `loop/LESSONS-ARCHIVE.md`. (4) 2026-11-16: the 3210 clause's observed-state
  reading is ratified — see above.
- **The Active Lessons.** The section measures **22944 B / 22 blocks** against the 24000 B cap — the cap is NAMED in
  bytes but COMPARES characters (`${#body}`), so the two figures differ by the section's non-ASCII content, and the
  pack renders the section untruncated. The `## Candidate Inbox` is **empty**: its 18 entries were digested and
  DELETED on 2026-11-05, their pointers archived. The root `AGENTS.md` carries the distilled rules.
- **Acceptance integrity.** Both Objective Acceptance blocks are byte-identical
  (`a52af65cd42023ae2dd4e50a1e0c20d5` and `2e9716f74f2d2810beab49f757b0aa4c`); the 3210 clarification was recorded
  OUTSIDE them, so no criterion was narrowed, reordered or waived. VH.3 was a recorded **scope extension** (the
  human's order), not a narrowing.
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
  on, and must be labelled with that tree. A closed unit's evidence rows are not rewritten: a later change to their
  subject is recorded in a NEW row that says which rows it supersedes.
- **Evidence location:** `specs/verification-hygiene/tasks.md` for this unit (VH.1 / VH.2 / VH.3, its gate measurement
  and its Goal Gate verdict); `specs/011-gantt-time-axis/tasks.md` for 011.5 (and 011.1 / 011.2) and for the note
  that supersedes 011's earlier PENDING declarations.
- **Next bounded action:** **unit 011.3 — the timeline's landing ghost** (contracted 2026-10-26 in
  `specs/011-gantt-time-axis/spec.md`'s section "The human's 2026-10-24 request — units 011.3 and 011.4"). Open the
  pointer's transition INTO 011.3 in the working tree — `contract`, `contract_anchor`, `current_unit: 011.3`,
  `state: UNIT_011_3_BUILDER`, `base` → the hygiene unit's closing commit, and the three verdict fields CLEARED,
  which is what unfreezes the product write surface — then run the house's TDD preflight and dispatch the Builder.
  011.4 follows 011.3; Direction 2's T1 follows them. No push, no deploy.

Replace this checkpoint rather than appending a progress log.
