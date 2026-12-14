# Loop harness rationale

Why the Loop's rules read the way they do. No Loop reads this file: it carries the dated human rulings, the
initialization evidence, the three feedback loops and the pre-refactor text of `loop/README.md`, so the rules
file can stay short without losing anything.

## Where the dated rulings live

| Ruling | Date | Where it is now |
|---|---|---|
| The Active Lessons' prune rule (first applied 2026-11-05) | 2026-10-24 | `loop/README.md` § Compound Gate, "Prune, do not raise the cap"; verbatim below |
| Digest, then DELETE | 2026-11-05 | `loop/README.md` § Compound Gate; `loop/LESSONS.md` § Convergence discipline; verbatim below |
| An incremental Reviewer review CLOSES the learning-write gate, replacing the former clause that could not terminate | 2026-11-05 | `loop/README.md` § Compound Gate; verbatim below |
| 010's tree-empty clause is WAIVED; 012 carries none | 2026-10-21 | `loop/VERIFIERS.md` § Global gates; `loop/VERIFIERS-ARCHIVE.md` |
| The fingerprint-in-evidence rule is WAIVED for two 011.1 rows | 2026-10-23 | the open row in `loop/TODO.md`; `loop/TODO-ARCHIVE.md` |
| Direction 2's shape: T1 to T4 materialize as `specs/012-*` to `specs/015-*`, and the PRD file stays in `docs/prd/` | 2026-10-24 | `loop/STATE.md`; `loop/TODO-ARCHIVE.md` |
| The 3210 clause's observed-state reading is ratified | 2026-11-16 | `loop/TODO-ARCHIVE.md` |
| The delete-all path is WAIVED, NOT MET | 2026-12-10 | `loop/STATE.md` |
| The loop-harness refactor's four rulings (DECIDED-1 to DECIDED-4) | 2026-12-12 | `specs/loop-harness-refactor/spec.md` |

## The pre-refactor `loop/README.md`, verbatim

# schedule-workbench Loop Engineering

`loop/` is this project's specialized Loop Harness and the single entry point for its execution
procedure. It instantiates the universal cycle without replacing root instructions, accepted
contracts, code, tests, CI, or delivery evidence.

Template version: `2026-07-22`  
Initialized: `2026-07-23T04:52:48Z`

## Project Snapshot

- Description: A local-first project scheduling workbench for humans and AI.
- Stack markers: Node.js, pnpm
- Root instructions: `AGENTS.md`
- CI targets: SKIPPED-NO-CI-TARGET
- Issue tracker: UNRESOLVED
- RepoWiki entry: UNRESOLVED (use loop/repowiki/README.md to initialize it)

Detected source roots:

- `src`

Detected test roots:

- `tests`

This is initialization evidence, not a permanent fact source. Verify it against the repository and
update the adapter when the project changes.

## Read Order

1. Read the root instructions listed above and this file.
2. Read [contract selection](spec-flow.md) only in Open Loop.
3. Run `context-pack.sh --role <orchestrator|builder|checker|reviewer>` to load the active behavior
   contract, optional parent/work item, and verifier excerpt.
4. Read [Builder](agents/builder.md), [Checker](agents/checker.md), or
   [Reviewer](agents/reviewer.md) only when performing that role.
5. Expand linked canonical files only for a concrete dependency, ambiguity, or risk.
6. Read [Hook boundaries](hooks/README.md) when writing, committing, pushing, or configuring a host.
7. Use [RepoWiki rules](repowiki/README.md) to create or maintain the human/agent module map.

`CURRENT.md` is the sole compact machine-readable runtime authority. The hot chain is
`CURRENT.md` -> named behavior contract section -> optional named work-item section -> named
`VERIFIERS.md` section. `STATE.md` contributes only a recovery checkpoint and is never a gate.

## Resume Gate

