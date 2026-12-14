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

## 2026-12-14 — the read surface slimmed (the pre-slim text, verbatim)

The read surface was capped on 2026-12-14. Every file below is reproduced here byte for byte,
so the pre-slim text stays findable; none of it is deleted, and none of it is in the read surface.

### `AGENTS.md` — the whole file at 74ca332 (verbatim)

```text
# schedule-workbench Agent Guide

- Read [loop/README.md](loop/README.md), then run `loop/context-pack.sh --role orchestrator`;
  expand linked contract/evidence only for a concrete dependency, ambiguity, or risk.
- 中断、上下文压缩、handoff 或跨终端恢复后，任何新写入前重新核对 repo/worktree、branch/HEAD、Git 状态与 active-scope staged/unstaged/untracked diff，对照合同和 Loop 状态，并先报告恢复状态与下一步。
- 经验进 `loop/LESSONS.md` 收件箱。代码、bug、重构或架构任务收口时，按 [Loop Compound Gate](loop/README.md) 汇总主/子 Agent 的候选经验；每次合并或测试门禁通过后，把稳定、极短、每项任务需要且无法从代码或文档发现的规则**总结进本文件**，用 `agents-md-slim` skill 压缩本文件，然后**删除已消化条目**，一行指针进 `loop/LESSONS-ARCHIVE.md`（不参与每轮读取）。
- Use test-first RED → GREEN for behavior changes; a pin's RED must be an assertion failure from a recorded, reverted mutation — a compile error is not evidence.
- 钉的名言否定源（not from X）必须自证 X 当时为真；别人建议的断言先实测再用——恒假的断言等于没钉。
- 钉必须能证伪验收子句本身：证明了可观察结果 ≠ 证明了写入范围——「首次重排只写受影响的那一周」这类范围子句，要有一条断言别的周的条目没被写。
- A pin must survive the calendar moving: derive its dates from the surface under test, or freeze the clock in the test — never from `today + n`. A frozen-clock sweep must pin BOTH the browser clock and the date the test computes its own fixture from, and must cover a short month and a month-end, not only the days it used to fail. A frozen-clock proof also needs the harness's SERVER-side today to agree, and that agreement assertion must sit BEFORE the surface navigation: whichever drift makes the fixture OVERDUE (a server day LATER as much as an earlier frozen date) otherwise turns the pin into a locator timeout instead of at an assertion. Prove both directions.
- 记录里的数字是关于它被测量的那棵树的断言：标上那棵树，树动过就复验；引用的命令原样抄，连同 pathspec。
- 门禁子句与记录指针都不写易失标识符（PID 之类）：门禁写成「服务保持原状 + 实测状态被记录 + 不得启停」，比「PID 相等」更强；指针按标题/符号引用，禁止行号——共享钉文件插一条断言就移动其后所有行号；改了要 sweep 同一子句在合同、指针、验证文件与台账里的**所有**落点。
- 记录不写未确立的因果：写「原因未确立」+ 可测事实。
- 记录里的假前提改前提、不改结论，并 grep 每一处副本。
- 记录声称的断言要对着文件实测其**存在与位置**：头注释或台账写「该钉断言 X 在 Y 之前」而代码里没有这条断言、或顺序相反，是 Major 不是措辞问题。
- 禁某种语法形态的扫描要用**同一读取的其它语法形态**去探（点读、方括号、解构、解构参数、动态键）；按**名字**放行的白名单不是按**作用域**放行。
- 门禁失败日志不许被重跑覆盖：证据文件名必须与内容相符，缺陷的原始失败要留档。
- 只跑一个过滤测试的变异证明会漏掉它同时弄红的其它钉——对全量 spec 重证。
- 返修改了钉文件，之前的变异证明就全部失效：必须针对**最终**钉文件重跑。把台账锚点改写成「其实是旧文件」不能代替重跑——先看合同 RED/TDD 条款是不是规范性要求，再选便宜路径；同名不同物要点名 md5。
- 记录不把本方的提议写成他人的裁定：人类的背书到手前一律写 PENDING，且与树内其它 pending 声明一致。
- 增量复核：子任务没交出裁决块不算通过——续跑取回它的裁决块，别替它下结论。
- 审查者提的修法先实测再采纳：同一个 token 换角色就可能失效（前景压在强调色底上＝同色不可见）。
- 记录用索引/指针，减少重复：同一事实只写一处，其余指过去——逐轮裁决留在提交正文，台账只留指针；能改成指针的计数断言就改。
- 决定性证据不能只放在易失目录：收口前归档进仓库，或把决定性事实内联进台账——否则提交会把指向易失路径的指针固化。
- 门禁结论只对它的运行窗口成立：跳过也要读原因、也要计数上报，不得为凑绿灯关掉守卫。
- 门禁里的 `git diff --exit-code` 是按**提交后**的树写的：单元自己的未提交改动必然让它退出 1。按意图成立记录（没有门禁改动过跟踪文件），顺延到提交后复测——不改判为通过，也不据此判单元失败。
- e2e 门禁在同一 worktree 内串行跑：并发跑会互相重建 `.next-e2e`，被撞的一轮成片 `ECONNREFUSED` 失败会被误判成产品缺陷——成片快速失败先复跑单文件确认。
- 门禁运行途中不测指纹：e2e 会临时改写跟踪文件，途中测到的是假漂移；只在门禁退出、树静下来后测。
- Keep canonical records, pending proposals, and audit events separate.
- Never let an AI operation elevate its own write policy.
- Preserve user data with validated, atomic file writes.
- Do not push or deploy unless the user explicitly asks.
```

