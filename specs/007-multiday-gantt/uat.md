# 007 Human UAT

status: waiting_human
prepared: 2026-09-23, against http://localhost:3210/prototype (workspace: `.local-data/default-workspace/`)

## Leg Verdicts

| Leg | Verdict | Notes |
| --- | --- | --- |
| Inspector：任务/里程碑出现"结束日期"控件；设置 ≥ 开始日期生效并持久；清空回单日；早于开始日期报错回退 | PENDING | |
| Inspector：时间块不显示结束日期；无日期项不显示结束日期 | PENDING | |
| 时间线：跨天项渲染为一条跨列连续条；带时刻的首/末日按比例截断，中间日铺满；延续端直角 | PENDING | |
| 时间线：整条拖动跨天条保持跨度长度平移；可撤销；刷新后仍在 | PENDING | |
| 时间线：左右边缘拉伸改开始/结束日期；缩回单日清除结束日期；可撤销 | PENDING | |
| 月视图：跨天项在每个覆盖日的格子里都显示；+N 计数正确 | PENDING | |
| 周视图：跨天项在全天行每个覆盖日重复显示；拖首日 chip 平移整段 | PENDING | |
| 表格：跨天项日期列显示 M/D–M/D；排序仍按开始日期 | PENDING | |
| Rollover：结束日已过才进 rollover 弹窗（含今天/未来不进）；改期今天/明天保持跨度；收回收件箱正常 | PENDING | |
| 撤销：删除跨天项后 Ctrl+Z 恢复，刷新后跨度仍在 | PENDING | |
| 回归：单日项在矩阵/月/周/时间线/表格/计时/容量的行为无退化 | PENDING | |

## Correction History

(none yet — awaiting human UAT)
