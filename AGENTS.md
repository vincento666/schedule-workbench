# schedule-workbench Agent Guide

- 入口：读 `loop/README.md`，运行 `loop/context-pack.sh --role orchestrator`。只按需展开合同节与证据；写/验测试前读 `loop/VERIFICATION.md`，跑门禁前读 `loop/FLOW.md`。
- 中断、压缩、handoff 或换终端后，按 README 的 Resume Gate 核对 worktree、branch/HEAD、Git 状态与 active-scope diff；对照 CURRENT 与合同，先报告恢复状态与下一步，再写。
- 合同是行为真源，任务只是分解；`CURRENT.md` 是唯一运行时指针；`loop/VERIFIERS.md` 是命令表；`loop/LESSONS.md` 的 Active 只读索引，按 fence label 打开匹配块。
- 行为变更走 TDD：可观察 RED → 最小 GREEN；门禁前做变异证明（断言失败，不是编译错误；跑全量 spec）；Builder 不能批准自己的完成；验证/审查必须独立上下文、只读、实际跑命令，并逐条映射验收证据。
- 纠错先做成可执行约束：测试、类型、lint、guard 优先，文字最后。经验在 Learning Gate 进收件箱；消化后删除并留一行 archive 指针；AGENTS 只收稳定、多数任务需要、代码/文档查不到的规则。
- 记录用指针：数字绑定被测树；命令原样抄并带 pathspec；不写易失标识符/PID；指针按标题或符号，不写行号；被删文字逐字进 archive；门禁失败日志留档。
- 门禁只在收口与提交前跑；`python3 loop/check-loop.py` 的溢出是失败，不是可调上限。
- 人类拥有合同接受、合并、推送、部署；AI 不得自行提高写/审批权限；不覆盖他人的未提交改动；保留用户数据（校验后的原子写）。
- 保持 canonical records、pending proposals、audit events 分开。未获明确授权，不 push / merge / deploy。
