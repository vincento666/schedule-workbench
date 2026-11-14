# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** the **verification-hygiene** change unit at `specs/verification-hygiene/spec.md`, whose two bounded
  units have both landed: **VH.3 is CLOSED (2026-11-10)** — "The month grid's date-boundary pin: derive the target from the
  grid", its five objective acceptance items met — and **011.5 is CLOSED (2026-11-14)** — "The current day at the left edge, as
  far as the axis reaches", its eight objective acceptance items met. Both units' own Goal Gates are **SATISFIED**. With both
  date-dependent reds closed, the HYGIENE unit's acceptance item 13 is **RE-DECIDABLE**: it is **not** declared met here — it is
  re-measured on the committed tree by the hygiene unit's own Goal Gate. The pointer's active contract is 011's spec
  (`specs/011-gantt-time-axis/spec.md`), because the unit it last carried was 011.5; machine status, verdicts, fingerprint and the
  next action live in `loop/CURRENT.md`, which wins over this checkpoint. The unit's section in the contract carries its scope, its **five** objective acceptance items, its
  RED/TDD plan and its non-goals; its evidence ledger is `specs/verification-hygiene/tasks.md`. Machine status, verdicts,
  fingerprint and the next action live in `loop/CURRENT.md`, which wins over this checkpoint.
- **The human's two 2026-10-26 rulings.** (1) Questionnaire `ask_cb260b61986b376207d2a678` and the human's own "统一" and
  "同意": 011's promise that the current day is at the left edge of the viewport is read as "as far as the axis can reach";
  the correction goes to a separate bounded unit of slice 011 (011.5); the Active Lessons' first prune is ordered, scope
  two; 011.3 and 011.4 are accepted as a whole at the recommended values. (2) Questionnaire `ask_d09db36491b8bc2bc118a3e6`
  ("按你的"): the month-calendar date-boundary red becomes **its own bounded unit — VH.3, here**; and the lessons file is
  the **INBOX** — at every merge or gate pass the qualifying rules are distilled into the root `AGENTS.md` and that file is
  then compressed with the `agents-md-slim` skill. The 011.4 rank question was **CLOSED on 2026-10-27**: the rank
  stays scoped **per visible week**, confirmed by the human — a timed block may span several weeks, so the rows
  cannot be ordered "by the block" as a whole; the timeline shows the visible week and the user moves between
  weeks with the week navigation (the human said "方向键"; the shipped navigation is the 上周 / 下周 button
  pair). The global single order was considered and declined. The Active Lessons' drain
  (the delivered rules leaving the Active section) is **deferred to the next prune cycle** by the human's
  "顺延", because draining them now would edit evidence-bearing text that four reviews have audited.
- **Why VH.3 exists, in one derivation.** The e2e test "004.UAT month: the drag overlay matches the month chip's size" drops
  onto `today + 7`, while the month grid renders only whole weeks of the current month plus its leading and trailing days (`buildCells` — a whole number of weeks, so the grid ends on a Sunday).
  On 2026-10-26 the target is 2026-11-02 and October's grid ends at 2026-11-01, so the target cell does not exist and the
  locator times out. The pin is **red on 2026-10-26 … 2026-10-31 and green from 2026-11-01**. The e2e workspace's week start
  is `monday` (the seed route sets it), so those figures are exact. It is a **test** defect — the month grid is correct — and
  the house's own 008.4 lesson names the shape: a pin must survive the calendar moving.
