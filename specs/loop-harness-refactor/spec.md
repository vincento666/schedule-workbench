# Loop harness refactor — the compound gate becomes a checked ledger

> **Status: ACCEPTED 2026-12-12.** The human settled the direction in ONE message (this session): four
> rulings, recorded below as DECIDED-1 to DECIDED-4. Everything else in this contract — the budgets, the
> file names, the checker's design — is the **agent's default, NOT a human ruling**. Where mini-harness has
> a precedent the default follows it; every number here is the human's to change.

- contract: `specs/loop-harness-refactor/spec.md`
- branch: `hygiene/loop-compound-refactor` · base: `4ea11d1` · worktree: `/Users/vincento/work/develop/schedule-workbench-loop-refactor`
- evidence: `specs/loop-harness-refactor/tasks.md` · red proofs: `specs/loop-harness-refactor/red-proofs.md`
- delivery: **ONE commit on the branch. No push, no merge, no deploy.** The main worktree is shared with
  concurrent agents and is not touched by this unit.

## Outcome

The Loop's own records become checkable. A lesson is no longer free prose that only grows: it is either a
rule with a machine executor, or a judgment rule that says why it cannot be executed and expires unless it
recurs, or it is archived with a reason and a date. The runtime pointer stops carrying a three-round
narrative no script reads, and every role's context pack stops paying for it.

## The human's rulings (2026-12-12)

- **DECIDED-1 — prune what is non-core AND long-unused.** 「将非核心+比较久没用上的剪枝」. Applied as: a
  lesson leaves the Active section only when it is non-core (not needed by most units, and the repository
  already carries its fixed form in code, a test, a config or an always-read document) **and** its
  `Last seen` — the most recent recurrence or confirmation, which is the house's own definition — is more
  than 90 days before 2026-12-12. The original text is never deleted: it moves verbatim into
  `loop/LESSONS-ARCHIVE.md` with a row in `loop/LESSONS-RETIRED.md`.
- **DECIDED-2 — the gate's strength is mini-harness's.** 「按照mini-harness一样的」. `loop/check-loop.py`
  is a **blocking step at the unit's closure gate** (the Compound Gate and before the closing commit), the
  way mini-harness's `check-change.sh` calls `check-lessons.py`. **No hook is modified**: `pretool.sh`,
  `posttool.sh` and `skill-preflight.sh` keep their semantics byte-for-byte.
- **DECIDED-3 — optimize everything in the process layer.** 「全部优化」: the lessons mechanism, the four
  record files, the read volume of the context pack, the rules/rationale split, and the process rules worth
  importing (stop points, the pop-up format, the one-page verification contract, one-fact-one-place).
- **DECIDED-4 — preserve the current work-progress semantics as far as possible.** 「尽可能保留当前工作进度语义」.
  Every machine field of `loop/CURRENT.md` keeps its value and its meaning — `state`, `status`, `checker`,
  `reviewer`, `review_fingerprint`, `base`, `branch`, `contract`, `verifier`, `evidence_location` and the
  action `next` names. `review_fingerprint` is **not** re-derived and **not** cleared: it stays the record
  of unit 012.1's closing tree. What leaves the pointer is narrative that the ledger, the commit message and
  `loop/CURRENT-HISTORY.md` already carry.

## Agent defaults (not human-ruled)

