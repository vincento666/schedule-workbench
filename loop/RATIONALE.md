# Loop harness rationale

Why the Loop's rules read the way they do. No Loop reads this file: it carries the dated human rulings, the
initialization evidence, the three feedback loops and the pre-refactor text of `loop/README.md`, so the rules
file can stay short without losing anything.

## Where the dated rulings live

| Ruling | Date | Where it is now |
|---|---|---|
| The Active Lessons' prune rule (first applied 2026-11-05) | 2026-10-24 | `loop/FLOW.md` § Learning Gate; `loop/LESSONS.md` § Convergence discipline; verbatim below |
| Digest, then DELETE | 2026-11-05 | `loop/FLOW.md` § Learning Gate; `loop/LESSONS.md` § Convergence discipline; verbatim below |
| An incremental Reviewer review CLOSES the learning-write gate, replacing the former clause that could not terminate | 2026-11-05 | `loop/FLOW.md` § Learning Gate; verbatim below |
| 010's tree-empty clause is WAIVED; 012 carries none | 2026-10-21 | `loop/VERIFIERS.md` § Global gates; `loop/VERIFIERS-ARCHIVE.md` |
| The fingerprint-in-evidence rule is WAIVED for two 011.1 rows | 2026-10-23 | the open row in `loop/TODO.md`; `loop/TODO-ARCHIVE.md` |
| Direction 2's shape: T1 to T4 materialize as `specs/012-*` to `specs/015-*`, and the PRD file stays in `docs/prd/` | 2026-10-24 | `loop/CURRENT-HISTORY.md` (archived snapshot); `loop/TODO-ARCHIVE.md` |
| The 3210 clause's observed-state reading is ratified | 2026-11-16 | `loop/TODO-ARCHIVE.md` |
| The delete-all path is WAIVED, NOT MET | 2026-12-10 | `loop/CURRENT-HISTORY.md` (archived snapshots) |
| The loop-harness refactor's four rulings (DECIDED-1 to DECIDED-4) | 2026-12-12 | `specs/loop-harness-refactor/spec.md` |
| loop-align: mini-harness flow, stronger verification, smaller read surface | 2026-12-15 | `specs/loop-align/spec.md` |
| The human approved the loop-align scope extension to the three supporting docs | 2026-12-15 | `specs/loop-align/spec.md` § Human ruling on the scope extension |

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

## 2026-12-15 — the text before loop-align (verbatim)
The human instruction and the accepted contract are `specs/loop-align/spec.md`. Every file below is the complete file at `0ca8588`, before this round; no Loop reads this archive.

### `AGENTS.md` at 0ca8588 (verbatim)

# schedule-workbench Agent Guide

- Read [loop/README.md](loop/README.md), then `loop/context-pack.sh --role orchestrator`; expand linked files only for an evidenced dependency, ambiguity or risk.
- 中断、压缩、handoff 或换终端后，跑 README 的 Resume Gate：核对 worktree、branch/HEAD、Git 状态与 active-scope diff，先报恢复状态与下一步再写。
- 经验进 `loop/LESSONS.md` 收件箱；代码/bug/重构/架构任务收口时按 [Compound Gate](loop/README.md) 汇总候选；门禁通过后，把稳定、极短、多数任务需要且代码/文档查不到的规则用 `agents-md-slim` 压进本文件，删已消化条目，指针进 `loop/LESSONS-ARCHIVE.md`。
- Use test-first RED → GREEN for behavior changes; a pin's RED is an assertion failure from a recorded, reverted mutation — a compile error is not evidence.
- 钉的名言否定源（not from X）须自证 X 当时为真；别人建议的断言先实测再用——恒假等于没钉。
- 钉须证伪验收子句：可观察结果 ≠ 写入范围——「只写受影响的那一周」须断言别的周没被写。
- 钉须经得起日历移动：日期取自被测面或冻结时钟，绝不用 `today + n`；冻结扫描同钉浏览器时钟与 fixture 自算日期，覆盖短月与月末；SERVER 侧今天的认同断言须在面导航之前（否则漂移让 fixture OVERDUE，钉变定位超时）；两向都证。
- 记录里的数字断言它被测量的那棵树：标上那棵树，树动过就复验；命令原样抄，连同 pathspec。
- 门禁子句与指针不写易失标识符（PID 之类）：写「服务保持原状 + 实测状态被记录 + 不得启停」，强于「PID 相等」；指针按标题/符号引用、禁行号；改一条须 sweep 合同/指针/验证文件/台账的全部落点。
- 不写未确立的因果（写「原因未确立」+ 可测事实）；假前提改前提不改结论，并 grep 每处副本。
- 声称的断言要对着文件实测**存在与位置**：说「该钉断言 X 在 Y 之前」而代码没有或顺序相反，是 Major。
- 禁某种语法形态的扫描要用**同一读取的其它形态**去探（点读、方括号、解构、解构参数、动态键）；按**名字**放行 ≠ 按**作用域**放行。
- 门禁失败日志不许被重跑覆盖：文件名与内容相符，原始失败留档；只跑过滤测试的变异证明会漏钉——对全量 spec 重证。
- 返修改了钉文件，旧变异证明全失效，须对**最终**钉文件重跑（改台账锚点不算重跑；同名不同物点名 md5），先看合同 RED/TDD 是否规范性要求再选便宜路径。
- 不把本方的提议写成他人的裁定：人类背书到手前一律 PENDING，且与树内其它 pending 声明一致。
- 增量复核：子任务没交出裁决块不算通过——取回它的裁决块，别替它下结论。
- 审查者提的修法先实测再采纳：同一个 token 换角色就可能失效（前景压在强调色底上＝同色不可见）。
- 记录用指针，同一事实只写一处（逐轮裁决留在提交正文）；决定性证据不能只放易失目录——收口前归档或内联进台账。
- 门禁结论只对运行窗口成立：跳过也要读原因、计数上报，不得为凑绿灯关掉守卫；门禁途中不测指纹（e2e 临时改写跟踪文件），只在退出、树静后测。
- 门禁里的 `git diff --exit-code` 按**提交后**的树写：单元自己的未提交改动必让它退出 1——按意图成立记录，顺延到提交后复测。
- e2e 门禁在同一 worktree 内串行跑：并发会互相重建 `.next-e2e`，被撞那轮的成片 `ECONNREFUSED` 不是产品缺陷——先复跑单文件确认。
- Keep canonical records, pending proposals, and audit events separate.
- Never let an AI operation elevate its own write policy.
- Preserve user data with validated, atomic file writes.
- Do not push, merge or deploy unless the user explicitly asks.

## Record and review budget

- 单元记录上限三条：`CURRENT.md` 指针、台账一行裁决、有耐久经验时一条收件箱条目。
- Reviewer 每单元一次：窄口径、只看改动行、交裁决块；BLOCK 才在改动行上重开。
- 台账行只写裁决 + 指针，不重述数字（数字来自测量脚本）。
- 门禁只在收口步与提交前跑，不逐步跑。

### `loop/README.md` at 0ca8588 (verbatim)

# schedule-workbench Loop Engineering

This is the Loop Harness: the single entry point for this project's execution procedure — the universal cycle, without replacing root instructions, contracts, code, tests, CI or delivery evidence. This file is an index; the rules live where each line points; the dated rulings are in [RATIONALE.md](RATIONALE.md).

## Read Order

1. Root instructions (`AGENTS.md`) and this file.
2. `loop/context-pack.sh --role <role>` — an INDEX (paths, bytes, purposes) plus the pointers; it never inlines a file body. Read the files it names only when the step needs them.
3. The role contract only when performing that role: [Builder](agents/builder.md), [Checker](agents/checker.md), [Reviewer](agents/reviewer.md).
4. [FLOW.md](FLOW.md) when a gate actually runs (Contract, Goal, Checkpoint, Compound, Re-entry, Oversight, Readiness, Facts) — not at every step.
5. Expand linked canonical files only for a concrete dependency, ambiguity or risk. [Hook boundaries](hooks/README.md) when writing, committing, pushing or configuring a host.

## Runtime Authority

`CURRENT.md` is the sole machine-readable runtime authority: `CURRENT.md` -> contract section -> optional work item -> `VERIFIERS.md` section. There is no separate state file; the checkpoint lives in `CURRENT.md` and wins after an interruption.

