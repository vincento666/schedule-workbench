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
- 记录不把本方的提议写成他人的裁定：人类的背书到手前一律写 PENDING，且与树内其它 pending 声明一致。
- 增量复核：子任务没交出裁决块不算通过——续跑取回它的裁决块，别替它下结论。
- 审查者提的修法先实测再采纳：同一个 token 换角色就可能失效（前景压在强调色底上＝同色不可见）。
- 记录用索引/指针，减少重复：同一事实只写一处，其余指过去——逐轮裁决留在提交正文，台账只留指针；能改成指针的计数断言就改。
- 门禁结论只对它的运行窗口成立：跳过也要读原因、也要计数上报，不得为凑绿灯关掉守卫。
- 门禁里的 `git diff --exit-code` 是按**提交后**的树写的：单元自己的未提交改动必然让它退出 1。按意图成立记录（没有门禁改动过跟踪文件），顺延到提交后复测——不改判为通过，也不据此判单元失败。
- e2e 门禁在同一 worktree 内串行跑：并发跑会互相重建 `.next-e2e`，被撞的一轮成片 `ECONNREFUSED` 失败会被误判成产品缺陷——成片快速失败先复跑单文件确认。
- Keep canonical records, pending proposals, and audit events separate.
- Never let an AI operation elevate its own write policy.
- Preserve user data with validated, atomic file writes.
- Do not push or deploy unless the user explicitly asks.