| Default | Value | Precedent |
|---|---|---|
| Active Lessons budget | 12 blocks and 22000 B | mini-harness caps the file at 260 lines with 5 Active lessons; this house's lessons are evidence-dense, so the bound is by block count first |
| Candidate Inbox cap | 15 entries | mini-harness `INBOX_CAP = 15` |
| Judgment-entry lifetime | 90 days since `Last seen` | mini-harness `INBOX_LIFETIME_DAYS = 90` |
| Rules ↔ executors table | 20 rows; an `enforced` row needs an existing executor path; a row added after 2026-12-12 needs a red proof | mini-harness `RULE_ROW_CAP = 20`, `GRANDFATHERED` |
| Inbox field budgets | Context 200 / Observation 800 / Next use 200 / Why not executable 300 / entry 1500 chars | mini-harness 130 / 450 / 130 / 200 / 800 |
| CURRENT field budgets | `goal_gate` 1200 B, `next` 1200 B, `success_predicate` 600 B, `state` 200 B, `frozen_scope` 3000 B, comments 600 B | none — the house's own "CURRENT is an operational pointer" clause |
| STATE | 3000 B, must name the current unit | none |
| TODO | 25 rows, no resolved row, 400 chars per cell | mini-harness ADRs are 1–3 sentences |
| Checker runtime | `python3` standard library, 3.9-compatible | `loop/hooks/pretool.sh` already requires `jq` or `python3`; `node`, `pnpm` and `openspec` are not on this shell's PATH |

## Baseline (measured on base `4ea11d1`) → target

| Record | Baseline | Target |
|---|---|---|
| `loop/LESSONS.md` | 383 lines; Active 23 blocks / 23757 B against a 24000 B cap that **silently truncates the newest lessons**; inbox 1 entry; no rules table, no retirement registry, no baseline lock | Active 12 blocks / ≤ 22000 B; inbox ≤ 15 with class triage and a 90-day clock; rules table ≤ 20 rows; retirement registry + baseline lock; overflow is a failed gate |
| `loop/CURRENT.md` | 19801 B: `goal_gate` 10463 B, `next` 2135 B (two pasted lessons), 29 comment lines; **no script reads** `goal_gate`, `state`, `success_predicate` or `max_attempts` | ≤ 6000 B with every machine field unchanged; the narrative verbatim in `loop/CURRENT-HISTORY.md` |
| `loop/STATE.md` | 5288 B and stale ("not yet committed") | ≤ 3000 B, regenerated from canonical facts |
| `loop/TODO.md` | 31691 B, 33 rows, 7 of them already resolved | ≤ 25 open rows, ≤ 400 chars per cell; removed rows verbatim in `loop/TODO-ARCHIVE.md` |
| `loop/VERIFIERS.md` | 616 lines, 12 sections (9 closed units), 7 `rtk`-prefixed commands (`rtk` is not on PATH) | 3 sections; closed sections verbatim in `loop/VERIFIERS-ARCHIVE.md`; the active section's stale "NOT yet committed" line corrected |
| `loop/README.md` | 273 lines mixing rules with dated rulings | ≤ 150 lines of rules; `loop/RATIONALE.md` carries the rulings and the history |
| `loop/context-pack.sh` | prints the whole pointer into every role's pack; truncates the **oldest-kept** lessons on overflow | prints the pointer's fields without comments; prints the Active index and keeps the **newest** blocks, naming the omitted IDs; the fingerprint algorithm is untouched |
| harness self-check | none in the repo (README points at a "bundled `audit_loop.py`" that lives outside it) | `python3 loop/check-loop.py`, with a red proof per check |

## Scope

**IN:** `loop/LESSONS.md`, `loop/LESSONS-ARCHIVE.md` (append only), `loop/LESSONS-RETIRED.md` (new),
`loop/LESSONS-RULES.lock` (new), `loop/CURRENT.md`, `loop/CURRENT-HISTORY.md` (new), `loop/STATE.md`,
`loop/TODO.md`, `loop/TODO-ARCHIVE.md` (new), `loop/VERIFIERS.md`, `loop/VERIFIERS-ARCHIVE.md` (new),
`loop/README.md`, `loop/RATIONALE.md` (new), `loop/context-pack.sh`, `loop/check-loop.py` (new),
`AGENTS.md`, `specs/loop-harness-refactor/` (new).

**NOT IN:** any product source, test, e2e spec, `openspec/`, any existing `specs/<id>/` contract or ledger,
`loop/hooks/*` (no hook change), `loop/agents/*`, `loop/spec-flow.md`, `loop/automation-spec.md`,
`loop/repowiki/`, the other line's untracked `docs/prd/`, any push, merge or deploy. The scope-manifest
pathspec defect and the Active cap's character-vs-byte mismatch stay deferred in `loop/TODO.md` — they are
the human's rows, not this unit's.