## Resume Gate

After interruption, compaction, handoff or another terminal/session: confirm the worktree, branch/HEAD, base and active contract before new writes, inspect the dirty state and the active-scope diff, reconcile them with `CURRENT.md` and the contract, report the recovered state and the next bounded action first, and stay read-only while overlapping changes make scope unclear. Detail: [FLOW.md](FLOW.md) § Recovery Detail.

## Flow

`Open Loop -> Contract Gate -> Outer Goal/Loop (long only) -> Closed Loop -> Checker -> Reviewer -> Compound Gate -> incremental Reviewer if learning writes -> Goal Gate -> Commit/Deliver -> Record -> Next / Stop`

## The Gate

`python3 loop/check-loop.py --today <date>` is the gate; run it at every Compound Gate and before a closing commit — not at every step. An overflow is a failed gate; raising a budget is a human decision recorded in `loop/TODO.md`. Detail: [FLOW.md](FLOW.md).

## Directory Map

`README.md`, `FLOW.md`, `RATIONALE.md`, `CURRENT.md`, `VERIFIERS.md`, the lessons family, `TODO.md`, `agents/`, `hooks/`, `repowiki/`, four history files no Loop reads. Detail: [FLOW.md](FLOW.md).

### `loop/FLOW.md` at 0ca8588 (verbatim)

# Loop Flow — the rules of each step

Read this when a gate actually runs, not at every step. `loop/README.md` is the index; `AGENTS.md` holds
the house rules. The dated human rulings and every pre-slim text are in `loop/RATIONALE.md`.

## Open Loop

Classify the change with [spec-flow.md](spec-flow.md); discover facts, align intent and create the
smallest sufficient product, requirement, specification, architecture or change contract. Exploration is
never an execution claim. With no explicit goal, start Demand Discovery (read-only): produce an
evidence-backed Demand Discovery Brief, an explicit `no recommendation`, or bounded discovery questions.
A human selects or authorizes a candidate before requirement alignment and contract creation begin. Do
not stop at "provide a goal" and do not create a canonical PRD, spec, issue or code change.

## Contract Gate

Enter Closed Loop only when the accepted contract identifies: outcome, scope, non-goals, assumptions and
source of truth; one bounded execution unit with objective acceptance evidence; verifier
commands/capabilities and evidence location; a RED/TDD plan for code behavior changes;
branch/worktree, authority, human gates, stop rules and delivery boundary; for long Goals the success
predicate, independent verifier, max attempts, TTL/deadline, budget policy, exhaustion outcome and
fresh-context requirement; and traceability from requirement/problem to behavior contract, optional work
item, verifier and evidence — task files may decompose work but never replace behavior truth. Unresolved
items stay in Open Loop. `CURRENT.md` points to the contract and never replaces it, and the Orchestrator
invalidates prior Checker/Reviewer verdicts before any new product write.

## Outer Goal/Loop

Start one outer Goal for a long or multi-unit accepted contract with the host's long-running primitive;
it contains already-defined units and is not restarted per unit. A small single unit may enter Closed
Loop directly. It is not a scheduler and grants no authority beyond the contract.

## Closed Loop

For a code unit the Builder preflights, invokes the unique `tdd` method skill, obtains an observable RED,
implements minimum GREEN, refactors only as needed and collects evidence. The Checker proves whether
acceptance passes; the Reviewer audits whether the diff, evidence and claim are trustworthy. Both are
read-only, and the Builder cannot approve its own completion. Only one Orchestrator per worktree updates
`CURRENT.md`, `VERIFIERS.md` and the learning artifacts; the other roles return structured handoffs.

## Goal Gate

The Goal Gate is the Orchestrator's state decision, not a fourth agent: `candidate + Checker evidence +
Reviewer trust review + limits -> CONTINUE | SATISFIED | BLOCKED | EXHAUSTED | WAITING_HUMAN`. Routine
verifier failures return to bounded repair; a missing capability, an exhausted limit, a material direction
decision or absent authority follows the contracted outcome.

## Stage Checkpoint

For a long task, after each accepted phase/spec/milestone and before the next, the Orchestrator replaces
`CURRENT.md`'s runtime fields first, then reports the checkpoint: the objective/contract, independently
verified completion, governing decisions, remaining problems/risks/gates, evidence location and next
bounded action. Report the same checkpoint before a material handoff or likely context boundary when
progress occurred. Use replacement/compression, not append-only history: machine status, verdicts,
fingerprint, evidence path and next live only in `CURRENT.md`; if interrupted, `CURRENT.md` wins and the
checkpoint is regenerated. The checkpoint is recovery context, not completion evidence.

## Compound Gate

After every candidate code, bug-fix, refactor, architecture or material workflow unit has passed Checker
and Reviewer, and before the Goal Gate, commit/delivery or the next unit, the Orchestrator scans Builder,
Checker, Reviewer and all Subagent/lens outputs for blockers, failed approaches, findings, environment gaps
and decisions. The scan is mandatory; with no evidenced reusable signal, report `NO-PROMOTION` and write
nothing. Route recurring failures to a test/verifier/eval, substantial diagnosis or decisions through
`ce-compound-lite` to at most one solution document, module facts to RepoWiki, and concise recurring
guidance to `LESSONS.md` Active Lessons; promote to `AGENTS.md` only when a rule is stable, needed in most
tasks, not discoverable from code/spec/docs, and passes the local slim/refactor and authority rules.

**The lessons ledger is a gate.** Run `python3 loop/check-loop.py` at every Compound Gate and before a
unit's closing commit: it enforces the document size caps, the Active budget (12 blocks / 22000 B), the
inbox cap and its 90-day judgment clock, the rules ↔ executors table, the retirement registry and the
baseline lock. An overflow is a failed gate, never a silent truncation; raising a budget is a human
decision recorded in `loop/TODO.md`.

**Prune, do not raise the cap** (the human's ruling of 2026-10-24, verbatim in `RATIONALE.md`): what
leaves is a lesson whose evidence no longer holds, one now discoverable from the repo, or one that
narrates a single unit's history; what stays is a rule that prevents a recurring failure, until a document
is proven to carry it. The Orchestrator applies it at the Compound Gate on the human's order, and a prune
is a learning write that needs an incremental Reviewer before the commit. **Digest, then delete** (the
human's ruling of 2026-11-05): a candidate distilled into `AGENTS.md` or the Active Lessons is deleted from
the Candidate Inbox, and the one-line pointer recording where it went lives in
`loop/LESSONS-ARCHIVE.md`.

Only the Orchestrator writes learning artifacts; read-only reviewers and subagents submit candidates.
Active Lessons are read every Loop; the Candidate Inbox is read only at this gate. A learning write needs
ONE incremental Reviewer review before commit/delivery, and that review CLOSES the gate: a PASS ends the
chain and its findings are recorded, not re-audited; only a BLOCK reopens the review, and then over the
changed lines alone. An incremental review re-verifies what changed since the last verdict, and an
attempt lost to a transport error carries no verdict and is not a round. The Reviewer's code review of a
product change is untouched by this.

## Product Re-entry

When the accepted contract or milestone is complete and no next unit is already accepted, stop code
execution and produce a Product Re-entry Review: recommend candidates from the accepted roadmap/PRD,
delivery evidence, external feedback if connected, known risks and unresolved opportunities, or state `no
recommendation` when evidence is insufficient. The agent may recommend or draft, but must not create a
canonical PRD/spec, issue, PR, merge or product change without new authorization. A selected new feature
or major product change returns to Open Loop: align requirements, use `grill-me` when uncertainty remains,
draft a PRD through `to-prd` or an equivalent local draft, obtain human acceptance, create the
project-selected spec, then pass the Contract Gate. Known bug fixes and bounded optimizations may use a
lightweight contract.

## Human Oversight

Default to **human-on-the-loop**: inside the frozen contract, continue diagnosis, add missing RED or
evidence, repair technical findings, rerun checks and keep state visible. Enter **human-in-the-loop** only
when value/behavior cannot be derived from accepted facts; scope or priority must change; architecture,
public contract, data, permissions, security, cost or an external dependency needs a material decision; an
irreversible/production action needs authority; a high-impact incident appears; or bounded evidence-driven
attempts cannot progress.

## Readiness And Automation

The adapter begins at **L0 Draft**. L1 is report-only; L2 allows bounded assisted writes with
verification; L3 allows only explicitly contracted Time/Proactive execution with proven signals,
cursor/deduplication, least privilege, budget, circuit breaker, run history, rollback and human
escalation. See [automation-spec.md](automation-spec.md). File presence is not readiness evidence: run
`python3 loop/check-loop.py` after material harness changes; `--require-resolvable` makes an unresolvable
ACTIVE verifier command a violation (default: report-only). The template's `audit_loop.py` lives outside
this repository, in the universal-work-loop skill's `scripts/`.

## Facts And Learning

- Product intent: the accepted requirement/PRD when needed; behavior promise: the accepted spec/change
  contract; a task ledger is execution decomposition, never the behavior contract.
- Runtime fact: code, tests, schema, migration and configuration. Runtime authority: `CURRENT.md`;
  recovery hint: `CURRENT.md`'s checkpoint fields; commands: `VERIFIERS.md`.
- Delivery proof: the artifact location the active contract selects; module map: RepoWiki, linking back
  to these facts. Ordinary progress stays in state, contract or evidence — never in `LESSONS.md` or
  `AGENTS.md`.

## Recovery Detail

After interruption, context compaction, handoff or a different terminal/session, confirm the exact
repository/worktree, branch/HEAD, base and active contract before new writes; inspect staged, unstaged and
untracked state plus the active-scope diff; reconcile it with `CURRENT.md`, the contract and the latest
evidence. Report the recovered state, any drift or ownership ambiguity and the next bounded action first,
and stay read-only when overlapping changes make scope, ownership or accepted behavior materially unclear.
This reruns Branch Preflight for recovery; it does not replace write, commit or push gates.

## Directory Detail

```text
loop/
  README.md, FLOW.md, RATIONALE.md    # This index; the flow rules; the dated rulings and pre-slim texts
  spec-flow.md, context-pack.sh, check-loop.py  # Change classification and contract path; the index pack; the records' static self-check
  CURRENT.md, VERIFIERS.md  # Machine runtime authority and checkpoint; global gates, the unit's rows, product re-entry
  LESSONS.md, LESSONS-RETIRED.md, LESSONS-RULES.lock, TODO.md, automation-spec.md  # The lessons ledger, its retirement registry, its baseline lock; deferred harness capabilities; Time/Proactive activation contract
  agents/, hooks/, repowiki/  # Role contracts; the two Hook surfaces and self-test; the human/agent module map
  CURRENT-HISTORY.md, VERIFIERS-ARCHIVE.md, LESSONS-ARCHIVE.md, TODO-ARCHIVE.md  # Verbatim history; no Loop reads them