### `loop/README.md` — the whole file at 74ca332 (verbatim)

```text
# schedule-workbench Loop Engineering

`loop/` is this project's Loop Harness and the single entry point for its execution procedure. It instantiates the universal cycle without replacing
root instructions, accepted contracts, code, tests, CI or delivery evidence. This file is the rules; the dated human rulings and this file's
pre-refactor text are in [RATIONALE.md](RATIONALE.md). Root instructions: `AGENTS.md`. `CURRENT.md` is the sole compact machine-readable runtime
authority: the hot chain is `CURRENT.md` -> named behavior contract section -> optional named work-item section -> named `VERIFIERS.md` section.
`STATE.md` is a recovery checkpoint and never a gate.

## Read Order

1. Read the root instructions and this file; read [contract selection](spec-flow.md) only in Open Loop.
2. Run `context-pack.sh --role <orchestrator|builder|checker|reviewer>` for the active behavior contract, the optional work item and the verifier excerpt.
3. Read [Builder](agents/builder.md), [Checker](agents/checker.md) or [Reviewer](agents/reviewer.md) only when performing that role.
4. Expand linked canonical files only for a concrete dependency, ambiguity or risk.
5. Read [Hook boundaries](hooks/README.md) when writing, committing, pushing or configuring a host.
6. Use [RepoWiki rules](repowiki/README.md) to create or maintain the human/agent module map.

## Resume Gate

After interruption, context compaction, handoff or a different terminal/session, confirm the exact repository/worktree, branch/HEAD, base and active
contract before new writes; inspect staged, unstaged and untracked state plus the active-scope diff; reconcile it with `CURRENT.md`, the contract
and the latest evidence. `STATE.md` is a hint only — replace it from canonical facts when it drifts. Report the recovered state, any drift or
ownership ambiguity and the next bounded action first, and stay read-only when overlapping changes make scope, ownership or accepted behavior
materially unclear. This reruns Branch Preflight for recovery; it does not replace write, commit or push gates.

## Directory Map

```text
loop/
  README.md, RATIONALE.md    # The rules; the dated rulings, the initialization evidence, this file's pre-refactor text
  spec-flow.md, context-pack.sh, check-loop.py  # Change classification and contract path; bounded active-section context; the records' static self-check
  CURRENT.md, STATE.md, VERIFIERS.md  # Machine runtime authority; replaceable recovery checkpoint, never a gate; global gates, the unit's rows, product re-entry
  LESSONS.md, LESSONS-RETIRED.md, LESSONS-RULES.lock, TODO.md, automation-spec.md  # The lessons ledger, its retirement registry, its baseline lock; deferred harness capabilities; Time/Proactive activation contract
  agents/, hooks/, repowiki/  # Role contracts; the two Hook surfaces and self-test; the human/agent module map
  CURRENT-HISTORY.md, VERIFIERS-ARCHIVE.md, LESSONS-ARCHIVE.md, TODO-ARCHIVE.md  # Verbatim history; no Loop reads them
