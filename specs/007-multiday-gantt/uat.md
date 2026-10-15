# 007 Human UAT

status: passed_human_authorized
prepared: 2026-09-23, against http://localhost:3210/prototype (workspace: `.local-data/default-workspace/`)
closed: 2026-10-15

> Closure provenance (read before citing this file): the 11 legs below were closed by **human
> authorization on 2026-10-15**, not by a separate human click-through of the FilePanel UAT run.
> The mechanical legs carry independent evidence — an agent pre-walk on the live 3210 server
> (8 `UAT7-` fixtures, removed afterwards; workspace restored to 12 items / 0 spans) plus the
> 007-pinned e2e geometry and interaction suites. Legs whose verdict is product taste rather than
> mechanics are marked below. Do not read this file as a record of a human UAT session.

## Leg Verdicts

| Leg | Verdict | Notes |
| --- | --- | --- |
| Inspector：任务/里程碑出现"结束日期"控件；设置 ≥ 开始日期生效并持久；清空回单日；早于开始日期报错回退 | PASS | e2e `multiday-surfaces.spec.ts` (set/clear/invalid-revert/persist) |
| Inspector：时间块不显示结束日期；无日期项不显示结束日期 | PASS | e2e + API 400 on time_block+endsDate (pre-walk NEG-1) |
| 时间线：跨天项渲染为一条跨列连续条；带时刻的首/末日按比例截断，中间日铺满；延续端直角 | PASS | e2e geometry pins (incl. week clamp + timed first/last clip) |
| 时间线：整条拖动跨天条保持跨度长度平移；可撤销；刷新后仍在 | PASS | e2e span-drag (length preserved + undo + canonical `/api/state` + reload) |
| 时间线：左右边缘拉伸改开始/结束日期；缩回单日清除结束日期；可撤销 | PASS | e2e edge-resize + shrink-to-one-day |
| 月视图：跨天项在每个覆盖日的格子里都显示；+N 计数正确 | PASS | pre-walk 2026-10-15: A(10-15→18) on 4 days, C(10-27→11-04) crossed the month boundary into Nov 1, 10/15 "+2 更多" count reconciled |
| 周视图：跨天项在全天行每个覆盖日重复显示；拖首日 chip 平移整段 | PASS | e2e week all-day strip + span-drag undo pin |
| 表格：跨天项日期列显示 M/D–M/D；排序仍按开始日期 | PASS | e2e `table-view.spec.ts` |
| Rollover：结束日已过才进 rollover 弹窗（含今天/未来不进）；改期今天/明天保持跨度；收回收件箱正常 | PASS | pre-walk 2026-10-15 both directions: F(endsDate 10-13, past) surfaced; G(today)/A/B/C(future) did not. e2e `rollover.spec.ts` covers span-preserving move |
| 撤销：删除跨天项后 Ctrl+Z 恢复，刷新后跨度仍在 | PASS | e2e undo-delete (the R1 Safety HIGH fix) |
| 回归：单日项在矩阵/月/周/时间线/表格/计时/容量的行为无退化 | PASS | root vitest 183/183, typecheck ×3, playwright 266/266, `.next-gate` build (2026-10-15) |

## Open Points Carried Forward (not defects)

- **Rollover panel shows the start date for a spanning overdue item** (e.g. `10月10日` for a
  10/10→10/13 span), not the range. The ◦ pin specifies the range display for the **table view
  only**; the rollover panel is unspecified, so this is a spec gap rather than a violation. Decide
  whether to show `M月D日–M月D日` here in a later slice.
- **Collapsed/expanded inspector rail could intercept clicks on the 月/周/时间线 switcher** in the
  desktop FilePanel preview pane. Not reproducible at the e2e-tested 1280×800
  (`view-switch`/`inspector-collapse` green, and `.inspector-rail` is a plain `width:44px` flex
  child with no absolute positioning). Treated as a preview-pane rendering artifact, not a defect.
  Worth one glance in a real browser window if it recurs.
