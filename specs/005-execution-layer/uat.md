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

(none yet — awaiting human UAT)