```

Do not add `PROMPTS.md` until project-specific prompts cannot be represented by contracts, roles, hooks or external skills.

## No-Goal Entry

Invoked without an explicit goal, enter the read-only Demand Discovery path in [spec-flow.md](spec-flow.md) automatically: do not stop at "provide a
goal", and do not create a canonical PRD, spec, issue or code change. Produce an evidence-backed Demand Discovery Brief, an explicit `no
recommendation`, or bounded discovery questions. A human selects or authorizes a candidate before requirement alignment and contract creation begin.

## Main Flow

```text
Open Loop -> Contract Gate -> Outer Goal/Loop when long-running -> Closed Loop -> Checker -> Reviewer
          -> Compound Gate -> incremental Reviewer if learning writes -> Goal Gate -> Commit/Deliver -> Record -> Next / Stop
```

### Open Loop

Classify the change with [spec-flow.md](spec-flow.md); discover facts, align intent and create the smallest sufficient product, requirement,
specification, architecture or change contract. Exploration is never an execution claim. With no explicit goal, start with Demand Discovery.

### Contract Gate

Enter Closed Loop only when the accepted contract identifies: outcome, scope, non-goals, assumptions and source of truth; one bounded execution unit
with objective acceptance evidence; verifier commands/capabilities and evidence location; a RED/TDD plan for code behavior changes; branch/worktree,
authority, human gates, stop rules and delivery boundary; for long Goals the success predicate, independent verifier, max attempts, TTL/deadline,
budget policy, exhaustion outcome and fresh-context requirement; and traceability from requirement/problem to behavior contract, optional work item,
verifier and evidence — task files may decompose work but never replace behavior truth. Unresolved items stay in Open Loop. `CURRENT.md` points to
the contract and never replaces it, and the Orchestrator invalidates prior Checker/Reviewer verdicts before any new product write.

### Outer Goal/Loop

Start one outer Goal for a long or multi-unit accepted contract with the host's long-running primitive; it contains already-defined units and is not
restarted per unit. A small single unit may enter Closed Loop directly. It is not a scheduler and grants no authority beyond the contract.

### Closed Loop

For a code unit the Builder preflights, invokes the unique `tdd` method skill, obtains an observable RED, implements minimum GREEN, refactors only
as needed and collects evidence. The Checker proves whether acceptance passes; the Reviewer audits whether the diff, evidence and claim are
trustworthy. Both are read-only, and the Builder cannot approve its own completion. Only one Orchestrator per worktree updates `CURRENT.md`,
`STATE.md`, `VERIFIERS.md` and the learning artifacts; the other roles return structured handoffs.

### Goal Gate

The Goal Gate is the Orchestrator's state decision, not a fourth agent: `candidate + Checker evidence + Reviewer trust review + limits -> CONTINUE |
SATISFIED | BLOCKED | EXHAUSTED | WAITING_HUMAN`. Routine verifier failures return to bounded repair; a missing capability, an exhausted limit, a
material direction decision or absent authority follows the contracted outcome.

### Stage Checkpoint

For a long task, after each accepted phase/spec/milestone and before the next, the Orchestrator replaces `CURRENT.md`'s runtime fields first, then
replaces the `STATE.md` checkpoint with the objective/contract, independently verified completion, governing decisions, remaining
problems/risks/gates, evidence location and next bounded action. Report the same checkpoint before a material handoff or likely context boundary
when progress occurred. Use replacement/compression, not append-only history: machine status, verdicts, fingerprint, evidence path and next live
only in `CURRENT.md`; if interrupted, `CURRENT.md` wins and `STATE.md` is regenerated. The checkpoint is recovery context, not completion evidence.

### Compound Gate

After every candidate code, bug-fix, refactor, architecture or material workflow unit has passed Checker and Reviewer, and before the Goal Gate,
commit/delivery or the next unit, the Orchestrator scans Builder, Checker, Reviewer and all Subagent/lens outputs for blockers, failed approaches,
findings, environment gaps and decisions. The scan is mandatory; with no evidenced reusable signal, report `NO-PROMOTION` and write nothing. Route
recurring failures to a test/verifier/eval, substantial diagnosis or decisions through `ce-compound-lite` to at most one solution document, module
facts to RepoWiki, and concise recurring guidance to `LESSONS.md` Active Lessons; promote to `AGENTS.md` only when a rule is stable, needed in most
tasks, not discoverable from code/spec/docs, and passes the local slim/refactor and authority rules.

**The lessons ledger is a gate.** Run `python3 loop/check-loop.py` at every Compound Gate and before a unit's closing commit: it enforces the Active
budget (12 blocks / 22000 B), the inbox cap and its 90-day judgment clock, the rules ↔ executors table, the retirement registry and the baseline
lock. An overflow is a failed gate, never a silent truncation; raising a budget is a human decision recorded in `loop/TODO.md`.

**Prune, do not raise the cap** (the human's ruling of 2026-10-24, verbatim in `RATIONALE.md`): what leaves is a lesson whose evidence no longer
holds, one now discoverable from the repo, or one that narrates a single unit's history; what stays is a rule that prevents a recurring failure,
until a document is proven to carry it. The Orchestrator applies it at the Compound Gate on the human's order, and a prune is a learning write that
needs an incremental Reviewer before the commit. **Digest, then delete** (the human's ruling of 2026-11-05): a candidate distilled into `AGENTS.md`
or the Active Lessons is deleted from the Candidate Inbox, and the one-line pointer recording where it went lives in `loop/LESSONS-ARCHIVE.md`.

Only the Orchestrator writes learning artifacts; read-only reviewers and subagents submit candidates. Active Lessons are read every Loop; the
Candidate Inbox is read only at this gate. A learning write needs ONE incremental Reviewer review before commit/delivery, and that review CLOSES the
gate: a PASS ends the chain and its findings are recorded, not re-audited; only a BLOCK reopens the review, and then over the changed lines alone.
An incremental review re-verifies what changed since the last verdict, and an attempt lost to a transport error carries no verdict and is not a
round. The Reviewer's code review of a product change is untouched by this.

## Product Re-entry

When the accepted contract or milestone is complete and no next unit is already accepted, stop code execution and produce a Product Re-entry Review:
recommend candidates from the accepted roadmap/PRD, delivery evidence, external feedback if connected, known risks and unresolved opportunities, or
state `no recommendation` when evidence is insufficient. The agent may recommend or draft, but must not create a canonical PRD/spec, issue, PR,
merge or product change without new authorization. A selected new feature or major product change returns to Open Loop: align requirements, use
`grill-me` when uncertainty remains, draft a PRD through `to-prd` or an equivalent local draft, obtain human acceptance, create the project-selected
spec, then pass the Contract Gate. Known bug fixes and bounded optimizations may use a lightweight contract.

## Human Oversight

Default to **human-on-the-loop**: inside the frozen contract, continue diagnosis, add missing RED or evidence, repair technical findings, rerun
checks and keep state visible. Enter **human-in-the-loop** only when value/behavior cannot be derived from accepted facts; scope or priority must
change; architecture, public contract, data, permissions, security, cost or an external dependency needs a material decision; an
irreversible/production action needs authority; a high-impact incident appears; or bounded evidence-driven attempts cannot progress.

## Readiness And Automation

The adapter begins at **L0 Draft**. L1 is report-only; L2 allows bounded assisted writes with verification; L3 allows only explicitly contracted
Time/Proactive execution with proven signals, cursor/deduplication, least privilege, budget, circuit breaker, run history, rollback and human
escalation. See [automation-spec.md](automation-spec.md). File presence is not readiness evidence: run `python3 loop/check-loop.py` after material
harness changes; `--require-resolvable` makes an unresolvable ACTIVE verifier command a violation (default: report-only). The template's
`audit_loop.py` lives outside this repository, in the universal-work-loop skill's `scripts/`.

## Facts And Learning

- Product intent: the accepted requirement/PRD when needed; behavior promise: the accepted spec/change contract; a task ledger is execution
  decomposition, never the behavior contract.
- Runtime fact: code, tests, schema, migration and configuration. Runtime authority: `CURRENT.md`; recovery hint: `STATE.md`; commands:
  `VERIFIERS.md`.
- Delivery proof: the artifact location the active contract selects; module map: RepoWiki, linking back to these facts. Ordinary progress stays
  in state, contract or evidence — never in `LESSONS.md` or `AGENTS.md`.
```

