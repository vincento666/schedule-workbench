# docs/prd/ — PRD 存放区

本目录是本仓库的 **PRD 存放规范**（2026-10-20 起）。

```text
docs/prd/YYYY-MM-DD-<slug>-prd.md                    # 增量 PRD 草稿
docs/prd/YYYY-MM-DD-<slug>-competitive-research.md   # 该 PRD 的支撑调研与证据
```

## 规则

1. **一份 PRD 只存一份**，不在 `.omx/drafts/`、`specs/` 或其他位置留副本。
2. **本目录里的文件是"待提议提案"，不是合同。** 只有**人工接受**后，才物化为
   `specs/<change-id>/spec.md`（行为合同）+ `openspec/changes/<name>/`（增量变更）
   + `openspec/specs/` 能力真相更新，且**只能有一个规范源**。
3. PRD 定义**价值与产品意图**；spec 定义**可构建行为、架构决策、验收与执行单元**。两者分层，不合并。
4. 未经人工接受，**不得**据此写 spec、代码、schema 变更或 OpenSpec 变更。

## 当前内容

| 文件 | 状态 | 说明 |
|---|---|---|
| `2026-10-20-team-project-workbench-prd.md` | **DRAFT — 内容已定稿（四轮对齐，无未决项），人工尚未接受为合同** | 增量 PRD：本地优先、Agent 原生的小团队项目工作台 |
| `2026-10-20-competitive-research.md` | 支撑证据 | Trello / Notion / Asana / Focalboard / Teambition / PingCode / Jira / Linear 竞品调研、本项目差距分析、三轮人工决策记录 |

## 归属与待办

- **本目录的规范写入 `loop/spec-flow.md`，不归本线。** 该条目属于 **slice 010/011 收口那条线**
  （见 `loop/CURRENT.md` 与 `loop/STATE.md` 的记录："`loop/spec-flow.md`'s missing PRD-storage
  convention, whose surviving copy is `docs/prd/README.md`"），由那条线自行恢复。
  **本线不写 `loop/spec-flow.md`**，该文件保持与 HEAD 字节一致。
  本文件是那条线写回时的**存活副本**，请以本文件内容为准。
- PRD 接受后，同步 `loop/CURRENT.md`（`mode: Open Loop` / `state` / `next` 指针）——同样属于
  接受动作本身，由人执行。
