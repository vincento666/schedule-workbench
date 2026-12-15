# Loop Flow

Read when a gate runs. `README.md` is the entry; `VERIFICATION.md` holds the test, mutation and
evidence rules; `spec-flow.md` selects the contract.

## Invariants
- The accepted contract is behavior truth. A task ledger, lesson, README or commit message never
  replaces it; runtime facts are code, tests, schema and configuration.
- A behavior change is TDD: observable RED, minimum GREEN, then a mutation proof. A compile error is
  not evidence; a pin's RED must be an assertion failure.
- The builder never approves its own completion. Verification and review run in fresh context,
  read-only, run the real commands and map every acceptance item to evidence.
- The human owns contract acceptance, merge, push and deploy. No agent raises its own write or
  approval policy. Removed text goes verbatim to an archive; `CURRENT.md` is the only runtime pointer.

## Flow
```text
Open Loop -> Contract (+ verification contract) -> independent contract check -> human accepts
  -> Apply (TDD slices) -> gates -> independent verification + mutation + real-app/UAT
  -> two-axis review -> Learning Gate -> close -> next / stop
```

### Open Loop
Use `spec-flow.md` to classify the change. With no explicit goal, do read-only Demand Discovery and
return an evidence-backed brief, `no recommendation`, or bounded questions. A human authorizes a
candidate before requirement alignment, a canonical PRD/spec or code. Exploration is not an execution
claim.

### Contract
State the smallest sufficient contract: outcome, scope, non-goals, assumptions and source of truth;
one bounded unit with objective acceptance, verifier commands, evidence location and a RED/TDD plan;
branch, authority, human gates, stop rules and delivery boundary. A long goal also states its success
predicate, independent verifier, max attempts, TTL, budget, exhaustion outcome and fresh-context
requirement. Traceability is requirement -> behaviour -> work item -> verifier -> evidence.

Every new or changed contract also has the one-page **verification contract** in
`VERIFICATION.md`: target, 3–5 observable behaviours, one falsifiable criterion per behaviour with a
`read` / `run` / `real` evidence level, 3–5 "done but wrong" methods, and out-of-scope. A contract
accepted before 2026-12-15 keeps its accepted form; its acceptance and RED/TDD plan are the
verification contract, and nothing is narrowed.

### Contract check
Before Apply, one fresh-context checker compares contract to request and repo: traceability,
falsifiability, bad-method coverage, scope, readability and alignment with a referenced first-party
fact. It returns `PASS` or `GAPS` with location and severity. Fix GAPS before Apply; at most two
rounds, then the human decides. A legacy accepted contract is not rewritten; check its accepted text.

### Apply
Preflight branch/worktree, dirty state, frozen scope, authority and stop rules. Run the `tdd` skill
before the first production edit. Slice by slice: criterion/RED, minimum GREEN, fast checks, evidence,
then the next. Commit at the granularity the contract states; where per-slice commits are authorized,
one per verified slice and at most three adjacent tasks without a stated reason. Stay inside the frozen
scope. Product writes use the Hook-guarded edit tool; Bash is for inspection, tests and builds. The
Builder does not update `CURRENT.md` or learning artifacts mid-Apply.

### Verify and review
At close run the full `VERIFIERS.md` set; the fresh-context, read-only Checker, Reviewer and UAT path,
their outputs and the mutation rules are in `VERIFICATION.md`. A missing verdict is not a pass.

### Learning Gate
Scan Builder, Checker, Reviewer and all subagent findings. With no evidenced reusable signal report
`NO-PROMOTION` and write nothing. Route to the highest durable form: recurring failure -> test, type,
lint, guard or verifier; substantial diagnosis or decision -> at most one solution document; module
facts -> RepoWiki; concise recurring judgment -> `LESSONS.md`; a rule for most tasks that code/docs
cannot reveal -> `AGENTS.md` (then run `agents-md-slim`). A comment or prose warning is the last
resort. Only the Orchestrator writes learning artifacts. Digest, then delete: the promoted candidate leaves
the inbox, pointer in the archive. A learning write needs one incremental Reviewer pass over the changed lines; a PASS closes it,
and only a BLOCK reopens it. An Active prune needs a human order and a recorded proof: it leaves when
its evidence no longer holds, the repo already carries it, or it narrates one unit; keep a recurring
rule until a document is proven to carry it. Never truncate or raise a budget silently.