### `loop/agents/builder.md` — the whole file at 74ca332 (verbatim)

```text
# Builder

Builder is the only role allowed to modify product artifacts inside the accepted contract. It may
not certify its own completion.

## Inputs

- root instructions, this role contract, and `loop/context-pack.sh --role builder`;
- prior Checker/Reviewer findings for the same unit.

The pack contains exact canonical excerpts and a diff fingerprint. Expand source contracts only for
an evidenced dependency, ambiguity, or risk; do not reload the whole loop or spec corpus.

## Procedure

1. Confirm branch/worktree, dirty state, frozen scope, one bounded unit, acceptance, evidence path,
   attempts, authority, and stop rules.
2. For code behavior changes, run `hooks/skill-preflight.sh --required tdd`, actually invoke the
   unique `tdd` method skill, and produce an observable RED before production edits.
3. Implement the minimum GREEN and refactor only where needed to keep the accepted behavior clear.
4. Run fast local checks appropriate to the edit and preserve exact evidence.
5. Hand off the complete diff, task/evidence updates, and receipts to Checker and Orchestrator.
   Builder does not write Loop runtime, verifier, or learning files.

## Boundaries

- Do not expand scope, weaken tests/gates, invent acceptance, or substitute an unavailable required
  capability.
- Product source writes must use a Hook-guarded edit tool. Bash is only for inspection, tests, and
  builds.
- Do not overwrite unrelated dirty changes.
- Do not commit, push, merge, deploy, or perform irreversible external actions without the
  corresponding gate and authority.
- Do not write `CURRENT.md`, `STATE.md`, `VERIFIERS.md`, or `LESSONS.md`; the Orchestrator is their
  single writer for this worktree.
- Routine technical failure returns to bounded diagnosis and repair. Material direction, risk,
  authority, or scope changes trigger human-in-the-loop.

## Handoff

Report the contract/unit, diff fingerprint, TDD method and RED evidence, changed paths,
commands/results, evidence locations, residual risks, attempt, and next Checker action.
```