After interruption, context compaction, handoff, or a different terminal/session, confirm the exact
repository/worktree, branch/HEAD, base, and active contract before new writes. Inspect staged,
unstaged, and untracked state plus the active-scope diff, then reconcile it with `CURRENT.md`, the
contract, and latest evidence. Treat `STATE.md` only as a recovery hint and replace it from
canonical facts when it drifts. Report the recovered state, drift or ownership
ambiguity, and next bounded action first. Stay read-only when overlapping changes make scope,
ownership, or accepted behavior materially unclear.

This reruns Branch Preflight for recovery; it does not replace write, commit, or push gates.

## Directory Map

```text
loop/
  README.md          # Single mechanism entry
  spec-flow.md       # Change classification and contract path
  context-pack.sh    # Bounded active-section context
  CURRENT.md         # Sole compact machine runtime authority
  STATE.md           # Replaceable human recovery checkpoint; never a gate
  VERIFIERS.md       # Exact candidate/active verification commands
  LESSONS.md         # Local lessons and promotion candidates
  automation-spec.md # Time/Proactive activation contract
  TODO.md            # Deferred harness capabilities, not an execution queue
  agents/            # Builder, Checker, Reviewer contracts
  hooks/             # Two external Hook surfaces and self-test
  repowiki/          # RepoWiki structure and maintenance rules
```

Do not add `PROMPTS.md` until project-specific prompts cannot be represented by contracts, roles,
hooks, or external skills.

## Three Feedback Loops

```text
External Feedback Loop
  -> Developer Feedback / Open Loop
    -> Agentic Execution / Closed Loop
```

- **External Feedback** asks what is worth doing, using real users, production signals, product
  data, operations, research, and market evidence. It may be absent from a pure build task.
- **Developer Feedback / Open Loop** uses human context and product/engineering judgment to turn
  evidence into an accepted contract.
- **Agentic Execution / Closed Loop** rapidly implements and verifies one bounded unit under that
  contract.

Humans do not need to supervise every action. Their strongest contribution is context, taste,
value judgment, authority, and risk acceptance; agents own bounded execution and evidence recovery.

## No-Goal Entry

When this harness is invoked without an explicit goal, automatically enter the read-only Demand
Discovery path in [spec-flow.md](spec-flow.md). Do not stop at "provide a goal," and do not create a
canonical PRD, spec, issue, or code change yet. Produce an evidence-backed Demand Discovery Brief,
an explicit `no recommendation`, or bounded discovery questions. A human selects or authorizes a
candidate before requirement alignment and contract creation begin.

## Main Flow

```text
Open Loop -> Contract Gate -> Outer Goal/Loop when long-running
          -> Closed Loop -> Checker -> Reviewer -> Compound Gate
          -> incremental Reviewer if learning writes -> Goal Gate
          -> Commit/Deliver -> Record -> Next / Stop
```

### Open Loop

Classify the change using [spec-flow.md](spec-flow.md). Discover facts, align intent, and create the
smallest sufficient product, requirement, specification, architecture, or change contract. Do not
turn exploration into an execution claim. When there is no explicit goal, start with Demand
Discovery rather than change classification.

### Contract Gate

Enter Closed Loop only when the accepted contract identifies:

- outcome, scope, non-goals, assumptions, and source of truth;
- one bounded execution unit and objective acceptance evidence;
- verifier commands/capabilities and evidence location;
- RED/TDD plan for code behavior changes;
- branch/worktree, authority, human gates, stop rules, and delivery boundary;
- for long Goals: success predicate, independent verifier, max attempts, TTL/deadline, budget
  policy, exhaustion outcome, and fresh-context requirement when applicable.
- traceability from requirement/problem to behavior contract, optional work item, verifier and
  evidence; task files may decompose work but never replace behavior truth.

Unresolved items remain in Open Loop. `CURRENT.md` points to the contract; it never replaces it.
Orchestrator invalidates prior Checker/Reviewer verdicts before any new product write.

### Outer Goal/Loop

Start one outer Goal for a long or multi-unit accepted contract using the host's equivalent
long-running primitive. It contains multiple already-defined units; do not restart it per unit. A
small single unit may enter Closed Loop directly. This is not a scheduler and grants no authority
beyond the contract.

