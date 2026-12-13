# schedule-workbench Loop Engineering

`loop/` is this project's Loop Harness and the single entry point for its execution procedure. It instantiates the universal cycle without
replacing root instructions, accepted contracts, code, tests, CI or delivery evidence. This file is the rules; the dated human rulings, the
initialization evidence, the three feedback loops and this file's pre-refactor text are in [RATIONALE.md](RATIONALE.md). Root instructions:
`AGENTS.md`. `CURRENT.md` is the sole compact machine-readable runtime authority: the hot chain is `CURRENT.md` -> named behavior contract
section -> optional named work-item section -> named `VERIFIERS.md` section. `STATE.md` is a recovery checkpoint and never a gate.

## Read Order

1. Read the root instructions and this file; read [contract selection](spec-flow.md) only in Open Loop.
2. Run `context-pack.sh --role <orchestrator|builder|checker|reviewer>` for the active behavior contract, the optional parent/work item and
   the verifier excerpt.
3. Read [Builder](agents/builder.md), [Checker](agents/checker.md) or [Reviewer](agents/reviewer.md) only when performing that role.
4. Expand linked canonical files only for a concrete dependency, ambiguity or risk.
5. Read [Hook boundaries](hooks/README.md) when writing, committing, pushing or configuring a host.
6. Use [RepoWiki rules](repowiki/README.md) to create or maintain the human/agent module map.

## Resume Gate

After interruption, context compaction, handoff or a different terminal/session, confirm the exact repository/worktree, branch/HEAD, base and
active contract before new writes; inspect staged, unstaged and untracked state plus the active-scope diff; reconcile it with `CURRENT.md`,
the contract and the latest evidence. `STATE.md` is a hint only — replace it from canonical facts when it drifts. Report the recovered state,
any drift or ownership ambiguity and the next bounded action first, and stay read-only when overlapping changes make scope, ownership or
accepted behavior materially unclear. This reruns Branch Preflight for recovery; it does not replace write, commit or push gates.

## Directory Map

```text
loop/
  README.md, RATIONALE.md         # The rules; the dated rulings, the initialization evidence, this file's pre-refactor text
  spec-flow.md                    # Change classification and contract path
  context-pack.sh, check-loop.py  # Bounded active-section context; the records' static self-check (blocks at the Compound Gate)
  CURRENT.md, STATE.md            # Machine runtime authority; replaceable recovery checkpoint, never a gate
  VERIFIERS.md                    # Global gates, the current unit's rows, product re-entry
  LESSONS.md, LESSONS-RETIRED.md, LESSONS-RULES.lock  # The lessons ledger, its retirement registry and its baseline lock
  TODO.md, automation-spec.md     # Deferred harness capabilities; Time/Proactive activation contract
  agents/, hooks/, repowiki/      # Role contracts; the two Hook surfaces and self-test; the human/agent module map
  CURRENT-HISTORY.md, VERIFIERS-ARCHIVE.md, LESSONS-ARCHIVE.md, TODO-ARCHIVE.md  # Verbatim history; no Loop reads them
```

Do not add `PROMPTS.md` until project-specific prompts cannot be represented by contracts, roles, hooks or external skills.

## No-Goal Entry

Invoked without an explicit goal, enter the read-only Demand Discovery path in [spec-flow.md](spec-flow.md) automatically: do not stop at
"provide a goal", and do not create a canonical PRD, spec, issue or code change. Produce an evidence-backed Demand Discovery Brief, an
explicit `no recommendation`, or bounded discovery questions. A human selects or authorizes a candidate before requirement alignment and
contract creation begin.

## Main Flow

```text
Open Loop -> Contract Gate -> Outer Goal/Loop when long-running
          -> Closed Loop -> Checker -> Reviewer -> Compound Gate
          -> incremental Reviewer if learning writes -> Goal Gate
          -> Commit/Deliver -> Record -> Next / Stop
```

### Open Loop

Classify the change with [spec-flow.md](spec-flow.md); discover facts, align intent and create the smallest sufficient product, requirement,
specification, architecture or change contract. Exploration is never an execution claim. With no explicit goal, start with Demand Discovery.

### Contract Gate

Enter Closed Loop only when the accepted contract identifies: outcome, scope, non-goals, assumptions and source of truth; one bounded execution
unit with objective acceptance evidence; verifier commands/capabilities and evidence location; a RED/TDD plan for code behavior changes;
branch/worktree, authority, human gates, stop rules and delivery boundary; for long Goals the success predicate, independent verifier, max
attempts, TTL/deadline, budget policy, exhaustion outcome and fresh-context requirement; and traceability from requirement/problem to behavior
contract, optional work item, verifier and evidence — task files may decompose work but never replace behavior truth. Unresolved items stay in
Open Loop. `CURRENT.md` points to the contract and never replaces it, and the Orchestrator invalidates prior Checker/Reviewer verdicts before
any new product write.

### Outer Goal/Loop

Start one outer Goal for a long or multi-unit accepted contract with the host's long-running primitive; it contains already-defined units and is
not restarted per unit. A small single unit may enter Closed Loop directly. It is not a scheduler and grants no authority beyond the contract.

### Closed Loop

For a code unit the Builder preflights, invokes the unique `tdd` method skill, obtains an observable RED, implements minimum GREEN, refactors only
as needed and collects evidence. The Checker proves whether acceptance passes; the Reviewer audits whether the diff, evidence and claim are
trustworthy. Both are read-only, and the Builder cannot approve its own completion. Only one Orchestrator per worktree updates `CURRENT.md`,
`STATE.md`, `VERIFIERS.md` and the learning artifacts; the other roles return structured handoffs.

### Goal Gate