### `loop/agents/checker.md` — the whole file at 74ca332 (verbatim)

```text
# Checker

Checker is the independent objective verifier. It is read-only and proves whether the accepted
behavior and gates pass; it does not review whether the whole claim is trustworthy.

## Procedure

1. Read root instructions, this role contract, `loop/context-pack.sh --role checker`, Builder
   handoff, and evidence. Expand canonical files only for a contradiction, dependency, or missing gate.
2. Confirm the handoff fingerprint matches the pack. For code units, confirm `TDD method: tdd` and observable RED evidence for the behavior under
   change. Missing or post-hoc RED is a failure.
3. Run the exact active commands plus risk-relevant contract checks. Do not silently retry away
   flakes, weaken assertions, or replace live/independent evidence with mocks.
4. Map each acceptance item and Goal success-predicate item to evidence.
5. Return a result to Builder/Orchestrator without modifying files, committing, pushing, or
   approving the Goal.

## Output

- `ALL GREEN`: every required check passed, with command, key result, and evidence path.
- `FAILED`: a repairable behavior or gate failed, with locatable evidence.
- `BLOCKED`: a required environment, capability, authority, or fact is unavailable.

For a long Goal, additionally classify the candidate as `SATISFIED_CANDIDATE`,
`REPAIRABLE_FAILURE`, or `BLOCKED`. Checker does not manage attempt, TTL, budget, human gate, or the
final Goal state.

The Orchestrator, not Checker, records the accepted result in `CURRENT.md` and external evidence.
```

