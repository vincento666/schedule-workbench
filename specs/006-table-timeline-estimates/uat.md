# 006 Human UAT

status: pass
prepared: 2026-09-03, against http://localhost:3210/prototype (workspace: `.local-data/default-workspace/`)
performed: 2026-09-03 – 2026-09-22, human UAT with correction rounds R1–R4 (see below)
accepted: 2026-09-22 (human accepted close-out; true multi-day Gantt deferred to a new slice contract — out of 006 frozen scope per Q3)

## Leg Verdicts

| Leg | Verdict | Notes |
| --- | --- | --- |
| 表格视图：第三顶层视图切换 + 刷新保持；全项列出（收件箱排最后）；点列头排序双向 | PASS | |
| 表格：标题搜索（大小写不敏感、仅标题）；状态/阶段/类型/项目筛选 chips 组合过滤 | PASS | R2: 项目 chips 提为顶部 tab 行 |
| 表格：点行选中 → Inspector 编辑生效；两种空态文案 | PASS | |
| 时间线：日历第三子档 + 刷新保持；周一至日列、上周/今天/下周导航、今天列高亮 | PASS | R4: 行标签改开始时刻 |
| 时间线：时间块按时段比例显示、日期级项铺满日格；整条拖到另一天（可撤销、刷新后仍在）；点条选中 | PASS | R4: 条块最小可读宽 56px；跨天真甘特 → 下一片合同 |
| 预估：Inspector 填预估分钟（非法输入回退）；定时块"按块时长填入"；清空可清除 | PASS | |
| 预估：实际>预估时 Inspector 行与表格实际列警告色；预估编辑可撤销；刷新后仍在 | PASS | R2/R3: 表格列自适应单位 + 列头实际时间/预估时间 |
| 月视图：同一时段的块并列同行展示 | PASS | |
| 周视图：重叠块 hover/聚焦时展开显示完整内容，移开复原 | PASS | R1/R2: 等分并排 + 时间行 nowrap + 拖入占用区可见性回归钉 |
| 编辑保存失败时出现"保存失败，已还原更改"提示并自动消失 | PASS | |
| 本地化：新界面元素全部中文 | PASS | |
| 回归：矩阵/日历/计时/rollover/容量/新建弹层无退化 | PASS | 全套件 236→238 绿 |

## Correction History

| Round | Finding | Resolution | Commit |
| --- | --- | --- | --- |
| R1 (2026-09-07) | 周视图 ≥3 个重叠块等分列宽后仅 ~20-33% 宽：时间换行截断、中文标题逐字竖排，静止状态不可读 | 最小车道宽 48% + 错位叠放（钳制右缘 ≤100%)，时间行 nowrap+省略，车道 z 序递增；2 块场景不变；hover 展开不动 | 2443d55 |
| R2 (2026-09-08) | (1) R1 错位叠放导致块被遮盖"消失"（实为渲染遮挡，无数据丢失）且用户要回原横向并排；(2) 表格实际/预估只有分钟尺度；(3) 项目筛选 chips 在筛选行层级过低 | (1) 回退为等分并排，保留时间行 nowrap 与 hover 展开，新增拖入占用区后可见性+持久化回归钉；(2) 实际/预估列自适应单位显示（分钟/小时/天/周），排序仍按原始分钟；(3) 项目 chips 提为表格顶部独立 tab 行 | 0259754 |
| R3 (2026-09-15) | 自适应单位后列头仍叫"实际分钟/预估分钟"，名实不符 | 列头改"实际时间/预估时间"（Inspector 输入框保留"预估分钟"，输入单位确为分钟）；e2e 同步，zh-CN 扫描"时间"子串误匹配改 exact | 4eaccf9 |
| R4 (2026-09-21) | 时间线纵轴语义看不懂（行标签是日期，与日列重复）；短时块按比例仅 ~13px 只剩一个字符 | 条块最小可读宽 56px（起点仍按比例，右缘钳制不出格）；行标签改开始时刻（定时块 HH:mm，日期级项仍 M/D）；比例合同在地板之上不变 | bad8beb |