- **The verification-hygiene unit, one step behind.** VH.1 is **SATISFIED** (closed 2026-10-24). VH.2 is built (`937cece`),
  checked (`578e358`), repaired (`b38a25c`) and independently audited (**PASS WITH FINDINGS**, risk medium, 1 Major +
  2 medium + 3 low); its Major is acceptance item 13, and the Reviewer PROVED that failure pre-dates the unit (identical
  numbers on the pre-repair file AND on the unit's base file). **VH.2's Goal Gate is therefore WAITING**: item 13 is recorded
  as **UNMET, not waived**. **VH.3 closes one of the two date-dependent reds; 011.5 closes the other. Item 13 stays UNMET
  until BOTH land.**
- **Slice 011's state.** 011.1 and 011.2 are SATISFIED; **011.5 is CONTRACTED and OPEN** — the truth-and-pin correction of
  011's promise, plus the rewritten 011.1 pin with the two mutations A/B. It runs **after** VH.3, because 011.5's own gate
  is "the FULL suite green on the final tree" and the month-calendar red would keep it red. 011.3 and 011.4 are CONTRACTED
  and nothing is executed.
- **The Active Lessons: the SECOND prune is DONE (2026-11-05, on the human's order) — and the Candidate Inbox is
  EMPTY.** The first prune of 2026-10-26 (scope two) took the section from 23873 B to 23649 B / 28 blocks, and the
  human's 2026-10-27 "顺延" deferred the drain of the rules already delivered into `AGENTS.md`. The human's 2026-11-05
  ruling ("消化了的直接删除，保留的指针归档，不再当 inbox 被读到") ordered that drain. The section now measures
  **22944 B / 22 blocks** against the 24000 B cap — **1056 B / 1188 characters** of headroom. (The cap function compares
  `${#body}`, so the pack's own `section()` output is 22944 characters in the C locale and 22812 under LC_ALL=C.UTF-8;
  the cap is NAMED in bytes but COMPARES characters — see the `loop/TODO.md` row "The Active Lessons cap compares CHARACTERS
  while it is named BYTES". The pack renders the section untruncated.) The `## Candidate Inbox` is **empty**: its 18
  entries (7 `promoted`, 11 `inbox`) were digested and DELETED, and their one-line pointers live in
  `loop/LESSONS-ARCHIVE.md`, which no Loop reads and which is not a gate. Seven blocks left the Active section — carried
  by the repo, superseded, or one unit's history — and five pending candidates were merged into the families they belong
  to; the prune rule itself moved to `loop/README.md`, the document that governs it. The root `AGENTS.md` carries the
  distilled rules (16 bullets). **The size question, answered:** the inbox was never the bottleneck (the pack does not emit
  it); the 24000 B cap applies to the `## Active Lessons` section alone, and the drain is what keeps the inbox from
  accumulating.
- **The drain's own review, and the pointer transition into VH.3 (2026-11-05).** The drain's incremental review ran
  three rounds: the first audited a surface the Orchestrator's own check then changed, so it was cancelled without a
  verdict and is **not a round with one**; the second returned PASS (risk low) with two low findings on the archive's
  pointer wording; the third audited the corrected pointers and returned PASS (risk low) with no further findings. The
  chain is recorded in commit `23e8f5d`'s message. On the unit transition the Orchestrator **cleared the pointer's three
  verdict fields** — proven **FINGERPRINT-NEUTRAL**, because the fingerprint at the old base was unchanged by the
  clearing — and moved `base` to `23e8f5d`, so **VH.3's review surface is the diff from that commit**. The pointer's
  `checker` / `reviewer` / `review_fingerprint` stayed explicitly **absent** through the unit — the write guard's product
  freeze was lifted for it, which VH.3 needed, since its mutation proof writes `web/app/globals.css` (a product source)
  and reverts it. **VH.3 is now CLOSED (2026-11-10)**: the independent Checker returned **SATISFIED_CANDIDATE** (risk low)
  and the independent Reviewer **PASS WITH FINDINGS** (risk low); the Reviewer's three low findings were dispositioned in
  the closing commit, and the per-round verdicts live in that commit's message, not here.
- **The gates on the tree at `a029fbe` — RE-MEASURED AGAIN 2026-10-29, a THURSDAY, on that same tree.** The full Playwright suite is
  **306 collected / 305 passed / 1 failed**, and the single red is AGAIN **VH.3's own RED** — the month-calendar pin — failing
  at the **locator timeout** on `data-date="2026-11-05"` (= `today + 7` on 2026-10-29), NOT at an assertion. The 011.1
  timeline pin is still **GREEN**: today is the visible week's FOURTH day, so the desired scroll is 3 x 384 = 1152, below the
  measured max scroll of 2148, and nothing is clamped. Root vitest **32 files / 217 tests**, the three typechecks exit 0,
  `openspec validate --specs` **4 passed / 0 failed** — all re-run the same day on this same tree. 3211 free before and after;
  3210 had no listener and PID 53795 was gone, and this line touched no process. The measurement below was taken on
  2026-10-27, a TUESDAY, on the tree at `a029fbe`.
- **The gates on the tree at `a029fbe` — measured 2026-10-27, a TUESDAY.** The full Playwright suite is
  **306 collected / 305 passed / 1 failed**, and the single red is again **VH.3's own RED** — the month-calendar pin —
  failing at the **locator timeout** on `data-date="2026-11-03"` (= `today + 7` on 2026-10-27), NOT at an assertion. The
  011.1 timeline pin is still **GREEN**: today is the visible week's SECOND day, so the desired scroll is 1 x 384 = 384,
  far below the measured max scroll of 2148, and nothing is clamped (its red window is the LAST day of the visible week,
  i.e. a Sunday). 3211 was free before and after; 3210 had no listener and PID 53795 was gone, and this line touched no
  process. The earlier figures below were **measured 2026-10-26, a MONDAY, on the tree at `a029fbe`** — root vitest 32 files / 217 tests; three typechecks
  exit 0; `build:gate` exit 0; `openspec validate --specs` 4 passed; the write isolation clean; no stray artifacts; the
  distDir restored; the 002 baseline byte-identical; the full Playwright suite **306 collected / 305 passed / 1 failed** —
  and the red is **VH.3's own RED**, the month-calendar pin. The 011.1 pin is **GREEN** today: the client derives BOTH the
  visible week and "today" from the **BROWSER clock**, so on a Monday the desired scroll is 0 and nothing is clamped. The
  011.1 red (`Expected 388 / Received 544 / difference 156`) needs today to be the LAST day of the visible week.
  **3210 = PID 53795 untouched**; 3211 free before and after every run. `docs/` is another line's untracked directory —
  read-only, never modified, staged or committed by this line.
  **A dated fact, re-measured 2026-10-27 and now STALE: the UAT dev server on 3210 is NO LONGER RUNNING.**
  `lsof -nP -iTCP:3210 -sTCP:LISTEN` is empty and PID 53795 no longer exists — the cause is NOT established here — the host rebooted TWICE after the 2026-10-26
  measurement (`last reboot`: 2026-10-26 21:40 and 2026-10-27 16:07; `sysctl kern.boottime` shows the CURRENT boot,
  2026-10-27 16:07:40) — but nothing in this line touched it (the 2026-10-27 Playwright run is self-isolating on 3211, which was free before and
  after, and this line's records write changed no process). The
  clause "3210 = PID 53795 untouched" above is therefore the **2026-10-26 measurement**, not a present-tense fact.
  **This changes what the next Builder must check**: the e2e suite is self-isolating on 3211 and does not need 3210,
  so the gate is still runnable; but a run that asserts "3210 = PID 53795" would now FAIL on the absence of the
  server rather than on anything the unit did. The next unit's Builder must record the **observed** 3210 state —
  either the same PID if the human restarts the server, or "3210 not listening, PID 53795 gone" — and must NOT
  start or restart the human's UAT server to make the clause hold. 3211 was free before and after on 2026-10-27.
  **The phrase "3210 is PID 53795" is now an UNSATISFIABLE criterion, and it is clarified OUTSIDE the hygiene contract's Objective
  Acceptance block** (a post-acceptance ruling in `specs/verification-hygiene/spec.md`, **PENDING THE HUMAN'S
  CONFIRMATION**): the clause's intent — the human's UAT server is never touched by this line — is preserved and is
  in fact STRONGER under the observed-state reading, which forbids starting or stopping that server as well as
  altering it. No criterion is waived and item 13 stays **UNMET**; the block's md5 is unchanged
  (`a52af65cd42023ae2dd4e50a1e0c20d5`).
- **VH.3's gates, measured 2026-11-10 on the tree at `23e8f5d` plus VH.3's change to `web/e2e/month-calendar.spec.ts` and its ledger row.** The full Playwright suite is **306 collected / 306 passed / 0 failed / 0 skipped** — the month-calendar red is GONE; the Builder, the independent Checker and the independent Reviewer each ran the suite themselves and reported the same numbers (the Checker's and the Reviewer's runs were on the tree as it stands, after the ledger row was appended). Root vitest **32 files / 217 tests**, the three typechecks exit 0, `build:gate` exit 0, `openspec validate --specs` **4 passed / 0 failed**, the 002 baseline byte-identical, no stray artifacts, nothing staged. `git diff --exit-code` exits **1** there, because the unit's own change and the Orchestrator's pointer writes are uncommitted: the clause is worded for the POST-COMMIT tree, so it is measured on the committed tree at the hygiene unit's Goal Gate — and if it proves unsatisfiable there it is recorded as **WAIVED by the human, not met**. 3210 had no listener and PID 53795 was gone, observed as measured and never touched; 3211 was free before and after every run. **The post-commit measurement (2026-11-14):** on the committed tree at
  `f032ec1` the tree is CLEAN — `git diff --exit-code` and `git diff --cached --exit-code` both exit 0 — which is the measurement
  the deferred `git diff --exit-code` clause was waiting for; at that commit the pointer's `review_fingerprint` equals that tree's
  fingerprint — measured with base `23e8f5d` over the VH.3 closing tree, which included the other line's
  UNTRACKED `docs/prd/*`; a reader who drops those untracked files computes a different value, so this
  number is NOT reproducible from the commit alone.
- **Acceptance integrity.** The hygiene contract's Objective Acceptance block is byte-identical
  (`a52af65cd42023ae2dd4e50a1e0c20d5`) and **VH.3 did not edit it**: no criterion is narrowed, reordered or waived. VH.3 is
  a recorded **scope extension** (the human's order), not a narrowing. 011's block is byte-identical too
  (`2e9716f74f2d2810beab49f757b0aa4c`).
- **Harness facts on record.** The context pack's total budget is 96000 B and the Active Lessons cap 24000 B. The prune
  rule EXISTS (2026-10-24, at the top of the Active Lessons section) and its first application ran on 2026-10-26 on the
  human's order. The `split_scope` manifest defect, the gate-log overwrite, the fingerprint's untracked-file stream and the
  "child turn without a verdict" gap stay deferred in `loop/TODO.md` — and the last one is REAL: one Reviewer turn ended
  without its report block while reporting `succeeded`, and the Orchestrator had to continue it to get the verdict.
- **Process notes.** Fingerprints are handoff-carried and are NOT written into the evidence file — the ledger row for a
  reviewed surface names the fingerprint's presence, never its value. The fingerprint's order is fixed: write the pointer
  first, compute it LAST over the final content, write the field after, and re-verify — a prose comment beside a stripped
  field is itself inside the hash. Gate commands get an explicit `set -o pipefail`, an untruncated log, and
  `PATH="/opt/homebrew/bin:$PATH"`; `cmd | tail && echo OK` takes tail's exit code and is banned. One Orchestrator per
  worktree writes `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning artifacts. A pointer to a test or a symbol is cited
  by TITLE or SYMBOL, never by a line number, unless it is bound to the commit it was measured on. A count in an evidence
  record is a claim about the tree it was measured on, and must be labelled with that tree. **The lessons file is the
  inbox**: at every merge or gate pass, the qualifying rules are distilled into the root `AGENTS.md`, which is then
  compressed with the `agents-md-slim` skill.
- **Evidence location:** `specs/verification-hygiene/tasks.md` for VH.3 and for the hygiene unit;
  `specs/011-gantt-time-axis/tasks.md` for 011.5 (and for 011.1 / 011.2).
- **Next bounded action:** **The verification-hygiene unit's Goal Gate** — with VH.3 (committed as `f032ec1`) and 011.5 both landed, item 13's clause is re-measured on the COMMITTED tree: the full Playwright suite green, `git diff --exit-code` and `git diff --cached --exit-code` exit 0, the truth layer's scenario consistent with the product, the 002 baseline byte-identical, and 3210 recorded as observed without being touched. That pass also fixes the one stale sentence the Reviewer named: `specs/verification-hygiene/spec.md`'s post-acceptance ruling (line 218) still reads "Item 13 remains UNMET until VH.3 and 011.5 have both landed and the full suite is green on this unit's final tree" — the VH.3 conjunct is satisfied and 011.5 lands in the closing commit, so the sentence is rewritten to the condition that is actually outstanding. It sits OUTSIDE the contract's Objective Acceptance block (which starts at line 285), so the fix does not touch the md5 `a52af65cd42023ae2dd4e50a1e0c20d5`. **Then**, if item 13 is met, the hygiene unit closes and the pointer moves to 011.3 / 011.4 (contracted, not started) and Direction 2. No push, no deploy.

Replace this checkpoint rather than appending a progress log.
