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