## Objective acceptance

1. `python3 loop/check-loop.py` exits 0 on the branch tree, and the run is recorded in the ledger.
2. The same checker, run against the pre-refactor tree (`git archive 4ea11d1`), exits 1 and names the real
   violations; the command, the exit code and the output are recorded in `red-proofs.md`.
3. Every check has an individual red proof on a broken fixture, and the checker passes a green fixture.
4. **Conservation:** every segment of the pre-refactor Active section appears, whitespace-normalized,
   exactly once across {the new Active blocks, the new inbox Observations, the archived blocks}; the
   segment count and the result are recorded.
5. Every retired lesson has a row in `loop/LESSONS-RETIRED.md` (last seen, reason, evidence path, date) and
   its original text verbatim in `loop/LESSONS-ARCHIVE.md`; each reason names the DECIDED-1 criterion.
6. `loop/LESSONS.md`: Active ≤ 12 blocks and ≤ 22000 B; inbox ≤ 15; rules table ≤ 20 rows; every `enforced`
   row's executor path exists; every non-grandfathered `enforced` row cites a red proof; the baseline lock
   is consistent in both directions.
7. `loop/CURRENT.md`: every machine field keeps its value; `goal_gate` ≤ 1200 B; comments ≤ 600 B; the
   removed text is verbatim in `loop/CURRENT-HISTORY.md`; `review_fingerprint` is byte-identical to the
   base's value.
8. `loop/STATE.md` names the current unit, is ≤ 3000 B, and no longer contradicts `CURRENT`.
9. `loop/TODO.md`: ≤ 25 rows, no resolved marker, every cell ≤ 400 chars; removed rows verbatim in
   `loop/TODO-ARCHIVE.md`.
10. `loop/VERIFIERS.md`: only the allowed sections, no `rtk` command, the active section's stale state line
    corrected; closed sections verbatim in `loop/VERIFIERS-ARCHIVE.md`.
11. `loop/README.md` ≤ 150 lines of rules; `loop/RATIONALE.md` carries the dated human rulings verbatim;
    `README.md` + `AGENTS.md` net lines against the base ≤ 0.
12. `loop/context-pack.sh` emits no comment line from the pointer, prints the Active index and keeps the
    newest blocks (proven on an overflow fixture); the fingerprint block's lines are unchanged in the diff.
13. `loop/hooks/test-hooks.sh` passes and all four role packs render.
14. The diff touches only the files listed under IN; `git status --short` shows nothing else.
15. One incremental Reviewer pass over the diff; its verdict is recorded; a blocker is repaired or
    disclosed, never silently dropped.

## RED plan

- **The checker** is new behaviour: its RED is a run against the real pre-fix tree (base `4ea11d1`), plus
  one synthetic red per check. A compile error or a missing file is not evidence; every recorded red is a
  violation line with a non-zero exit.
- **The pack's overflow behaviour**: a fixture whose Active section exceeds the cap must show the newest
  blocks kept and the omitted IDs named — the old behaviour kept the oldest and named only the file.
- **The record budgets**: the checker's budget checks fail on the pre-refactor `CURRENT`, `TODO` and
  `VERIFIERS` (the measured baseline above), so the slimming is proven by the same gate that enforces it.

## Verification

`python3 loop/check-loop.py` · `loop/hooks/test-hooks.sh` · `loop/context-pack.sh --role <orchestrator|builder|checker|reviewer>` ·
`git diff --stat 4ea11d1` · `git status --short`. The e2e and product gates are **not** run: this unit
changes no product source, test or spec.

## Stop rules

Stop and report if the tree cannot be made green without weakening a rule; if a Reviewer blocker needs a
human ruling; or if the shared main worktree changes underneath this unit in a way that makes the base
ambiguous. Never push, never merge, never write into the main worktree.