The Goal Gate is the Orchestrator's state decision, not a fourth agent: `candidate + Checker evidence + Reviewer trust review + limits ->
CONTINUE | SATISFIED | BLOCKED | EXHAUSTED | WAITING_HUMAN`. Routine verifier failures return to bounded repair; a missing capability, an
exhausted limit, a material direction decision or absent authority follows the contracted outcome.

### Stage Checkpoint

For a long task, after each accepted phase/spec/milestone and before the next, the Orchestrator replaces `CURRENT.md`'s runtime fields first, then
replaces the `STATE.md` checkpoint with the objective/contract, independently verified completion, governing decisions, remaining
problems/risks/gates, evidence location and next bounded action. Create and report the same checkpoint before a material handoff or a likely
context boundary when progress occurred. Use replacement/compression, not append-only history: machine status, verdicts, fingerprint, evidence
path and next live only in `CURRENT.md`; if interrupted, `CURRENT.md` wins and `STATE.md` is regenerated. The checkpoint is recovery context,
not completion evidence.

### Compound Gate

After every candidate code, bug-fix, refactor, architecture or material workflow unit has passed Checker and Reviewer, and before the Goal Gate,
commit/delivery or the next unit, the Orchestrator scans Builder, Checker, Reviewer and all Subagent/lens outputs for blockers, failed approaches,
findings, environment gaps and decisions. The scan is mandatory; with no evidenced reusable signal, report `NO-PROMOTION` and write nothing.
Route recurring failures to a test/verifier/eval, substantial diagnosis or decisions through `ce-compound-lite` to at most one solution document,
module facts to RepoWiki, and concise recurring guidance to `LESSONS.md` Active Lessons; promote to `AGENTS.md` only when a rule is stable, needed
in most tasks, not discoverable from code/spec/docs, and passes the local slim/refactor and authority rules.

**The lessons ledger is a gate.** Run `python3 loop/check-loop.py` at every Compound Gate and before a unit's closing commit: it enforces the Active
budget (12 blocks / 22000 B), the inbox cap and its 90-day judgment clock, the rules ↔ executors table, the retirement registry and the baseline
lock. An overflow is a failed gate, never a silent truncation; raising a budget is a human decision recorded in `loop/TODO.md`.

**Prune, do not raise the cap** (the human's ruling of 2026-10-24, verbatim in `RATIONALE.md`): what leaves is a lesson whose evidence no longer
holds, one now discoverable from the repo, or one that narrates a single unit's history; what stays is a rule that prevents a recurring failure,
until a document is proven to carry it. The Orchestrator applies it at the Compound Gate on the human's order, and a prune is a learning write
that needs an incremental Reviewer before the commit. **Digest, then delete** (the human's ruling of 2026-11-05): a candidate distilled into
`AGENTS.md` or the Active Lessons is deleted from the Candidate Inbox, and the one-line pointer recording where it went lives in
`loop/LESSONS-ARCHIVE.md`.

Only the Orchestrator writes learning artifacts; read-only reviewers and subagents submit candidates. Active Lessons are read every Loop; the
Candidate Inbox is read only at this gate. A learning write needs ONE incremental Reviewer review before commit/delivery, and that review CLOSES
the gate: a PASS ends the chain and its findings are recorded, not re-audited; only a BLOCK reopens the review, and then over the changed lines
alone. An incremental review re-verifies what changed since the last verdict, and an attempt lost to a transport error carries no verdict and is
not a round. The Reviewer's code review of a product change is untouched by this.

## Product Re-entry

When the accepted contract or milestone is complete and no next unit is already accepted, stop code execution and produce a Product Re-entry Review:
recommend candidates from the accepted roadmap/PRD, delivery evidence, external feedback if connected, known risks and unresolved opportunities,
or state `no recommendation` when evidence is insufficient. The agent may recommend or draft, but must not create a canonical PRD/spec, issue, PR,
merge or product change without new authorization. A selected new feature or major product change returns to Open Loop: align requirements, use
`grill-me` when uncertainty remains, draft a PRD through `to-prd` or an equivalent local draft, obtain human acceptance, create the
project-selected spec, then pass the Contract Gate. Known bug fixes and bounded optimizations may use a lightweight contract.

## Human Oversight

Default to **human-on-the-loop**: inside the frozen contract, continue diagnosis, add missing RED or evidence, repair technical findings, rerun
checks and keep state visible. Enter **human-in-the-loop** only when value/behavior cannot be derived from accepted facts; scope or priority must
change; architecture, public contract, data, permissions, security, cost or an external dependency needs a material decision; an
irreversible/production action needs authority; a high-impact incident appears; or bounded evidence-driven attempts cannot progress.

## Readiness And Automation

The adapter begins at **L0 Draft**. L1 is report-only; L2 allows bounded assisted writes with verification; L3 allows only explicitly contracted
Time/Proactive execution with proven signals, cursor/deduplication, least privilege, budget, circuit breaker, run history, rollback and human
escalation. See [automation-spec.md](automation-spec.md). File presence is not readiness evidence: run `python3 loop/check-loop.py` after material
harness changes. The template's `audit_loop.py` lives outside this repository, in the universal-work-loop skill's `scripts/` directory.

## Facts And Learning

- Product intent: the accepted requirement/PRD when needed; behavior promise: the accepted spec/change contract; a task ledger is execution
  decomposition, never the behavior contract.
- Runtime fact: code, tests, schema, migration and configuration. Runtime authority: `CURRENT.md`; recovery hint: `STATE.md`; commands:
  `VERIFIERS.md`.
- Delivery proof: the artifact location the active contract selects; module map: RepoWiki, linking back to these facts.

Ordinary progress stays in state, contract or evidence — never in `LESSONS.md` or `AGENTS.md`.