```

Do not add `PROMPTS.md` until project-specific prompts cannot be represented by contracts, roles, hooks or
external skills.

### `loop/agents/builder.md` at 0ca8588 (verbatim)

# Builder

Builder is the only role allowed to modify product artifacts inside the accepted contract. It may not certify its own completion.

## Procedure

1. Read root instructions, this contract, `loop/context-pack.sh --role builder`, and the prior Checker/Reviewer findings for this unit. Expand source contracts only for an evidenced dependency, ambiguity or risk.
2. Confirm branch/worktree, dirty state, frozen scope, one bounded unit, acceptance, evidence path, attempts, authority and stop rules.
3. For code behavior changes: run `hooks/skill-preflight.sh --required tdd`, invoke the unique `tdd` method skill, and produce an observable RED before production edits.
4. Implement the minimum GREEN, refactor only where needed, run fast local checks and preserve exact evidence.
5. Hand off the diff, task/evidence updates and receipts to Checker and Orchestrator.

## Boundaries

- Do not expand scope, weaken tests/gates, invent acceptance, or substitute an unavailable required capability.
- Product writes use a Hook-guarded edit tool; Bash is for inspection, tests and builds.
- Do not overwrite unrelated dirty changes; do not commit, push, merge, deploy or act irreversibly without the gate and authority.
- Do not write `CURRENT.md`, `VERIFIERS.md` or `LESSONS.md` — the Orchestrator is their single writer.
- Routine technical failure returns to bounded diagnosis and repair; material direction, risk, authority or scope changes trigger human-in-the-loop.

## Handoff

Report the contract/unit, diff fingerprint, TDD method and RED evidence, changed paths, commands/results, evidence locations, residual risks, attempt and the next Checker action.

### `loop/agents/checker.md` at 0ca8588 (verbatim)

# Checker

Checker is the independent objective verifier. It is read-only and proves whether the accepted behavior and gates pass; it does not review whether the whole claim is trustworthy.

## Procedure

1. Read root instructions, this contract, `loop/context-pack.sh --role checker`, the Builder handoff and the evidence. Expand canonical files only for a contradiction, dependency or missing gate.
2. Confirm the handoff fingerprint matches the pack. For code units, confirm `TDD method: tdd` and observable RED evidence for the behavior under change — missing or post-hoc RED is a failure.
3. Run the exact active commands plus risk-relevant contract checks. Do not silently retry away flakes, weaken assertions, or replace live/independent evidence with mocks.
4. Map each acceptance item and Goal success-predicate item to evidence.
5. Return a result to Builder/Orchestrator without modifying files, committing, pushing or approving the Goal.

## Output

- `ALL GREEN`: every required check passed, with command, key result and evidence path.
- `FAILED`: a repairable behavior or gate failed, with locatable evidence.
- `BLOCKED`: a required environment, capability, authority or fact is unavailable.

For a long Goal, also classify the candidate as `SATISFIED_CANDIDATE`, `REPAIRABLE_FAILURE` or `BLOCKED`. Checker does not manage attempt, TTL, budget, human gate or the final Goal state; the Orchestrator records the accepted result.

### `loop/agents/reviewer.md` at 0ca8588 (verbatim)

# Reviewer

Reviewer is the only code/delivery trust auditor. It is read-only: it does not fix files, rerun the full Checker suite, commit, push or self-approve. Checker asks "did the contracted checks pass?"; Reviewer asks "is this diff, evidence and completion claim trustworthy?".

## When To Run

- After Checker `ALL GREEN` and before a unit is committed; before push/merge, reuse the full report when diff, evidence, base and target are unchanged.
- For a long Goal completion candidate: a `fresh-required` review needs a verified new context or an independent review agent, otherwise report `fresh-context-unavailable`.

## Procedure

1. Read root instructions, this contract and `loop/context-pack.sh --role reviewer`; unresolved baselines, scope or fingerprint are blockers.
2. Inventory every HEAD-vs-base, staged, unstaged and untracked path for overlap and drift; load semantically only frozen-scope, dependency-crossing and risk-triggered files.
3. Audit intent/spec consistency; correctness and edge paths; schema/migration/serialization; transactions, concurrency, idempotency, retries and cleanup; auth/privacy/secrets/input safety; performance, observability, maintainability and coupling; regression coverage, RED, UAT, artifacts, docs and any weakened gate.
4. Return findings to Builder or Orchestrator. Product semantics, experience trade-offs, destructive changes and unresolved requirements become `ask-user`, not invented conclusions.

## Lenses

Keep one Reviewer as the final trust owner; use one unified pass for small, localized, low-risk diffs. When risk warrants it, the Reviewer selects the applicable lenses (Security; Test adequacy; Maintainability) and the Orchestrator dispatches them as independent read-only agents when that capability is verified. Lenses share the same bounded pack, base/target, fingerprint, changed paths and evidence links; they write nothing. If fan-out is unavailable, run the lenses sequentially in the unified Reviewer and report `independent-lenses-unavailable`. Never dispatch a lens with no material trigger.

## Output

```text
Verdict: PASS | BLOCK
Risk: low | medium | high
Review basis: base, target, diff surfaces, evidence paths
Review mode: unified | fan-out
Lenses run: security, test-adequacy, maintainability | n/a
Diff fingerprint: <value or unavailable>
Findings: severity, gate (blocker/non-blocker/follow-up), action (auto-fix/ask-user/no-op), location file:line, evidence, recommendation
```

For a long Goal also report `Goal trust: PASS | BLOCK | fresh-context-unavailable` and `Review context: standard | fresh`. Reviewer owns the single verdict and never edits Loop state; the Orchestrator records it.

### `loop/LESSONS.md` at 0ca8588 (verbatim)

# Loop Lessons

Store concise, non-obvious lessons that can improve later runs. Do not duplicate progress, specs,
logs, or broad repository documentation.

The compound gate's ledger. A lesson is a rule that changed how later work was done, kept with the
evidence that makes it falsifiable. Structure, budgets and lifetime are enforced by
`python3 loop/check-loop.py`, which runs at every Compound Gate and before a unit's closing commit.
This file is not a progress log, and nothing here duplicates a contract, a ledger or the truth layer.

## Active Lessons

Read on every Loop entry. Budget: 12 blocks and 22000 B, enforced by `loop/check-loop.py`; an
overflow fails the gate, and raising a budget is a human decision recorded in `loop/TODO.md`.

### Active index

| ID | Topic | Class | Last seen | Executor |
|---|---|---|---|---|
| A-01 | Gate isolation; clean-tree gate | judgment | 2026-10-22 | none |
| A-02 | Preconditions; VALUE vs SOURCE | judgment | 2026-10-24 | none |
| A-03 | Trigger by activation, not event | judgment | 2026-10-25 | none |
| A-04 | PUT routes carry fields forward | judgment | 2026-12-12 | none |
| A-05 | e2e clock, ports and PIDs | judgment | 2026-12-12 | none |
| A-06 | Occlusion and hit-test limits | judgment | 2026-11-18 | none |
| A-07 | Pins survive calendar and clock | judgment | 2026-10-24 | none |
| A-08 | Mutation proofs and coverage | judgment | 2026-10-24 | none |
| A-09 | A record's claim names its tree | judgment | 2026-10-24 | none |
| A-10 | Truth-layer corrections route | judgment | 2026-10-24 | none |
| A-11 | Pre-existing claims; pin margins | judgment | 2026-10-24 | none |
| A-12 | "Nothing changed" pins see change | judgment | 2026-11-14 | none |

```text
Gates must be isolated from any live manual dev server on all three axes: port, data root, and
build distDir. Sharing web/.next with next build corrupts the dev cache and serves stale chunks
("fixes not visible" incident); sharing the data root lets specs write user workspaces (3 tz-flip
incidents). Prove zero writes via a before/after manifest. Enforced by web/playwright.config.ts +
next.config.ts; keep the invariant when changing the harness.