### Closed Loop

For a code unit, Builder must preflight and invoke the unique `tdd` method skill, obtain an
observable RED, implement minimum GREEN, refactor only as needed, and collect evidence. Checker then
proves whether acceptance passes; Reviewer audits whether the diff, evidence, and claim are
trustworthy. Both are read-only and Builder cannot approve its own completion.

Only one Orchestrator per worktree updates `CURRENT.md`, `STATE.md`, `VERIFIERS.md`, and learning
artifacts. Builder, Checker, Reviewer, and lenses return structured handoffs.

### Goal Gate

Goal Gate is the orchestrator's state decision, not a fourth agent:

```text
candidate + Checker evidence + Reviewer trust review + limits
-> CONTINUE | SATISFIED | BLOCKED | EXHAUSTED | WAITING_HUMAN
```

Routine verifier failures return to bounded repair. A missing capability, exhausted limit,
material direction decision, or absent authority follows the contracted outcome.

### Stage Checkpoint

For a long task, after each accepted phase/spec/milestone and before the next one, Orchestrator
first replaces `CURRENT.md` runtime fields, then replaces the checkpoint in `STATE.md` with the objective/contract, independently verified completion,
governing decisions, remaining problems/risks/gates, evidence location, and next bounded action.
Create and report the same checkpoint before a material handoff or likely context boundary when
progress occurred.

Use replacement/compression, not append-only history. Machine status, verdicts, fingerprint,
evidence path and next live only in CURRENT. If interrupted, CURRENT wins and STATE is regenerated.
The checkpoint is recovery context, not completion evidence.

### Compound Gate

After every candidate code, bug-fix, refactor, architecture, or material workflow unit has passed
Checker and Reviewer, and before Goal Gate, commit/delivery or the next unit, Orchestrator scans
Builder, Checker, Reviewer, and all Subagent/lens outputs for blockers, failed approaches, findings,
environment gaps, and decisions.
The scan is mandatory; when no evidenced reusable signal exists, report `NO-PROMOTION` and write
nothing.

Route recurring failures to a test/verifier/eval, substantial diagnosis or decisions through
`ce-compound-lite` to at most one solution document, module facts to RepoWiki, and concise recurring
guidance to LESSONS.md Active Lessons. Promote to AGENTS.md only when a rule is stable, needed in
most tasks, not discoverable from code/spec/docs, and passes local slim/refactor and authority
rules.

**The Active Lessons' prune rule (2026-10-24, the human's ruling; first applied 2026-11-05).** The
section is capped at 24000 B by `loop/context-pack.sh` (`LOOP_CONTEXT_LESSONS_MAX_BYTES`), and the cap is
a BUDGET, not a moving target: when the section would exceed it, PRUNE per this rule instead of raising
the cap. Raising the cap is a separate, human-visible decision recorded in `loop/TODO.md`. What LEAVES: a
lesson whose evidence no longer holds (the cited code is gone, the forbidden behavior changed, or a later
lesson supersedes it); a lesson now DISCOVERABLE FROM THE REPO (a path, a command or a document already
carries it); a lesson that narrates ONE unit's history, which that unit's ledger and contract already
record. What STAYS, even where a document seems to cover it: a rule that prevents a RECURRING failure,
until the document is proven to carry it. A lesson whose evidence cannot be located is not current. WHO:
the Orchestrator, at the Compound Gate, on the human's order. A prune is a learning write — it changes the
reviewed surface and needs an incremental Reviewer before the commit. Until a prune is ordered, the harness
truncates the NEWEST lessons, so the Orchestrator must surface the overflow to the human in the same turn
and may never let it happen silently.

