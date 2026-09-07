# 006 Human UAT

status: waiting_human
prepared: 2026-09-03, against http://localhost:3210/prototype (workspace: `.local-data/default-workspace/`)

## Leg Verdicts

| Leg | Verdict | Notes |
| --- | --- | --- |
| 表格视图：第三顶层视图切换 + 刷新保持；全项列出（收件箱排最后）；点列头排序双向 | PENDING | |
| 表格：标题搜索（大小写不敏感、仅标题）；状态/阶段/类型/项目筛选 chips 组合过滤 | PENDING | |
| 表格：点行选中 → Inspector 编辑生效；两种空态文案 | PENDING | |
| 时间线：日历第三子档 + 刷新保持；周一至日列、上周/今天/下周导航、今天列高亮 | PENDING | |
| 时间线：时间块按时段比例显示、日期级项铺满日格；整条拖到另一天（可撤销、刷新后仍在）；点条选中 | PENDING | |
| 预估：Inspector 填预估分钟（非法输入回退）；定时块"按块时长填入"；清空可清除 | PENDING | |
| 预估：实际>预估时 Inspector 行与表格实际列警告色；预估编辑可撤销；刷新后仍在 | PENDING | |
| 月视图：同一时段的块并列同行展示 | PENDING | |
| 周视图：重叠块 hover/聚焦时展开显示完整内容，移开复原 | PENDING | |
| 编辑保存失败时出现"保存失败，已还原更改"提示并自动消失 | PENDING | |
| 本地化：新界面元素全部中文 | PENDING | |
| 回归：矩阵/日历/计时/rollover/容量/新建弹层无退化 | PENDING | |

## Correction History

| Round | Finding | Resolution | Commit |
| --- | --- | --- | --- |
| R1 (2026-09-07) | 周视图 ≥3 个重叠块等分列宽后仅 ~20-33% 宽：时间换行截断、中文标题逐字竖排，静止状态不可读 | 最小车道宽 48% + 错位叠放（钳制右缘 ≤100%)，时间行 nowrap+省略，车道 z 序递增；2 块场景不变；hover 展开不动 | 006.UAT R1 commit |
