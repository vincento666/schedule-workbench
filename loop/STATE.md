# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** the **verification-hygiene** change unit at `specs/verification-hygiene/spec.md` —
  **unit VH.3 is CONTRACTED (2026-10-26) and OPEN**: "The month grid's date-boundary pin: derive the target from the grid".
  `current_unit` is **VH.3** and `state` is `UNIT_VH_3_BUILDER`. The unit's own section in the contract carries its scope,
  its **five** objective acceptance items, its RED/TDD plan and its non-goals; its evidence ledger is
  `specs/verification-hygiene/tasks.md`.
- **The human's two 2026-10-26 rulings.** (1) Questionnaire `ask_cb260b61986b376207d2a678` and the human's own "统一" and
  "同意": 011's promise that the current day is at the left edge of the viewport is read as "as far as the axis can reach";
  the correction goes to a separate bounded unit of slice 011 (011.5); the Active Lessons' first prune is ordered, scope
  two; 011.3 and 011.4 are accepted as a whole at the recommended values. (2) Questionnaire `ask_d09db36491b8bc2bc118a3e6`
  ("按你的"): the month-calendar date-boundary red becomes **its own bounded unit — VH.3, here**; and the lessons file is
  the **INBOX** — at every merge or gate pass the qualifying rules are distilled into the root `AGENTS.md` and that file is
  then compressed with the `agents-md-slim` skill. The 011.4 rank question is **STILL OPEN**: the human asked for the pros
  and cons of a global single order before choosing.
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
- **The Active Lessons: the first prune is DONE (2026-10-26, scope two).** The section measures **23649 B** with **28
  blocks** against the 24000 B cap — **351 B / 494 characters** of headroom, up from 127 B. (The byte figure is the
  section **as it occupies the file** — the cap function's own output, heading included. The harness's comparison
  variable `${#body}` measures **23648 characters in the C locale / 23505 in UTF-8**, so the headroom under the
  harness's comparison is **352 B / 495 characters**. The section is under the cap under every convention; the
  convention is stated here because the cap is NAMED in bytes but COMPARES characters — see the `loop/TODO.md` row
  "The Active Lessons cap compares CHARACTERS while it is named BYTES".) Seven of VH.1's eight candidates
  are promoted, one is deferred to the next cycle with its full text kept, and the Candidate Inbox holds **15** entries
  (7 `promoted`, 8 `inbox`) that the pack does not emit. **The size question, answered:** the inbox is never the bottleneck
  (the pack does not emit it); the 24000 B cap applies to the `## Active Lessons` section alone. The human's delivery
  pipeline (lessons → `AGENTS.md` → `agents-md-slim`) relieves it at the next prune cycle, when the delivered rules leave the
  Active section — **that drain is NOT done yet**, because it would edit evidence-bearing text that four reviews audited.
- **The gates on the current tree — measured 2026-10-26, a MONDAY.** Root vitest 32 files / 217 tests; three typechecks
  exit 0; `build:gate` exit 0; `openspec validate --specs` 4 passed; the write isolation clean; no stray artifacts; the
  distDir restored; the 002 baseline byte-identical; the full Playwright suite **306 collected / 305 passed / 1 failed** —
  and the red is **VH.3's own RED**, the month-calendar pin. The 011.1 pin is **GREEN** today: the client derives BOTH the
  visible week and "today" from the **BROWSER clock**, so on a Monday the desired scroll is 0 and nothing is clamped. The
  011.1 red (`Expected 388 / Received 544 / difference 156`) needs today to be the LAST day of the visible week.
  **3210 = PID 53795 untouched**; 3211 free before and after every run. `docs/` is another line's untracked directory —
  read-only, never modified, staged or committed by this line.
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
- **Next bounded action:** **VH.3's Builder** — rewrite the e2e test "004.UAT month: the drag overlay matches the month
  chip's size" so its drop target is read out of the **rendered** month grid (a cell that is actually there) instead of
  computed as `today + 7`, keeping the pin's TITLE; prove the pin's discriminating power with a recorded, reverted
  mutation to the overlay's size, so the pin goes red **at its assertion** and not at a locator timeout; and run the full
  gate set green — the FULL Playwright suite green **on every day of the month**, which is the point of the unit. **The RED
  is already observable**: the suite is red right now at this pin's locator timeout. No product source changes, no
  truth-layer file, no archived change proposal. **After VH.3 closes**, the pointer returns to 011.5; only after 011.5
  closes can the hygiene unit's item 13 be re-decided. No push, no deploy.

Replace this checkpoint rather than appending a progress log.