Those three axes do NOT bound where a spec may write: `web/e2e/screenshots.spec.ts` captures into the
tracked, locked 002 baseline outside the sandbox, so a full gate run dirties the tree and silently
replaces a locked slice's UAT evidence. After any full gate run, `git status` is part of the gate, not a
courtesy: restore unintended writes with `git checkout --` before reading evidence. A gate that leaves
tracked files modified has failed even when every test passes, and a reviewer's or checker's own probe
files inside the repo are part of that manifest — delete them before recording a verdict, then re-run the
gate clean.

The write-isolation check's OPERATIVE form is "the gate run left no TRACKED file modified", read as
before/after snapshot EQUALITY; the absolute `test -z "$(git status --porcelain)"` also forbids
untracked files, so it fails on out-of-scope leftovers it did not create. When the absolute form is
unsatisfiable, say so plainly and check the operative form — do not report the gate as passed, and
do not call it failed for a directory another session left behind. Evidence: 010.1 Checker F4 and
Reviewer finding E (the untracked docs/ directory of a rolled-back parallel session); the absolute
form becomes load-bearing at the slice gate, where acceptance requires an empty
`git status --porcelain`.
```

```text
Before writing a criterion, check the DOMAIN PRECONDITION it silently assumes — the phrase may be
unsatisfiable for ANY implementation (VH.1's 改期明天 criterion could not hold for any span: the shift was
at least 3 days). The remedy is not a rewrite but a human RULING that CLARIFIES the phrase, recorded as a
post-acceptance ruling that narrows nothing and leaves the acceptance md5 untouched. Derive the
impossibility yourself first, so the ruling rests on a proof.

Playwright getByRole name matching is substring-based by default — renaming a label so it
becomes a superstring of another ("时间" ⊂ "实际时间") turns existing locators into strict-mode
violations. Use exact: true when labels share substrings. Evidence: 006.UAT R3 zh-CN sweep fix,
web/e2e/table-view.spec.ts.

And pinning a string's VALUE by its zh-CN literal does not satisfy a clause that names its SOURCE: a
component that hardcodes the very same literal passes the equality pin, and the repo has no lint that
scans components for hardcoded user-facing literals. Either import the module and compare, and say
plainly in the comment that this catches DRIFT but not duplication, or add the lint — never let a comment
claim provenance the assertion cannot deliver. Evidence: 011.1 Checker round 2 unpinned-claim 3, and its
Reviewer F-3.
```

```text
Define a control's TRIGGER BY ACTIVATION, not by a raw pointer event: `pointerdown` fires for every
button and for a press that is dragged away, so a control bound to it answers gestures that are not
activations at all — a right-click dispatches no `click`, and a press dragged away dispatches its click
to the COMMON ANCESTOR, never to the button. Bind the control to the browser's own `click` and let the
browser pick the target, and non-activation gestures fall out for free. Then prove the workaround is
LOAD-BEARING by making the original path invisible: count the events the OLD path would have received —
with dnd-kit's post-drag swallow armed (a document capture-phase `stopPropagation` for 50 ms after a
drag), a button-level click counter recorded ZERO clicks at the button while the tier still switched.
Evidence: VH.2.3's Checker F-1/F-2 (a right-click and a press-and-drag-away both switched the tier), the
repair round's two pins and its M1/M2 mutations, the Reviewer's decisive probe.
```

```text
API routes that rebuild an entity field-by-field on PUT silently drop any field the route does
not know — actualMinutes was stripped on every edit for a whole slice. Carry unedited fields
forward explicitly, and pin it: edit an unrelated field, then assert the untouched field
survives in canonical state. Evidence: 006.3 deviation + 006.review-repair R1,
web/app/api/items/[id]/route.ts.
```

```text
Module-level `new Date()` in e2e specs is a cross-midnight flake source — derive "today"
inside each test (todayLocal()) and apply skipIfNearLocalMidnight to window-sensitive specs.
page.clock runFor still costs real wall-clock time; size timeouts from measured runtimes with
generous multipliers. Evidence: 006.4a B4/B5 (module-level TODAY bug in capacity.spec.ts;
guards in web/e2e/fixtures.ts).

Kill processes only by port-verified PID (`lsof -nP -i :PORT`), never by name or guess — a
Builder once killed the live 3210 UAT server mistaking it for a stale 3211 harness orphan.
Evidence: 006.4b process incident; discipline codified in loop/VERIFIERS.md.

A CANCELLED or aborted Playwright run leaves its e2e server LISTENING on 3211, so the "3211 free before
and after" check must also be made after an ABORTED run — and the orphan is killed by its port-verified
PID, never by name.
```

```text
Overlapping lane layouts (staggered/clamped widths) can fully hide a block behind a sibling —
Playwright toBeVisible cannot see occlusion. Pin perceptual visibility with
document.elementFromPoint hit-testing at the block's center, and prefer disjoint lanes unless
the product explicitly wants overlay stacking. Evidence: 006.UAT R1→R2 (clamp collapsed lanes
to a 2px sliver), web/e2e/week-agenda.spec.ts disappearance pin.

