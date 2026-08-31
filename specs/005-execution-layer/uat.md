# 005 Human UAT

status: pass
performed: 2026-08-28 → 2026-08-31, desktop, by Vincento against http://localhost:3210/prototype
(workspace: `.local-data/default-workspace/`)
accepted: 2026-08-31 by Vincento ("可以验收了") after correction rounds 1–3.

## Leg Verdicts

| Leg | Verdict | Notes |
| --- | --- | --- |
| 三模式计时（倒计时/正计时/番茄）从 Inspector 开始，计时条实时显示 | PASS | R1 加动画进度条；R1 起倒计时/番茄计入当前时间 |
| 暂停冻结数字 / 继续按墙钟恢复 / 停止结转整分钟到实际（刷新后仍在） | PASS | |
| 单计时：B 项开始时 A 自动结转并切换，始终只有一条计时条 | PASS | |
| 软超时：倒计时归零蜂鸣一次 + 超时续计；停止后超时分钟计入实际 | PASS | 已过结束时间的块禁用倒计时/番茄（R1） |
| 刷新恢复：计中/暂停刷新页面，数字按墙钟正确恢复；恢复的超时会话不重复蜂鸣 | PASS | |
| 进度显示：Inspector 实际/计划行；周视图活动块实时进度行；矩阵/月视图不变 | PASS | |
| Rollover：昨天未完成项打开即弹处置对话框；改期今天/明天、完成、收件箱四处置均可撤销且行消失；暂不处理仅本次关闭 | PASS | R1 美化（glyph + meta 行 + 列表滚动） |
| 容量：设置弹层改每日容量并持久化；周列头/月格日号超阈值警告色 + tooltip；从不阻止排程 | PASS | |
| 本地化：新界面元素全部中文 | PASS | |
| 回归：矩阵/日历视图既有拖拽、编辑、撤销无退化 | PASS | |
| 日期/时间录入控件（Inspector + 新建弹层统一方案 D） | PASS | R2/R3 落地；原型捕获于 `prototype/picker-lab-005` |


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

Round 2 (2026-08-29, Vincento directive: 调研主流番茄钟产品 + 定制现代日期/时间控件)
— FIXED ✅ (Builder agent-52 TDD, Checker agent-53 ALL GREEN), awaiting human re-verify:

1. **调研沉淀 ✅** — `loop/repowiki/content/research-pomodoro-and-date-controls-2026-08.md`:
   主流番茄钟收敛于可配置软超时 + 自由暂停(Forest 惩罚式为付费异类);只有 Structured
   把倒计时绑到块剩余时间(与 R1 修复同向);时间录入收敛于分段字段 + 30 分下拉 +
   自然语言解析;日历弹层有 ARIA APG 键盘契约;原生 date/time input 不适合深色定制。
2. **方案 D 落地 ✅** — picker-lab 原型 4 变体(capture 在 throwaway 分支
   `prototype/picker-lab-005` @ 398fa76),用户选定 D(B 月历弹层 + C 时段滑轨),
   生产质量重写进 Inspector:
   - `date-field.tsx`:日期按钮 + 月格弹层,完整 APG 契约(role=grid、roving
     tabindex、aria-selected、方向键/Home/End/PageUp/Down/Shift±年、aria-live 月
     标题、Escape/外点关闭、选定提交 + 焦点回触发钮),`清除日期` 三清。
   - `time-range-track.tsx`:00:00–24:00 轨道(比原型的 06:00 起更宽,任何已存时间
     可表示),15 分吸附,拖拽松手一次提交,键盘 ±15/Shift±60 失焦提交,手柄
     role=slider + aria-valuetext + 实时 HH:mm 标签;开始 ≤ 结束−15 钳制,结束可达
     24:00。空轨道点击仅本地暂存开始,`设置结束时间` 成对一次提交(core schema
     要求 startsAt/endsAt 成对)。
   - Inspector 原生 date input 与纯文本时间输入删除;旧"非法区间回退"与
     004.11 "24:00 拒绝"测试意图由钳制 e2e/单测接管。

Round-2 gates (Checker agent-53, independent re-run): root vitest 107/107, typecheck ×3,
playwright 193/193, build exit 0.

~~Observation (pending Vincento decision): new-node-popover(周/月视图 "+" 新建弹层)仍用
纯文本时间输入 — R2 pin 只覆盖 Inspector;如需统一可排入下一轮。~~ **RESOLVED by Round 3.**

Round 3 (2026-08-30, Vincento finding: "新建时间块还是要手填") — FIXED ✅ (Builder
agent-54 TDD, Checker agent-55 ALL GREEN), awaiting human re-verify:

1. **FIXED ✅** — 新建弹层 time_block 换用共享 TimeRangeTrack(00:00–24:00 滑轨,组件
   零改动复用);轨道改动先本地暂存,"创建"时成对提交;不碰轨道则保持 date-level
   语义;`timeRangeInvalid` 校验与旧 CSS 一并移除(非法区间结构性不可能)。弹层无日期
   输入(日期由点击的格子隐含),故未加 DateField。弹层宽度 280→320 适配滑轨。

Round-3 gates (Checker agent-55, independent re-run): root vitest 107/107, typecheck ×3,
playwright 195/195, build exit 0.
