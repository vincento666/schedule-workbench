# 005 Human UAT

status: waiting_human
prepared: 2026-08-28, against http://localhost:3210 (workspace: `.local-data/default-workspace/`)

## Leg Verdicts

| Leg | Verdict | Notes |
| --- | --- | --- |
| 三模式计时（倒计时/正计时/番茄）从 Inspector 开始，计时条实时显示 | PENDING | |
| 暂停冻结数字 / 继续按墙钟恢复 / 停止结转整分钟到实际（刷新后仍在） | PENDING | |
| 单计时：B 项开始时 A 自动结转并切换，始终只有一条计时条 | PENDING | |
| 软超时：倒计时归零蜂鸣一次 + 超时续计；停止后超时分钟计入实际 | PENDING | |
| 刷新恢复：计中/暂停刷新页面，数字按墙钟正确恢复；恢复的超时会话不重复蜂鸣 | PENDING | |
| 进度显示：Inspector 实际/计划行；周视图活动块实时进度行；矩阵/月视图不变 | PENDING | |
| Rollover：昨天未完成项打开即弹处置对话框；改期今天/明天、完成、收件箱四处置均可撤销且行消失；暂不处理仅本次关闭 | PENDING | |
| 容量：设置弹层改每日容量并持久化；周列头/月格日号超阈值警告色 + tooltip；从不阻止排程 | PENDING | |
| 本地化：新界面元素全部中文 | PENDING | |
| 回归：矩阵/日历视图既有拖拽、编辑、撤销无退化 | PENDING | |

## Correction History

Round 1 (2026-08-28, Vincento findings) — ALL 3 FIXED ✅ (Builder agent-48 TDD, Checker
agent-49 ALL GREEN), awaiting human re-verify:

1. **FIXED ✅** — 计时条加动画进度条：倒计时/番茄模式底部细条实时填充（`transition:
   width 1s linear`)，超时钳满；番茄每 25/5 周期重置，休息相位绿色区分；正计时无总量不
   渲染进度条。
2. **FIXED ✅** — 开始计时取当前时间：倒计时/番茄剩余 = 块结束 − max（现在， 块开始），
   中途开始只计剩余；块已过结束时间时 countdown/pomodoro 的 开始 禁用并提示
   `已过结束时间，无法计时`，正计时不受影响。
3. **FIXED ✅** — Rollover 对话框美化：行内状态 glyph(○/◐/●)+ meta 行
   `日期 · 类型 · 项目`，排版层级/间距/列表滚动/处置按钮分隔行；按钮文案与对话框
   语义（焦点、Escape、aria）未动。

Round-1 gates (Checker agent-49, independent re-run): root vitest 98/98, typecheck ×3,
playwright 187/187, build exit 0.