And the hit-test criterion has its OWN blind spot: Chromium's `elementFromPoint` AND `elementsFromPoint`
do NOT return a `pointer-events: none` element, so such an occluder is invisible to it — pin the OCCLUDER
itself too, and prove the pin by mutating the occluder to `pointer-events: none` (011.3's MU15).
```

```text
A pin must still hold when the calendar moves; the DAY-level form of that rule is distilled
into the root `AGENTS.md`.

The same discipline applies to SUB-SECOND time: a pin that claims a timestamp MOVED races the wall
clock, because the workspace write stamps `updatedAt` with MILLISECOND resolution, so two writes in
the same millisecond produce the identical string (measured 20–31 collisions in 40 warm iterations,
while the cold path measured an 11–26ms inter-write gap and so never collided). Freeze the clock —
fake only `Date` (`vi.useFakeTimers({ toFake: ["Date"] })`), so the timers and the file writes stay
real — and assert the EXACT instant instead of `not.toBe`. Measure the collision rate before
believing a pin is safe: twenty passing cold runs prove nothing about the warm path. Evidence:
010.1 (the flake was surfaced by the first Reviewer dispatch and fixed in e66dfee,
tests/core/workspace-week-start.test.ts).

Before believing a pin is proven, check what it would do under the OTHER layout it claims to cover.
An assertion located only by a date — a bar's left edge "on Wednesday" — passes under both week
starts, because both weeks contain that date; assert the discriminating dimension (column count,
index) instead. And a mutation whose red is a compile error is not evidence: read the failure and
confirm it is an assertion failure. Evidence: 008.2 Checker F1 (the 3-cell coverage assertion
passed under a monday week; fixed by asserting the column count — Expected 3 / Received 2), 008.4
Mutation B's first attempt failed on "Failed to type check", not on the assertion.

When a gate turns red inside a unit, establish INDEPENDENCE by reverting to the BASE of the unit, not
only to the state before your last change — "it predates my last change" is not "it predates my unit".
And a promise the geometry makes UNSATISFIABLE on some days is then a RULING for the human, not a bug
for the builder. Evidence: VH.2's Reviewer F6, which ran the failing test against three product-file
states and got identical numbers on the two older ones.
```

```text
When a record claims a pin covers a drift, mutate EACH copy separately and record which pins go
red — a consistency pin that compares a duplicated copy against a shared helper covers the copy and
the shared difference math, not the shared helper's own internals. Asserting the coverage instead
of measuring it overstates the claim. Evidence: 009.1 Checker F1 (the monday result moving one day EARLIER turns 6 pins red with the
consistency pin GREEN; one day LATER turns 7), 009 slice Reviewer F1 (a drift in the shared
`shiftIsoDay` turns only the pre-existing `shiftedSpanEnd` pins red; the consistency pin stays
green).

A mutation proof must run against the code it mutated, and the way to guarantee that differs by side.
CORE side: REBUILD the core package first — the root Vitest suite imports the BUILT
`packages/core/dist`, and `pnpm exec vitest run <file>` skips the root `pretest` hook
(`pretest = pnpm --filter @schedule-workbench/core run build`). Without the rebuild the mutation never
reaches the test and the pin stays GREEN — a silent false green, not a failed proof. Confirm the
mutation is present in dist before trusting a "the pin is still green" result, and rebuild again
before reading the restored tree. WEB side: confirm the e2e port (3211) is FREE first —
`web/playwright.config.ts` sets `reuseExistingServer: !process.env.CI`, so when something is already
listening on 3211 Playwright SKIPS the `node scripts/distdir-guard.mjs serve` command, and that command
is what BUILDS `.next-e2e`; the harness then serves the PREVIOUS build and a web-source mutation
silently does not take effect. The same trap makes the whole e2e gate meaningless against a stale
server, not only a mutation proof. Evidence: 010.1 M3 attempt 1 (a core-side mutation left the pin
green for exactly this reason), reproduced independently by the 010.1 Checker; 010.2 M4 (the 010.2
Checker confirmed 3211 was free BEFORE the run, and the web-side mutation then turned the pin red as
it should — a stale server would have left it green).

Record WHICH STEP goes red, not merely THAT something did: 011.2's undo pin and its persistence pin
sit on the same gesture, and only two separate mutations (the undo stack no longer pushing; the
server write skipped) show that each bears load alone — they redden DIFFERENT lines. A web-side
mutation can also be run WITHOUT touching the repo: rsync the tree to /tmp (excluding .git, .next*,
.local-data, test-results), patch the port in BOTH `web/scripts/distdir-guard.mjs` and
`web/playwright.config.ts` to a spare port (the guard also restores next-env.d.ts / tsconfig.json
inside the COPY, so the real tree stays clean), run an UNMUTATED baseline first — a red is only
attributable if the baseline was green — then each mutation, restoring byte-identically (md5).
Evidence: 011.2 Checker M4/M5 (round 1, re-derived independently by the Reviewer's trust audit), and
the Reviewer's own out-of-tree mutation runs.

That out-of-tree route is MANDATORY when the write surface is FROZEN: while `loop/CURRENT.md` carries a
`review_fingerprint`, the house's write guard (`loop/hooks/pretool.sh`) refuses every product-source
write, so an in-tree mutation cannot even be attempted. Copy the tree out, patch the port in the copy,
and prove the mutations there — against the tree the Orchestrator fingerprinted.
```

```text
A claim written into a record is a claim about the tree it was measured on, and it must carry the
conditions that reproduce it. A COUNT is bound to its tree: restate it with its composition, or label it
with the tree. A QUOTED COMMAND must be transcribed exactly, WITH its pathspec, and say what it matches
— the BRE form `grep -rn '"monday" \| "sunday"'` and the literal-pipe form `grep -rn '"monday" | "sunday"'`
match different source lines, and the same command over a different pathspec matches a different number
of files, so a hit count is meaningless without BOTH its pathspec and the tree it was measured on (the
numbers this lesson once quoted no longer reproduce — the rule's own point). A DIFF quoted as proof must
use the RANGE form (`git diff <a>..<b> -- <path>`): the working-tree form prints EMPTY once the change is
committed, so the proof stops reproducing the moment the work lands. A DIGEST quoted as evidence must
carry the command that reproduces it, and a verdict that a digest is not reproducible must be re-derived
before it is accepted — the fault is usually the EXTRACTOR, not the artifact (the extraction must run
THROUGH the trailing heading). The SOURCE of a claim can be wrong too: a dispatch brief describing
existing pins is itself a claim about the tree, so a Builder that copies it into the evidence inherits
the error — read the pins off the tree, record the truth, and say so when the brief was wrong.

Correcting a claim does not correct its other copies: the archived change, a module docstring and a test
comment each keep the sentence that was already narrowed. Grep every copy when correcting one, and count
the POINTERS to the claim as copies too — a `file:line` citation goes stale the moment the cited file is
amended, and a stale pointer reads as a false statement about that file. A correction must be labelled
with the tree it belongs to and RE-VERIFIED after the tree moves — re-verify by the test's TITLE and the
cited code's CONTENT, never by the number. Evidence: 009.1 Reviewer F2, 009/010 slice Reviewer F1, 011.2
Checker round-3 F2 and its second repair round, 010.1's four-step ledger correction.

A REFUTATION IS A RESULT, and the CONDITION inside a promise decides what counts as a counterexample: the
truth layer's scenario is conditioned on "WHEN the server refuses", so a TRANSPORT FAILURE is a
DIFFERENT path, not a counterexample. The honest verdict is "the promise holds under the attempts made,
and the uncovered path is disclosed" — never "verified forever", and never "the promise is broken".
Evidence: VH.2b's Builder, Checker and Reviewer.

The fingerprint's `current-basis` hash covers EVERY line of `loop/CURRENT.md` except the stripped ones,
and "stripped" means the whole LINE — a PROSE COMMENT beside a stripped field is still inside the hash.
So the rule is not "keep comments out of the pointer" but "COMPUTE THE VALUE LAST, over the final
content, and RE-VERIFY it after the field is written": a value computed before the last edit is stale.
Evidence: the Orchestrator's near-miss during VH.2's learning write, and the incremental Reviewer's
independent re-derivation at two bases.

And a command that reports the CURRENT state cannot prove a PAST event: `sysctl kern.boottime` shows
the boot in effect now, so it stops reproducing the cited date after the next reboot — cite
`last reboot` for a historical reboot and name `sysctl kern.boottime` only for the current boot.
Evidence: the incremental Reviewer that found the cited command no longer reproduced the cited date
after a second reboot.
```

```text
A truth-layer correction must travel the change route, and one edge of that route bites every time:
revert the truth file to its PRE-change state FIRST — otherwise `openspec archive` aborts with
`RENAMED failed for header "…" - source not found` and changes nothing. Each archived artifact is
one-shot: the CLI cannot re-apply a delta to the file it already produced. It is, however, RE-RUNNABLE
from the committed tree (`git mv` the archived change back, revert the truth file, correct the DELTA,
validate, re-archive), and 011.2 ran it twice more on the same artifact. Consequences: a re-archive
CHANGES the archived delta's bytes, so every earlier byte-diff proof over that file must be labelled with
the tree it belongs to; and the unit keeps exactly ONE archived proposal — a later change is a CORRECTION
of the first, never a second file.

The SECOND edge is VERSION-DEPENDENT and must be re-measured, not assumed: on openspec 1.1.1 the
`## Purpose` preamble SURVIVED the archive on its own, where an earlier version needed a human to
re-apply it by hand. Re-measure the route's edges on the CLI version in use; do not carry an old
version's trap forward as fact. Evidence: 011.1 repair round F-5/F-6, 011.1 Checker N-2, 011.2's two
repair rounds, VH.1 Builder and Checker.
```

```text
A "pre-existing" or "legacy" label in a finding is a CLAIM about the tree, and it must be MEASURED
before the finding is deferred: 011.2's Checker called the 2 CSS px grab strip on the narrowest bar
"fiddly, not a gate failure", the Orchestrator recorded it as DISCLOSED LEGACY without measuring where
it came from, and the Reviewer's audit measured both trees and found it 011.2-INTRODUCED for the
same-day `time_block` (011.1: no handles at all, a 16px move target; 011.2: both edge handles, a 2px
strip). A deferred finding whose provenance was never measured can hide a regression the unit
introduced — and a user-visible consequence of an ACCEPTED criterion has to go to the human for an
explicit waiver, not into the backlog as "legacy". And adding a resize handle REMOVES that strip
from the bar's MOVE target — measure the grab affordance whenever handles are added to a bar.
Evidence: 011.2 Checker round 1 (the label), the
Orchestrator's deferral, the Reviewer's finding 1 (the measurement that overturned it), and the human's
waiver `ask_46540e78a0d137e7074c076e`.

A pin that derives its target position from LIVE geometry (e.g. `trackBox.width / 10080`) is
scale-invariant BY CONSTRUCTION and is the right way to pin a tier SNAP (a time-domain property); a pin
that hard-codes a pixel constant is not. When a unit changes a scale constant, say which pins move with
it: 011.2's five e2e pins stayed GREEN when the grid step went 8px -> 16px, and the four that went red
were 011.1's and 007.2's. Evidence: 011.2 Checker M6 (round 1), independently re-derived by the
Reviewer's trust audit.

Measure a geometric pin's margin to the boundary that can actually FLIP the result, not to the nearest
gridline — for a rounding snap that boundary is the MIDPOINT between gridlines. VH.1's Reviewer measured
1.333 px (not the 2.67 px an earlier disposition assumed) for a drop 5 minutes off the 30-minute grid:
those minutes sat below the 03:45 midpoint that would have snapped to 04:00. State the margin and its
precondition: at the 30-minute tier one minute is `TIMELINE_GRID_STEP_PX / 30` px, so a 10-minute margin
is `STEP/3` px and the pin needs `STEP >= 3`. State the precondition's ITEMS and its STRICTNESS
CONVENTION — "the distance to the decisive midpoint is at least 1 px" and "the margin exceeds 1 px" are
different claims, and comparing their numbers across rounds is a category error. Chromium truncates
`clientX` to an integer, so the RESOLVED minute is not the drop's minute.
```

```text
A pin that claims "nothing changed" must be able to SEE a change, and there are two ways it silently
cannot. (1) The compared field set must cover every field a write touches — the item model carries
`version` and `updatedAt`, which EVERY write bumps, so a write touching only `estimatedMinutes` left the
compared set identical and the pin reported GREEN on a demonstrably written item. (2) A bounded probe
window does not make a negative proposition true — three reads 150 ms apart missed a write that settled
400 ms later. The working shape is TWO INDEPENDENT SIGNALS inside the window: an exhaustive
field-set comparison plus a coverage guard that turns the pin red if the model grows a field the
comparison does not carry, AND a mutating-request log armed before the interaction — the request log is
what catches a REFUSED write, which leaves no state trace at all. The same shape generalizes "nothing
unexpected anywhere": enumerate EVERY instance of the container in one pass, never the first, and make
the enumeration non-vacuous by asserting the instance count. Evidence: VH.1's incremental Reviewer,
which reproduced both false greens, and the repair round's sixth proof.

A pin whose expectation is DERIVED FROM THE SURFACE can still be a tautology: deriving "the scroll the
axis asked for" from the DOM proves only that the axis asked for what the pin expected. When a pin replaces
an exact geometric promise, keep asserting that OLD promise on the days where it still holds — here, the
reachable days of the visible week — so the rewrite cannot silently weaken what a closed slice pinned.
Evidence: 011.5 (2026-11-14), the rewritten 011.1 timeline pin.
```


## Candidate Inbox


Candidates are digested into the root `AGENTS.md` and the `## Active Lessons` section above at every
Compound Gate. A digested entry is DELETED from this inbox, not parked here: the one-line pointer that
records where it went lives in `loop/LESSONS-ARCHIVE.md`, which no Loop reads. An entry stays here only
while it is genuinely undigested.

The cap is 15 and `loop/check-loop.py` enforces it. Each entry starts with a `### L-NNN <title>` heading
followed by these single-line fields:

```text
- Seen: <how many times, with the dates>
- Status: inbox
- Class: executable | judgment | one-off
- Date: <YYYY-MM-DD, when the entry was written>
- LastSeen: <YYYY-MM-DD, the most recent recurrence or confirmation>
- Context: <what it came from, at most 200 characters>
- Observation: <the rule, at most 800 characters>
- Evidence: <the measured facts, with the tree they were measured on>
- Source roles: <which roles contributed>
- Executor: <a path that exists>          (executable only)
- Why not executable: <why>               (judgment only)
- Reconfirmed: <a path that exists>       (only when LastSeen is later than Date)
- Next use: <when it applies, at most 200 characters>
- Promotion candidate: AGENTS.md | Active Lessons | solution document | verifier/eval | RepoWiki | none
```

### L-002 dnd-kit's onDragMove receives a one-render-stale `over`

- Seen: 2 (2026-08-27, 2026-10-25)
- Status: inbox
- Class: judgment
- Date: 2026-10-25
- LastSeen: 2026-10-25
- Context: VH.2.3, the tier control's first click after a dnd-kit drag ends; the trap was first seen in 004.UAT R4
- Observation: dnd-kit 6.3.1: onDragMove receives a one-render-stale `over` (over-state syncs in a later effect). Any drag preview must resolve its target by pointer hit-testing, sharing one resolution function between preview and drop. Evidence: 004.UAT R4 item 3, web/app/prototype/workspace.tsx resolveWeekGridTarget.
- Evidence: 004.UAT R4 item 3; `web/app/prototype/workspace.tsx` resolveWeekGridTarget
- Source roles: not recorded — the Active block it moved from carried none
- Why not executable: the staleness is dnd-kit's internal render timing; no static check can observe it
- Next use: any drag preview that resolves its target from `over`
- Promotion candidate: Active Lessons


### L-003 boundingBox() on a possibly-absent element auto-waits to the test timeout

- Seen: 1 (2026-10-23)
- Status: inbox
- Class: judgment
- Date: 2026-10-23
- LastSeen: 2026-10-23
- Context: 011.2's Reviewer probe: a missing handle's box waited out the timeout instead of returning null
- Observation: `page.locator(...).boundingBox()` on a possibly-absent element AUTO-WAITS to the test timeout — `.catch(() => null)` does not short-circuit the wait. Count the instances first, then measure. Evidence: 011.2 Reviewer's probe (a missing handle's box waited out the timeout instead of returning null).
- Evidence: 011.2 Reviewer's probe
- Source roles: not recorded — the Active block it moved from carried none
- Why not executable: the auto-wait is Playwright's runtime behaviour; a static check cannot see it
- Next use: any probe that measures a possibly-absent element
- Promotion candidate: none


## Convergence discipline

- The scan is mandatory at every Compound Gate, over the Builder, Checker, Reviewer and subagent
  outputs. `NO-PROMOTION` is a valid result and writes nothing.
- **Admission to Active is narrow.** A lesson enters only if most units need it, the repository does
  not already carry its fixed form in code, a test, a config or an always-read document, and its
  evidence can still be located. An Active lesson is a judgment rule; a rule with a machine executor
  is registered in the rules ↔ executors table instead.
- **Class triage decides where a lesson may live.** `executable` must carry an `Executor:` path that
  exists, and the executor must land in the same or the next unit. `judgment` must say
  `Why not executable:` and expires after 90 days without a recurrence or a `Reconfirmed:` path.
  `one-off` never stays in the inbox: it goes straight to the archive.
- **Budgets are gates, not targets.** Active ≤ 12 blocks and ≤ 22000 B, inbox ≤ 15, rules table
  ≤ 20 rows, inbox field budgets as listed above. An overflow fails `loop/check-loop.py`; it is never
  absorbed by raising a cap silently.
- **Promotion to the root `AGENTS.md`** is one sentence, only after the rule has been seen on three
  distinct dates, one at a time, under one-in-one-out; run `agents-md-slim` after each promotion and
  `agents-md-refactor` when the file passes 150 lines.
- **Retirement needs a proof.** A lesson or a rule leaves only with a row in `loop/LESSONS-RETIRED.md`
  (reason, evidence path, date) and its original text in `loop/LESSONS-ARCHIVE.md`;
  `loop/LESSONS-RULES.lock` makes a silent deletion of a rule fail the gate, and the checker requires
  the archived original, the DECIDED-1 criterion in the Reason and an ISO Last seen.
- **Digest means merge, then move.** The original text moves verbatim into the archive, which no Loop
  reads and which is not a gate. The human's ruling of 2026-11-05 adds the deletion half: a candidate
  digested into `AGENTS.md` or the Active Lessons is DELETED from this inbox, not parked here, and the
  one-line pointer recording where it went lives in `loop/LESSONS-ARCHIVE.md`.
- **The rules ↔ executors table is where enforcement is registered.** An `enforced` row names a path
  that exists; a row added after 2026-12-12 must cite a red proof — a run that failed on the real
  pre-fix state or on a broken fixture. A rule with no executor is `prose-only`, and a recurring
  `prose-only` rule must be upgraded to an executor in the same unit rather than restated.

### Rules ↔ executors

| Rule | Executor | Evidence | Status |
|---|---|---|---|
| Gate isolation on port, data root and distDir | `web/playwright.config.ts`, `web/next.config.ts`, `web/scripts/distdir-guard.mjs` | the three axes are configured; the incidents are in `loop/LESSONS-ARCHIVE.md` | enforced |
| A gate that leaves a tracked file modified has failed | `loop/VERIFIERS.md` | the ACTIVE tracked-clean row in the Global gates table | enforced |
| A mutation proof runs against the mutated code (core rebuild) | `package.json`, `packages/core/package.json` | the root pretest hook rebuilds core before `pnpm test`; `pnpm exec vitest run <file>` bypasses it, so a mutation proof rebuilds by hand | partial |
| The out-of-tree mutation route while the surface is frozen | `loop/hooks/pretool.sh` | the guard refuses product writes while a fingerprint is present | enforced |
| Product writes need an accepted contract and an open surface | `loop/hooks/pretool.sh` | the preflight phase's contract, TDD-skill and status checks | enforced |
| The context pack renders for every role | `loop/context-pack.sh` | exit 2 when the pack exceeds its budget | enforced |
| The hook pair passes its smoke test | `loop/hooks/test-hooks.sh` | the smoke run recorded in this unit's ledger | enforced |
| Lessons structure, budgets and lifetime | `loop/check-loop.py` | red proof: `specs/loop-harness-refactor/red-proofs.md` | enforced |
| Lessons retirement proof and baseline lock | `loop/check-loop.py` | red proof: `specs/loop-harness-refactor/red-proofs.md` — the checker now requires the archived original under a `### <lesson>` heading, the DECIDED-1 criterion in the Reason and an ISO Last seen | enforced |
| Loop record budgets and shapes | `loop/check-loop.py` | red proof: `specs/loop-harness-refactor/red-proofs.md` | enforced |
| Archive pointers resolve | `loop/check-loop.py` | red proof: `specs/loop-harness-refactor/red-proofs.md` | enforced |
| e2e gates run serially in one worktree | `web/playwright.config.ts` | workers: 1 serializes ONE run; two concurrent runs stay prose-only | partial |
| Kill processes only by port-verified PID | `loop/VERIFIERS.md` | the Global gates section carries it; nothing enforces it | partial |
| Rules files do not grow net | `loop/check-loop.py` | --growth-base reports; --require-nonpositive-growth blocks | partial |
| A pin's RED is an assertion failure, not a compile error | none | — | prose-only |
| All other judgment rules | none | — | prose-only |

### Supporting process docs at 0ca8588 (verbatim)

#### `loop/spec-flow.md` at 0ca8588 (verbatim)

# PRD, Spec, And Change Contracts

This file selects the smallest sufficient contract. Existing project conventions and accepted
facts take precedence; do not install a second canonical spec system by default.

## No Explicit Goal: Demand Discovery

When no goal has been accepted, use a bounded `Turn` in Open Loop and perform read-only discovery
before classifying a change. Inspect only evidence available through accepted local or connected
sources:

- governing instructions, project overview, RepoWiki, roadmap, existing PRDs/specs, and issue
  history when available;
- current users, product capabilities, constraints, known incidents, and accepted decisions;
- user feedback, product/operations data, and production signals only when genuinely connected;
- code, tests, and delivery gaps as supporting evidence, not automatic proof of product value.

Return a **Demand Discovery Brief** containing:

```text
Evidence:
Candidate needs or opportunities:
Affected users and value hypothesis:
Confidence and assumptions:
Unknowns or contradictions:
Recommended next discovery question or candidate:
```

If evidence cannot support a candidate, state `no recommendation` and ask only the smallest bounded
questions needed to continue. Do not create a canonical PRD, spec, issue, code change, schedule, or
external action during this step. After a human selects or authorizes a candidate, align the
requirement, use `grill-me` when material uncertainty remains, and then follow the applicable path
below. This is initial Open Loop discovery, not Product Re-entry and not an unattended External
Feedback automation.

## Change Classification

| Change | Minimum Open Loop artifact | PRD | Spec |
|---|---|---|---|
| New feature or major product change | problem, target user, value, success measure, scope, non-goals, risks, acceptance | normally required | required |
| Known bug fix | reproduction, expected/actual behavior, impact, regression test, frozen repair scope | not required | lightweight change contract unless behavior/architecture changes |
| Bounded optimization | baseline, target, constraints, trade-off, measurement method | not required | lightweight change contract unless behavior/architecture changes |

## Minimum SDD Capability

File names and CLIs are project choices. Before Closed Loop, the selected contract system must
provide requirement/problem provenance, observable behavior and boundaries, objective acceptance,
verification and evidence, lifecycle truth, and traceability from requirement/problem -> behavior
contract -> current work item -> verifier -> evidence. Add plan/tasks only when project complexity
needs them; neither may replace the behavior contract.

## New Feature Path

```text
evidence/idea -> requirement alignment -> grill-me when uncertainty remains
-> to-prd or equivalent local PRD -> human accepts PRD
-> project-selected spec -> Contract Gate -> Closed Loop
```

If no issue tracker is configured, keep a local PRD draft and do not claim it was published. The PRD
defines value and product intent; the spec defines buildable behavior, architecture decisions,
acceptance, and execution units.

Use the project's existing spec system. If none exists, a minimal local fallback is:

```text
specs/<change-id>/
  spec.md   # behavior, scope, acceptance
  plan.md   # optional: material architecture/migration decisions
  tasks.md  # optional: bounded units, status, and evidence links
```

OpenSpec is valid when the project explicitly selects it. A trial may compare the same change in
both formats, but must choose one canonical source afterward; never maintain permanent dual writes.

## PRD Storage

This project keeps its PRD drafts in `docs/prd/`, and that is the only place a PRD draft lives:

```text
docs/prd/YYYY-MM-DD-<slug>-prd.md                    # the incremental PRD draft
docs/prd/YYYY-MM-DD-<slug>-competitive-research.md   # the PRD's supporting research and evidence
```

Wherever the draft is produced — `to-prd` or any other tool — the PRD itself lives here; a copy
left elsewhere violates rule 1.

1. **One PRD, one copy.** A PRD is not duplicated into `.omx/drafts/`, `specs/`, or anywhere else.
   (A re-entry review is not a PRD and needs no copy here.)
2. **A file in `docs/prd/` is a PROPOSAL, not a contract.** Only after the HUMAN accepts it is it
   materialized as `specs/<change-id>/spec.md` (the behavior contract) + `openspec/changes/<name>/`
   (the incremental change) + the `openspec/specs/` capability truth update — and there must be
   exactly ONE canonical source.
3. **The PRD and the spec are layered, not merged.** The PRD defines value and product intent; the
   spec defines buildable behavior, architecture decisions, acceptance, and execution units.
4. **Before human acceptance there is no spec, no code, no schema change and no OpenSpec change**
   built on the proposal.

This section is the canonical statement of the convention, which has been in force since 2026-10-20.
The layout and rules 1-4 were recovered on 2026-10-22 from `docs/prd/README.md`, the copy that
survived the roll-back of the parallel team-project-workbench session; the sentence above rule 1 and
the note in rule 1 are this repo's own unpacking of rule 1, written here on the same day. That
directory's README remains the working area of whoever drafts the PRD and keeps the inventory. The
`openspec/` truth layer does NOT hold this convention — it carries behavior truth, not workflow
decisions.

## Lightweight Change Contract

For a bug fix or bounded optimization that does not change product semantics, public behavior,
architecture, data model, permissions, or security boundary, use one repository-relative contract
file selected by the project. It must state:

- change type and expected/actual behavior or baseline/target;
- frozen scope and non-goals;
- objective acceptance and evidence location;
- RED/TDD plan for code behavior changes;
- verifier commands/capabilities and stop/escalation rules.

Set `contract: <relative-path>` in `CURRENT.md`. If the change reveals a product-value, public
contract, architecture, data, permission, or security decision, return to Open Loop and upgrade the
contract before continuing.

## Active Traceability Fields

`CURRENT.md` points `contract` + `contract_anchor` at accepted behavior, optional `parent_contract`
at a broader contract, optional `work_items` + `work_item_anchor` at task decomposition,
`verifier` at the check recipe, and `evidence_location` at observed receipts. Do not point
`contract` at `tasks.md`.

CURRENT also uniquely owns current unit, status, last run, Checker/Reviewer verdicts, review
fingerprint, limits and next. Orchestrator replaces these at transitions and resets closure
evidence before the next product write; no other always-used file mirrors them.

## Progress Ownership

Do not create one global `progress.txt` for multiple changes. Keep:

```text
loop/CURRENT.md          # sole compact runtime authority and pointers
loop/STATE.md            # replaceable human recovery checkpoint; no machine lifecycle fields
<accepted spec>/tasks.md # feature/slice progress when the spec format provides it
<artifact location>      # raw verification and review evidence
```

For long or multi-unit Goals, `CURRENT.md` also records attempt/TTL/budget policy and the next unit;
it does not duplicate behavior requirements or become a progress log.

## Skill And TDD Gate

Before invoking a named skill, run `hooks/skill-preflight.sh <skill>`. For code implementation,
`tdd` is the unique required TDD method skill and must be both available and actually invoked. The
PreTool Hook only checks availability and contract readiness; Checker verifies the real RED evidence.

Fallbacks are allowed only when the accepted project contract permits them. Never claim a missing
tracker, official CLI, independent reviewer, CI target, or deployment capability was used.

#### `loop/repowiki/README.md` at 0ca8588 (verbatim)

# RepoWiki Specification

RepoWiki is a code knowledge map for both a new human contributor and an agent. It explains modules,
entry points, data flow, tests, and extension boundaries through traceable summaries; it does not
replace behavior contracts, runtime facts, or delivery evidence.

## Truth Hierarchy

```text
Behavior promise -> accepted spec or active change contract
Runtime fact     -> code, tests, schema, migration, configuration
Delivery proof   -> active contract's artifact location
Process state    -> loop/CURRENT.md, STATE.md, VERIFIERS.md
Module map       -> RepoWiki summaries linked to the above sources
```

When code and a contract disagree, mark the difference and cite both. Do not silently decide which
behavior is accepted.

## Suggested Shape

Create only pages with real navigation value; do not generate the entire repository by default.

```text
repowiki/
  README.md
  meta/repowiki-metadata.json
  content/
    Project Overview.md
    Quick Start.md
    Architecture/
      System Architecture.md
      Backend Architecture.md
      Frontend Architecture.md
      Interactions And Data Flow.md
    Core Modules/
      Core Modules.md
      <module>.md
    API.md
    Database.md
    Test Strategy.md
    Development Tools.md
    Deployment And Operations.md
```

The project-root `repowiki/README.md` is the maintained navigation page. This file only defines the
template and update rules.

## Page Contract

```text
# Title
Referenced files: clickable code, test, contract, and artifact links
Scope: what this page covers and excludes
Summary: one human-readable conclusion
Architecture/flow: Mermaid when useful
Core behavior and data contracts
Tests and evidence
Extension points and common traps
Source labels: code | test | contract | artifact | inference
```

Prefer concise, traceable prose. Do not paste large code blocks, transient logs, credentials, or
unsupported inference.

Update RepoWiki when a unit changes important architecture, public interfaces, persistence, major
user flows, or repeatedly causes module-understanding cost. Ordinary small fixes do not require it.

#### `loop/hooks/README.md` at 0ca8588 (verbatim)

# Loop Hooks

The external surface has only two Hooks: `pretool.sh` and `posttool.sh`. Both accept stdin JSON with
`cwd`, `tool_name`, `tool_input.command`, `tool_input.file_path`, and optional patch text.

```text
PreTool/preflight -> Builder write -> PostTool/postwrite
                  -> Checker -> Reviewer -> PreTool/precommit
                  -> Commit -> PreTool/prepush -> CI/delivery gate
```

## PreTool

`pretool.sh` selects an internal phase from the tool command or `LOOP_HOOK_PHASE`:

- `preflight`: before detected product-source writes, require the `contract_anchor` section,
  its RED/TDD plan, `VERIFIERS.md`, and the unique `tdd` skill. Existing closure verdicts or a
  reviewed fingerprint in `CURRENT.md` must first be reset by the Orchestrator; status must be
  `contracted`, `active`, `implementing`, `closed-loop`, or `repairing`. Bash source writes
  and uninspectable stdin/heredoc interpreter execution are blocked.
- `precommit`: require contract, clean staged whitespace, basic secret scan, and a staged test change
  when detected source is staged.
- `prepush`: require a clean attached branch, an immutable base commit, existing evidence, exact
  current-unit Checker/Reviewer PASS, and the reviewed change-surface fingerprint, all read from
  `CURRENT.md`. The local hash covers the normalized runtime basis, contracts, verifier, active
  evidence, and changed path contents while excluding mutable `CURRENT.md` verdict fields and the
  non-authoritative `STATE.md` checkpoint.

These are fast deterministic guards. Test sufficiency belongs to Checker; trust and scope belong to
Reviewer.

## PostTool

`posttool.sh` examines only paths touched by a write, uses scoped diff/scope signals, and emits
context only on a warning. It never runs the full suite or Reviewer; silence is not PASS evidence.

## Host Wiring

The initializer creates thin adapters at `.codex/hooks.json`, `.claude/settings.json`, and
`.opencode/plugins/loop-hooks.js` only when those paths do not already exist. Existing host
configuration is preserved and must be merged structurally. Each host calls the same repository
paths:

```text
<project-root>/loop/hooks/pretool.sh
<project-root>/loop/hooks/posttool.sh
```

Keep Bash in PreToolUse so commit/push phases are detected. PostToolUse should match write tools
only: Codex `apply_patch`, Claude Code `Edit|MultiEdit|Write`, and the OpenCode equivalents.

Use current host documentation and merge settings structurally. Do not overwrite existing Codex,
Claude Code, or OpenCode configuration. If a host has no Hook API, the Orchestrator explicitly calls
the same scripts before source writes, commit, and push, and records that the invocation was manual.

Run `test-hooks.sh` after registration, then trigger one harmless real write through that host to
confirm both events are observed. Host registration and trust are capabilities, not implied by this
template. Successful PreTool and PostTool paths stay silent; only a block or actionable post-write
warning reaches the host.

## Skill Preflight

```bash
loop/hooks/skill-preflight.sh --required tdd
loop/hooks/skill-preflight.sh grill-me to-prd review-push git-commit
loop/hooks/skill-preflight.sh ce-compound-lite agents-md-slim agents-md-refactor
```

Only `tdd` is universally required for code behavior changes in this adapter. Other missing skills
use an accepted equivalent fallback unless the user explicitly required that named capability.

If no CI target exists, record `SKIPPED-NO-CI-TARGET`; this allows the project-defined delivery path
to continue but means unverified, never CI PASS.