### Close
Update the truth layer or archive the change as the contract requires, update `CURRENT.md` to the
next unit or completed state, and write one Gate Report: verdict, evidence map and links, findings
dispositioned, limits and next step. Evidence carries numbers; records carry verdict and pointers.
Commit. The decision is CONTINUE | SATISFIED | BLOCKED | EXHAUSTED | WAITING_HUMAN. An ordinary unit
is complete when its contract is verified; a long goal only when its success predicate is verified and
its limits are empty. Report the same checkpoint before a material handoff or likely context boundary;
it is recovery context, not completion evidence.

## Long goals
Use one outer host Goal for an accepted multi-unit contract; do not restart it per unit. A small unit
may enter Apply directly. The Goal is not a scheduler and grants no authority beyond the contract.
Routine verifier failures return to bounded repair; exhausted attempts, TTL or budget follow the
contracted `BLOCKED` / `EXHAUSTED` / `WAITING_HUMAN` outcome.

## Stops and autonomy
Default to continuing inside the accepted contract. Surface a decision only for: (1) scope, priority
or a design fork accepted facts do not settle; (2) irreversible, destructive, security, cost or
production action; (3) a blocker verdict or contested verification conclusion; (4) a change to a
contract, `AGENTS.md`, an ADR or this process, or a merge the house rule forbids; (5) an incident,
exhausted attempt, missing authority or unplanned requirement. Do not ask "should I continue". Group
decision questions; give the recommendation and the cost of each option. A fact observable by running
the code is not a human decision: run a bounded probe first.

## Roles
The Orchestrator owns records and the gate and writes no product code. The Builder is the only role
that writes product artifacts and pins, and returns a handoff; it cannot certify its own completion.
Only the Orchestrator updates `CURRENT.md`, verifiers and learning artifacts. Checker is the
independent verifier. Reviewer is the independent trust auditor. UAT is a fresh-context agent, or a
human for a high-stakes or taste-dependent case, that drives the real product. Checker, Reviewer and
UAT write nothing. If fresh context is unavailable, record it; do not claim a fresh result.

## Records and context
One `CURRENT.md` pointer, one contract (with its verification page), optionally one task ledger and
one Gate Report per change; an inbox entry only for a durable lesson. A report carries verdicts and
pointers, not restated numbers. Evidence survives, binds to the tree it measured and quotes commands
exactly with their pathspecs. Pointers use titles or symbols, not line numbers, and no volatile
identifiers such as PIDs. Keep canonical records, pending proposals and audit events separate.

Product intent is the accepted PRD when needed; the behavior promise is the accepted contract;
runtime fact is code, tests, schema and configuration; delivery proof is the artifact the contract
names; the module map is RepoWiki. Ordinary progress stays in state, contract or evidence, never in
`LESSONS.md` or `AGENTS.md`.

Do not add a PROMPTS file; prompts live in contracts, this flow, `VERIFICATION.md`, hooks or skills.

## Product re-entry and automation
When the accepted contract or milestone is complete and no next unit is accepted, stop code
execution and produce a Product Re-entry Review: evidence-backed candidates from the accepted
roadmap/PRD, delivery evidence, connected feedback, known risks and open opportunities, or `no
recommendation`. Do not create a canonical PRD, spec, issue, change or external action without
authorization. A selected new feature returns to Open Loop.

Automation starts at L0/L1 report-only and follows `automation-spec.md`; file presence is not
readiness. L2 requires bounded writes with verification; L3 only explicitly contracted Time/Proactive
execution with least privilege, budget, run history, rollback and human escalation. No automation
bypasses the contract, TDD, verification or human merge boundary.

## Recovery
After interruption, compaction, handoff or another terminal: confirm worktree, branch/HEAD, base and
active contract; inspect staged, unstaged and untracked state plus the active-scope diff; reconcile
with `CURRENT.md`, the contract and the latest evidence. Report the recovered state, drift or
ownership ambiguity and next bounded action first. Stay read-only when overlap makes scope or
ownership unclear. Recovery does not replace write, commit or push gates.