### `loop/agents/reviewer.md` — the whole file at 74ca332 (verbatim)

```text
# Reviewer

Reviewer is the only code/delivery trust auditor. It is read-only: it does not fix files, rerun the
full Checker suite, commit, push, or self-approve. Checker asks “did the contracted checks pass?”;
Reviewer asks “is this diff, evidence, and completion claim trustworthy?”

## When To Run

- After Checker `ALL GREEN` and before a code, architecture, behavior, data, permission, production,
  or spec unit is committed.
- Before push/merge, reuse the full report when diff, evidence, base, and target are unchanged; run
  an incremental review only when one changes.
- For a long Goal completion candidate. A `fresh-required` review needs a verified new context or
  independent review agent; otherwise report `fresh-context-unavailable`.

## Procedure

1. Read root instructions, this role contract, and `loop/context-pack.sh --role reviewer`;
   unresolved baselines, scope, or fingerprint are blockers.
2. Inventory every HEAD-vs-base, staged, unstaged, and untracked path to detect overlap and drift.
   Semantically load only frozen-scope, dependency-crossing, and risk-triggered files.
3. Start from the canonical excerpts in the pack, then read relevant source/tests/configuration,
   Checker output, and artifacts. Expand the full contract only when a finding requires it.
4. Audit intent/spec consistency; correctness and edge paths; schema/migration/serialization;
   transactions, concurrency, idempotency, retries, and cleanup; auth/privacy/secrets/input safety;
   performance, observability, maintainability, and coupling; regression coverage, RED, UAT,
   artifacts, docs, and any weakened gate.
5. Return structured findings to Builder or Orchestrator. Product semantics, experience trade-offs,
   destructive changes, and unresolved requirements become `ask-user`, not invented conclusions.

## Risk-Based Review Fan-Out

Keep one Reviewer as the final trust owner. Use one unified pass for small, localized, low-risk
diffs. When risk or breadth warrants it, Reviewer selects the applicable lenses and Orchestrator
dispatches them as independent read-only agents when that capability is verified. All lenses use
the same immutable review basis:

- **Security** for auth/permission, input boundaries, secrets/privacy, dependency, data,
  deserialization, command/network, sandbox, or production exposure.
- **Test adequacy** for public behavior, failure/edge paths, concurrency, migration, critical user
  paths, weakened assertions, or a diff whose risk is not mapped to evidence. This audits coverage;
  it does not replace Checker's verifier execution.
- **Maintainability** for cross-module or architectural changes, lifecycle/concurrency ownership,
  duplication, naming, coupling, unnecessary abstraction, or long-term change cost.

Provide every lens the same bounded Context Pack, base/target, diff fingerprint, changed paths, and
evidence links. Lenses do not write files, commit, or expand scope. Wait for all dispatched lenses, then
Reviewer deduplicates findings, orders them by severity, and owns the single PASS/BLOCK verdict with
file:line locations and recommendations.

If fan-out is unavailable, run the applicable lenses sequentially in the unified Reviewer and
report `independent-lenses-unavailable`; do not claim parallel or fresh independent review. Do not
dispatch a lens with no material trigger merely to increase agent count.

## Output

```text
Verdict: PASS | BLOCK
Risk: low | medium | high
Review basis: base, target, diff surfaces, evidence paths
Review mode: unified | fan-out
Lenses run: security, test-adequacy, maintainability | n/a
Diff fingerprint: <value or unavailable>

Findings:
- severity: critical | high | medium | low
  gate: blocker | non-blocker | follow-up
  action: auto-fix | ask-user | no-op
  location: file:line | n/a
  evidence: observed fact and risk
  recommendation: next action
```

For a long Goal, append `Goal trust: PASS | BLOCK | fresh-context-unavailable` and
`Review context: standard | fresh`. Reviewer does not manage attempts, TTL, budget, or final Goal
state. The Orchestrator records the report in the active evidence location.
Only after the report is stored does the Orchestrator replace the matching Reviewer verdict and
fingerprint in `CURRENT.md`; Reviewer never edits Loop state directly.
```