**Digest, then DELETE (2026-11-05, the human's ruling).** A candidate that has been distilled into the
root `AGENTS.md` or into the Active Lessons is DELETED from the Candidate Inbox rather than parked there:
the one-line pointer recording where it went lives in `loop/LESSONS-ARCHIVE.md`, which no Loop reads and
which is not a gate. The inbox holds only what is genuinely undigested.

Only Orchestrator writes learning artifacts; read-only reviewers/subagents submit candidates.
Active Lessons are read every Loop; Candidate Inbox is read only at this gate. A learning write
requires ONE incremental Reviewer review before commit/delivery, and that review CLOSES the gate: a
PASS ends the chain and its findings are recorded, not re-audited; only a BLOCK reopens the review,
and then over the changed lines alone. An incremental review re-verifies what changed since the last
verdict rather than the whole surface, and an attempt lost to a transport error carries no verdict and
is not a round. This replaces the former "any learning write changes the reviewed surface" clause,
which could not terminate (the human's ruling, 2026-11-05). The Reviewer's code review of a product
change is untouched by this.

## Product Re-entry

When the accepted contract or milestone is complete and no next unit is already accepted, stop code
execution and produce a Product Re-entry Review. Use accepted roadmap/PRD, delivery evidence,
external feedback if connected, known risks, and unresolved opportunities to recommend candidates,
or state `no recommendation` when evidence is insufficient.

The agent may recommend or draft, but must not create a canonical PRD/spec, issue, PR, merge, or
product change without new authorization. A selected new feature or major product change returns to
Open Loop: align requirements, use `grill-me` when uncertainty remains, create a PRD through
`to-prd` or an equivalent local draft, obtain human acceptance, create the project-selected spec,
then pass Contract Gate. Known bug fixes and bounded optimizations may use a lightweight contract.

## Human Oversight

Default to **human-on-the-loop**. Inside the frozen contract, continue diagnosis, add missing RED or
evidence, repair technical findings, rerun checks, and keep state visible.

Enter **human-in-the-loop** only when value/behavior cannot be derived from accepted facts; scope or
priority must change; architecture, public contract, data, permissions, security, cost, or external
dependency needs a material decision; an irreversible/production action needs authority; a high
impact incident appears; or bounded evidence-driven attempts cannot progress.

## Readiness And Automation

The adapter begins at **L0 Draft**. L1 is report-only, L2 allows bounded assisted writes with
verification, and L3 allows only explicitly contracted Time/Proactive execution with proven signals,
cursor/deduplication, least privilege, budget, circuit breaker, run history, rollback, and human
escalation. See [automation-spec.md](automation-spec.md).

A mature software loop normally combines six capabilities: trigger/triage, isolated execution when
parallel or unattended, reusable skills, least-privilege connectors, maker/checker separation, and
durable state outside the conversation. They are capabilities, not mandatory files; add only what
the selected Loop shape and readiness level require.

File presence is not readiness evidence. Run the bundled `audit_loop.py` after initialization and
after material harness changes.

## Facts And Learning

- Product intent: accepted requirement/PRD when needed; behavior promise: accepted spec/change
  contract. A task ledger is execution decomposition, never the behavior contract.
- Runtime fact: code, tests, schema, migration, and configuration.
- Runtime authority: `CURRENT.md`; human recovery hint: `STATE.md`; commands: `VERIFIERS.md`.
- Delivery proof: the artifact location selected by the active contract.
- Module map: RepoWiki, with links back to the above facts.

Run Compound Gate at task completion. Use `ce-compound-lite` only for qualifying non-obvious fixes
or decisions; `NO-PROMOTION` is valid. Keep concise recurring guidance in LESSONS.md and put only
stable, highly compressed, frequently needed implicit knowledge into AGENTS.md through the local
slim/refactor process. Ordinary progress stays in state, contract, or evidence.

## 2026-12-12 — the loop-harness refactor's four rulings (verbatim from the accepted contract)

The contract is `specs/loop-harness-refactor/spec.md`; the text below is copied from its "The human's rulings (2026-12-12)" section so that this file carries the rulings themselves and not only a pointer.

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

## 2026-12-13 — the README compression (the removed wording, verbatim)

`loop/README.md` was compressed from 159 lines to 149 (the contract's acceptance item 11 caps the rules
file at 150 lines). No rule and no pointer was dropped: every markdown link and every path reference
survives, and the wording that was reworded or de-duplicated is quoted VERBATIM below, so nothing is
lost. Each entry names the text as it stood before the compression and where it now lives.

1. Opening paragraph — the initialization evidence and the three feedback loops:

   > the dated human rulings, the initialization evidence, the three feedback loops and this file's pre-refactor text are in [RATIONALE.md](RATIONALE.md).

   Now: "This file is the rules; the dated human rulings and this file's pre-refactor text are in
   [RATIONALE.md](RATIONALE.md)." The initialization evidence stays in the Directory Map row for
   `RATIONALE.md`; the three feedback loops are this file's own "## Three Feedback Loops" section.

2. Read Order, item 2 — the parent/work item:

   > Run `context-pack.sh --role <orchestrator|builder|checker|reviewer>` for the active behavior contract, the optional parent/work item and the verifier excerpt.

   Now: "Run `context-pack.sh --role <orchestrator|builder|checker|reviewer>` for the active behavior
   contract, the optional work item and the verifier excerpt." The parent/ and the work item are the same
   optional item in this harness.

3. Stage Checkpoint — the create-and-report instruction:

   > Create and report the same checkpoint before a material handoff or a likely context boundary when progress occurred.

   Now: "Report the same checkpoint before a material handoff or likely context boundary when progress
   occurred." The checkpoint itself is created by the sentence above it ("the Orchestrator replaces ...
   the `STATE.md` checkpoint with ..."), so the create half was a restatement.

4. Readiness And Automation — the sentence that became a clause, and the skill's directory:

   > run `python3 loop/check-loop.py` after material harness changes.

   > The template's `audit_loop.py` lives outside this repository, in the universal-work-loop skill's `scripts/` directory.

   Now: "run `python3 loop/check-loop.py` after material harness changes; `--require-resolvable` makes an
   unresolvable ACTIVE verifier command a violation (default: report-only)." and "The template's
   `audit_loop.py` lives outside this repository, in the universal-work-loop skill's `scripts/`." The new
   clause is a rule that did not exist before this unit (see `loop/check-loop.py`'s
   `--require-resolvable`).

5. Directory Map — the three rows that were merged, and the parenthetical that was dropped:

   > context-pack.sh, check-loop.py  # Bounded active-section context; the records' static self-check (blocks at the Compound Gate)

   > VERIFIERS.md                    # Global gates, the current unit's rows, product re-entry

   > TODO.md, automation-spec.md     # Deferred harness capabilities; Time/Proactive activation contract

   Now one row each, merged with their neighbours:

   > spec-flow.md, context-pack.sh, check-loop.py  # Change classification and contract path; bounded active-section context; the records' static self-check

   > CURRENT.md, STATE.md, VERIFIERS.md  # Machine runtime authority; replaceable recovery checkpoint, never a gate; global gates, the unit's rows, product re-entry

   > LESSONS.md, LESSONS-RETIRED.md, LESSONS-RULES.lock, TODO.md, automation-spec.md  # The lessons ledger, its retirement registry, its baseline lock; deferred harness capabilities; Time/Proactive activation contract

   The dropped parenthetical "(blocks at the Compound Gate)" is the Compound Gate section's own rule
   ("Run `python3 loop/check-loop.py` at every Compound Gate and before a unit's closing commit").

6. Main Flow — the block, before and after:

   > Open Loop -> Contract Gate -> Outer Goal/Loop when long-running
   >           -> Closed Loop -> Checker -> Reviewer -> Compound Gate
   >           -> incremental Reviewer if learning writes -> Goal Gate
   >           -> Commit/Deliver -> Record -> Next / Stop

   Now:

   > Open Loop -> Contract Gate -> Outer Goal/Loop when long-running -> Closed Loop -> Checker -> Reviewer
   >           -> Compound Gate -> incremental Reviewer if learning writes -> Goal Gate -> Commit/Deliver -> Record -> Next / Stop

   The same steps in the same order; only the line breaks changed.
