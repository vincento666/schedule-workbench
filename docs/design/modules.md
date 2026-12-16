# 模块划分：模块内专业，模块间窄口

date: 2026-12-16
status: **PROPOSAL — 未被接受为规范。** 本文只描述现状 + 提出边界规则，不改代码。
branch: `design/domain-and-process`（基线 `main` @ `9d51e01`）
配套：术语与实体见 [domain-language.md](domain-language.md)。
证据标注：`measured` = 本次实测（附文件）；`inferred` = 建议或推断，代码里没有对应实现。

> **设计原则（本文要立的规矩）**
> 1. **模块内保持专业深度**：领域规则（校验、级联、原子写）集中在核心层，允许写得细。
> 2. **模块间接口窄**：跨模块只走"一个函数 / 一个接口 / 一份 JSON 形状"，不共享内部数据结构。
> 3. **依赖方向单向**：`视图 → 状态容器 → 适配器 → HTTP → 应用服务 → 存储`，反向依赖为零；跨层捷径（视图直接读文件、组件直接 fetch）一律禁止。
> 4. **一个概念一个模块**：同一条规则不许在两处实现（当前有两处，见 §6）。

---

## 1. 现状模块图

```mermaid
flowchart TD
    subgraph 外部
        Human[人 · 浏览器]
        Agent[外部 Agent · 命令行]
    end

    subgraph 界面层
        V[视图组件<br/>components 19 个]
        P[状态容器<br/>prototype/workspace.tsx]
        VM[视图模型<br/>fixtures.ts]
        L[视图计算<br/>lib 14 个 · 纯函数]
    end

    subgraph 接口层
        A[客户端适配器<br/>adapters/http-adapter.ts]
        AIF[适配器接口<br/>actions.ts · ScheduleAdapter]
        H[HTTP 路由<br/>web/app/api 16 个]
        CLI[命令行<br/>src/cli/main.ts]
        SK[Agent 通道<br/>.agents/skills/...]
    end

    subgraph 核心层
        S[应用服务<br/>schedule-service.ts 827 行]
        T[导入导出<br/>transfer.ts 76 行]
        D[领域模型<br/>domain 6 个 zod schema]
        R[领域规则<br/>wall-clock / timeline-rank / today]
        ST[存储<br/>storage/json-files.ts]
    end

    Disk[("数据目录：workspace.json · items/ · projects/ · proposals/ · audit/")]

    Human --> V
    V --> L
    V --> VM
    V --> P
    P --> AIF
    AIF -.实现.-> A
    P --> A
    A --> H
    H --> S
    H --> T
    S --> D
    S --> R
    T --> S
    S --> ST
    T --> ST
    ST --> Disk
    Agent --> SK
    SK --> CLI
    CLI --> S
```

`measured`：箭头方向与代码的 import 方向一致；界面层没有任何一条边直接指向 `Disk` 或 `S`。

---

## 2. 模块清单

| # | 模块 | 位置 | 职责（只做这些） | 对外契约 | 依赖 | 规模 |
|---|---|---|---|---|---|---|
| M1 | 领域模型 | `packages/core/src/domain/` | 定义并校验五类记录的形状与取值域；不含 IO、不含业务分支 | 类型 + zod schema | 无 | 6 文件 |
| M2 | 领域规则 | `packages/core/src/wall-clock.ts` 等 | 墙钟时刻判定、时间线行序编码/解码、"今日"按时区计算 | 6 个纯函数（对外导出 3 个） | 无 | 3 文件 |
| M3 | 应用服务 | `packages/core/src/application/schedule-service.ts` | 全部单条写入与读取：写入漏斗、待批链、留痕、阶段与参与人、计时器 | 28 个函数 | M1 M2 M5 | 827 行 |
| M4 | 导入导出 | `packages/core/src/application/transfer.ts` | 整份导出；导入前先备份再整目录替换 | 2 个函数 | M1 M3 M5 | 76 行 |
| M5 | 存储 | `packages/core/src/storage/json-files.ts` | 原子写（临时文件 + rename）、读单文件、读目录 | 5 个函数 | 无（只碰 fs） | 51 行 |
| M6 | 核心出口 | `packages/core/src/index.ts` | 唯一的公开面；外部只许从这里 import | 6 schema 模块 + 28 应用函数 + 2 导入导出 + 5 存储函数 + 3 纯函数 | 上述全部 | — |
| M7 | HTTP 路由 | `web/app/api/**/route.ts` | 解析请求、把补丁字段合并成整份记录、调用核心、把错误映射成状态码 | 16 条路由（§4.2） | M3 M4 | 16 文件 |
| M8 | 客户端适配器 | `web/app/adapters/http-adapter.ts` + `web/app/actions.ts` | 界面唯一的网络出口；同一日程项的写请求串行化 | 1 个接口 `ScheduleAdapter` + 1 个实现 | M7（仅经 fetch） | — |
| M9 | 视图模型 | `web/app/fixtures.ts` | 界面用的记录形状（`FixtureNode` / `FixtureProject`）与少量展示助手 | 类型 + `statusGlyph` | 无（不依赖核心运行时） | — |
| M10 | 视图组件 | `web/app/components/` | 渲染 + 交互；只吃 props，不取数 | React props | M9 M11 | 19 文件 |
| M11 | 视图计算 | `web/app/lib/` | 布局、容量、格式化、月网格、时间线排布等纯函数 | 具名函数 | M9（仅类型） | 14 文件 |
| M12 | 状态容器 | `web/app/prototype/workspace.tsx` | 持有全部客户端状态；把适配器结果映射成视图模型；撤销、导入导出、计时编排 | 一个页面组件 | M8 M9 M10 M11 | **2583 行** |
| M13 | 命令行 | `src/cli/main.ts` | 5 条命令；输出一个 JSON 对象；错误走 stderr + 非零退出 | CLI 契约（§4.3） | M6 | 185 行 |
| M14 | Agent 通道 | `.agents/skills/schedule-workbench/` | 给外部 Agent 的技能说明 + Python 包装 + 输入格式参考 | `SKILL.md` + `references/api.md` | M13 | 3 文件 |
| M15 | 测试 | `tests/{core,web,cli,harness,skill}` + `web/e2e` | 单元/契约/e2e；e2e 是看板与视图的唯一回归手段 | 门禁命令 | 各层 | 38 + 54 文件 |

---

## 3. 依赖方向与允许矩阵

### 3.1 规则

- **允许**：只允许"上层 → 下层"（图中箭头方向）。
- **禁止**：任何反向 import；任何跨层跳跃（组件直接 import 核心运行时值、组件直接 `fetch`、路由直接写文件而不经核心）。
- **禁止**：核心层 import 任何 `web/` 或 `src/` 的东西。

### 3.2 允许矩阵（行 = 发起方，列 = 被依赖方；✓ 允许，✗ 禁止）

| ↓依赖→ | 领域 | 纯规则 | 服务 | 导入导出 | 存储 | HTTP | 适配器 | 视图模型 | 组件 | 视图计算 | 状态容器 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 领域 | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| 纯规则 | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| 服务 | ✓ | ✓ | ✓ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| 导入导出 | ✓ | ✓ | ✓ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| 存储 | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| HTTP | ✗ | ✓ | ✓ | ✓ | ✗ | ✓ | ✗ | ✗ | ✗ | ✓ | ✗ |
| 适配器 | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✓ | ✗ |
| 视图模型 | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ |
| 组件 | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | ✗ |
| 视图计算 | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✓ | ✗ |
| 状态容器 | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ |

`measured`：HTTP 层对纯规则是"用类型 + 少量校验函数"（`isWallClockStart` / `isWallClockEnd`），对服务层是主要依赖；组件对视图模型只 import 类型与 `statusGlyph`。

`inferred`：这张矩阵目前**没有自动校验**（没有 import-boundary 检查脚本）。建议用 `eslint-plugin-boundaries` 或一条 40 行的 grep 脚本进 CI（见 §8）。

---

## 4. 三档契约

### 4.1 稳定契约 ①：数据目录（外部脚本可以直接读写）

| 路径 | 内容 | 写入方 | 备注 |
|---|---|---|---|
| `workspace.json` | 工作区配置（一个对象） | 核心层 | `schemaVersion` 恒为 1 |
| `items/<id>.json` | 一个日程项一个文件 | 写入漏斗 | 文件名 = `item.id` |
| `projects/<id>.json` | 一个项目一个文件 | 核心层 | 文件名 = `project.id` |
| `proposals/<id>.json` | 一份待批改动 | AI 写入时创建；人批准时更新 | `state` 见术语文档 |
| `audit/YYYY-MM/<uuid>.json` | 一条留痕 | 核心层 | 按月分目录 |
| `<数据目录>/../backups/<时间戳>/` | 导入前的整份备份 | 导入流程 | 路径由调用方给 |

**稳定性**：新增字段一律可选、`schemaVersion` 不变、无迁移（这是本仓的既有惯例，`measured`：`item.ts` / `workspace.ts` 的注释反复写明）。

### 4.2 稳定契约 ②：HTTP 接口（16 条路由，18 个处理器）

| 方法 | 路径 | 作用 | 是否写 | 写留痕 |
|---|---|---|---|---|
| GET | `/api/state` | 一次拉全量状态（配置 + 项目 + 日程项 + 待批） | 否 | — |
| GET | `/api/export` | 导出整份工作区 | 否 | — |
| POST | `/api/items` | 新建日程项（`projectId` 必填） | 是 | 是（人写） |
| PUT | `/api/items/[id]` | 补丁式改写（移动/改名/改阶段/改状态/改时间/改预估/改负责人/改行序） | 是 | 是（人写） |
| DELETE | `/api/items/[id]` | 删除日程项 | 是 | **否** |
| POST | `/api/projects` | 新建项目 | 是 | 否 |
| PUT | `/api/projects/[id]` | 改项目 | 是 | 否 |
| DELETE | `/api/projects/[id]` | 删项目（级联删该项目的全部日程项） | 是 | **否** |
| POST | `/api/stages` | 新建阶段 | 是 | 否 |
| PUT | `/api/stages/[id]` | 改名/改色/移序/设 WIP 上限 | 是 | 否 |
| DELETE | `/api/stages/[id]` | 删阶段（清空引用它的日程项的 `stageId`） | 是 | **否** |
| PATCH | `/api/workspace` | 只接受三种字段：每日容量 / 一周起始日 / `enableTeam`（启用团队维度并写入**第一个**参与人） | 是 | 否 |
| POST | `/api/timer/start` | 开始计时 | 是 | 否 |
| POST | `/api/timer/pause` | 暂停 | 是 | 否 |
| POST | `/api/timer/resume` | 继续 | 是 | 否 |
| POST | `/api/timer/stop` | 停止并把分钟记进 `actualMinutes` | 是 | 否 |
| POST | `/api/import` | 导入（先备份后整目录替换） | 是 | **否** |
| POST | `/api/clear-workspace` | 清空数据目录（仅测试开关打开时） | 是 | **否** |
| POST | `/api/seed-fixtures` | 灌演示数据（仅测试开关打开时） | 是 | **否** |

**读侧只有一个入口**：界面不逐条拉取，`/api/state` 一次给全量（`measured`：`web/app/api/state/route.ts`）。

**留痕只覆盖日程项的单条写入**（`measured`）；其余写路径无留痕，见 §6-1。

### 4.3 稳定契约 ③：命令行（外部 Agent 的唯一入口）

| 命令 | 作用 | 输出 |
|---|---|---|
| `workspace init --root <dir> [--name] [--timezone]` | 建数据目录骨架，策略 `manual_each` | `{ok:true, workspace}` |
| `item list --root <dir> [--include-proposals]` | 返回 `canonical` 与可选 `pending` | `{ok:true, canonical, pending}` |
| `item put --root <dir> --actor human\|ai --json <json>` | 经写入漏斗写一个日程项 | `{ok:true, status, record, …}` |
| `proposal approve --root --proposal <id> --operation <id>` | 批准**一条**操作 | `{ok:true, status:"applied", …}` |
| `policy set --root --mode manual_each\|auto_apply` | 改 AI 写入策略 | `{ok:true, aiWritePolicy, version}` |

失败一律 stderr + `{ok:false,error}` + 非零退出（`measured`：`src/cli/main.ts`）。

### 4.4 内部契约（可改，但改时要同步本文件）

- `packages/core/src/index.ts` 的导出清单（28 个应用函数 + 2 个导入导出 + 5 个存储函数 + 3 个纯函数 + 6 个 schema 模块）。
- `ScheduleAdapter` 接口（`web/app/actions.ts`）：界面与网络之间唯一的缝。
- `FixtureNode`（`web/app/fixtures.ts`）：**这不是领域模型**，是视图模型；它比 `ScheduleItem` 少了 `schemaVersion`/`version`/`createdAt`，把 `date` 重命名自 `plainDate`。

### 4.5 禁止外部依赖

- `FixtureNode` 及 `web/app/lib/*` 的任何形状：随时可变，不是契约。
- zod schema 的内部方法与错误对象：HTTP 层只按 `error.name === "ZodError"` 判定（`measured`：路由注释写明"web 包不直接依赖 zod"）。
- 组件的 props 形状：视图之间不互相传内部状态，只经由状态容器。

---

## 5. 七条边界（违反即缺陷）

| # | 规则 | 现状证据 | 违反的后果 | 今天的校验手段 |
|---|---|---|---|---|
| B1 | 视图组件**不取数**：不 `fetch`、不读文件，只吃 props | `grep -rn "fetch(" web/app/components web/app/lib` 结果为空（`measured`） | 取数散落到组件，缓存与错误处理失控 | 无自动校验（靠评审） |
| B2 | 单条写入**必走写入漏斗**（`putItem`）：校验 → 策略 → 留痕 | CLI 与 HTTP 两条路都调 `putItem`（`measured`） | 出现绕过审批与审计的旁路，AI 可越权 | 无自动校验 |
| B3 | 客户端**不得运行时 import 核心**，只许 import 类型 | 全仓 `web/app` 内非 `api/` 目录对核心的运行时 import 为 0（`measured`） | Next 打包把 Node 依赖带进浏览器 | `web/app/lib/capacity.ts` 镜像常量 + `tests/web/capacity.test.ts` 钉住相等（`measured`） |
| B4 | 纯计算进 `web/app/lib/*`，组件只渲染 | 月网格、时间线排布、容量计算均已在 `lib`（`measured`） | 组件里长出算不动的逻辑，无法单测 | 无自动校验 |
| B5 | Agent 只能经命令行通道（skill → CLI → 核心） | `SKILL.md` 明写"不要手改 JSON"（`measured`） | 外部 Agent 直写文件绕过留痕 | 无自动校验 |
| B6 | 演示数据不得成为第二数据源 | 组件只 import 类型与 `statusGlyph`；`fixtureNodes` 数组只在 `fixtures.ts` 与 `seed-fixtures` 路由内（`measured`） | 界面显示假数据却被当成真数据 | 无自动校验 |
| B7 | 服务端路由**薄**：解析 → 调核心 → 映射错误，不含业务规则 | `PUT /api/items/[id]` 手写 9 个字段的校验分支（`measured`）→ **已越界**，见 §6-3 | 同一条规则两处实现，必漂移 | 无 |

---

## 6. 已识别的越界与缺口（按严重度）

### 6-1 删项目会级联删日程项，且不写留痕（最高）

`deleteProject` 删掉 `projects/<id>.json` 后，会逐个 `unlink` 该项目下的**全部**日程项，含未排期的（`measured`：`packages/core/src/application/schedule-service.ts`）。全程不写 `audit/`，界面上只有一次确认与一次撤销（撤销靠客户端内存）。

- 与 B2 的冲突：这是"绕过写入漏斗并造成不可逆数据丢失"的唯一路径。
- 术语后果：文档里说"项目是分组标签"，但它的删除是破坏性的——用户在理解"项目"这个词时必须同时知道这一点。
- `inferred` 建议（不属本文改动范围）：把级联改为"清空 `projectId`"，或至少为级联写留痕。二者都要动产品行为，走合同。

**同类：另有两处日程项写入不经漏斗、不写留痕**（`measured`）
- `deleteItem`：直接删文件；
- `creditActiveTimer`（计时器停止/切换时）：直接改 `actualMinutes` 并 `version + 1`。
所以"留痕"今天的覆盖范围只有 `putItem` 这一条路（人写与 AI 写都在内），其余三条（删除、计时入账、项目级联）都不在留痕里。这不是疏漏可以忽略——审计链的完整性取决于是否承认这个边界。

### 6-2 导入 / 清空 / 演示数据：整目录替换

`importWorkspace` 先 `cp` 一份备份再 `rm -rf` 目录重建（`measured`：`transfer.ts`），不写留痕；`/api/clear-workspace` 与 `/api/seed-fixtures` 只在测试开关打开时可用（`measured`）。

- 可接受的理由：有备份、且是显式动作。
- 仍需记账：备份目录不在数据目录里（在 `../backups/`），文档必须写明，否则用户以为"数据只在一个文件夹里"。

### 6-3 同一条校验写了两遍

`PUT /api/items/[id]` 为"补丁语义"手写了 `title`/`kind`/`status`/`startsAt`/`endsAt`/`estimatedMinutes`/`endsDate`/`timelineRank`/`assigneeId`/`plainDate` 的逐个校验，再把合并结果交给核心的 zod 再校验一次（`measured`）。按 B7，这个"补丁 → 整份记录"的转换层应该住在核心层（一个 `patchItem` 函数），不该住在路由里。

- 风险：新增字段时两处都要改，漏一处就是"界面能改、Agent 改不了"或反之。
- 现状判据：`tests/web` 与 `web/e2e` 里针对同字段的两套断言，正是这条缝隙的化石。

### 6-4 状态容器 2583 行

`web/app/prototype/workspace.tsx` 同时负责：四个视图的切换与数据映射、撤销栈、导入导出、计时器编排、阶段与参与人管理（`measured`：2583 行）。

- 不是"错"，是**没有边界**：任何新增视图都往这里加分支，最终谁都不敢动。
- `inferred` 建议：抽"数据映射"（核心记录 → `FixtureNode`）与"撤销栈"两个纯模块出来，容器只留编排。这属重构，要单独合同。

### 6-5 没有度量与建议模块（PRD 已写、代码没有）

PRD 的 C-6（健康度面板）、C-7（雷达图）、C-8（活动流）、C-9（AI 巡检/周报）在代码里没有任何落点（`measured`）。留痕数据已足够支撑 C-8/C-9 的输入，缺的是**只读聚合模块**。

- `inferred` 建议：新增两个只读模块——`metrics`（周期时间、在制品、阶段停留）与 `digest`（周报/风险清单的输入形状），都只读、不写、不新增写路径。**不立项**，等 UI 闸门与合同。

### 6-6 命令行只有 5 条命令

PRD 的 C-4 要求"列任务/列项目/看板快照/移动/创建/更新/查询进度 + 全部 `--json` + 幂等 + 错误码"。现状只有 5 条（`measured`），且 `item list` 没有筛选参数。

- 影响：外部 Agent 想"给建议"只能自己拉全量再算，这与"AI 只读状态层"的定位其实一致，但缺"看板快照"这类稳定形状。

### 6-7 演示数据的第二份拷贝

`web/app/api/seed-fixtures/route.ts` 自己定义了一份 `fixtureProjects` / `fixtureNodes`（`measured`），与 `web/app/fixtures.ts` 的演示数组重复。

- 风险：改演示数据要改两处；不是数据源风险（只在测试开关下写），但属 B6 的灰色地带。

### 6-8 参与人只有"启用并写入第一个"，没有增删接口

核心层有 `addMember` / `removeMember` / `setMembers` 三个函数（`measured`：`packages/core/src/index.ts` 导出），但**HTTP 只有 `enableTeam` 一条路**（写第一个成员），CLI 没有参与人命令，也没有任何界面路径能加第二个人（`measured`：全仓 `addMember` / `setMembers` / `removeMember` 在 `web/` 与 `src/` 下零调用）。

- 影响：看板的泳道永远只有一个人；`assigneeId` 只能指向这一个人。PRD 的 C-1「团队维度」在数据层完成、在接口层只开了一条缝。
- 这不是缺陷，是**没有合同**：加成员属产品行为，需要 change。但文档与术语必须如实写"今天只能启用 + 一个人"。

---

## 7. 与 PRD 能力的落点

| PRD 能力 | 应该落在哪个模块 | 现状 |
|---|---|---|
| C-1 团队维度（成员/负责人/角色） | M1 + M3 | 已实现（角色不执行） |
| C-2 默认四阶段 | M1 + M3 | 已实现 |
| C-3 看板视图 | M10 + M11 + M12 | 已实现 |
| C-4 Agent 友好 CLI | M13 + M14 | 部分（5 条命令） |
| C-5 Agent 身份与留痕 | M3 | 已实现（仅日程项单条写入） |
| C-6 健康度面板 | 缺 `metrics` | 未实现 |
| C-7 雷达图 + 自评 | 缺 `metrics` + 新数据 | 未实现 |
| C-8 活动流 | 缺 `metrics`（读 `audit/`） | 未实现 |
| C-9 首条 AI 工作流 | 缺 `digest`（读） + M14 技能扩展 | 未实现 |
| C-10~C-15 | — | 未实现 |

---

## 8. 建议的落地动作（按"不改产品行为"排序）

| # | 动作 | 类型 | 判据 |
|---|---|---|---|
| 1 | 加一条 import 边界检查（脚本 40 行或 eslint boundaries）进 CI | 可执行约束 | 故意在组件里 `import { putItem } from core` → 红 |
| 2 | 把 §5 的 B1/B2/B5/B6 变成 grep 断言（4 条，各一行） | 可执行约束 | 四条各造一次红 |
| 3 | 抽出"核心记录 → `FixtureNode`"映射为 `web/app/lib/record-mapping.ts` | 重构（要合同） | `workspace.tsx` 行数下降且映射可单测 |
| 4 | 把 `PUT /api/items/[id]` 的补丁校验下沉为核心层 `patchItem` | 重构（要合同） | 同一字段只有一处校验；e2e 全绿 |
| 5 | 新增只读 `metrics` / `digest` 模块 | 新能力（PRD 已批方向） | 不新增写路径；输入只读 `items/` + `audit/` |
| 6 | 删 `seed-fixtures` 路由里的演示数据副本，改为引用 `fixtures.ts` | 清理 | 演示数据只有一份 |

前两条不改产品行为、不加依赖，可以在本分支或下一个 change 直接做；3–5 属产品行为/结构改动，必须走合同与独立验收。

---

## 9. 未决（需人裁）

1. **B7 的修法**：把补丁语义下沉为核心层（推荐，动核心），还是保留在路由并把它登记为"允许的第二校验层"（不动核心，但承认两条真源）。
2. **删项目的级联**：改成"只清空 `projectId`"（不丢数据）还是保持"连日程项一起删"（符合用户直觉但不可逆）。这是产品行为，属 L3。
3. **状态容器是否拆分**：2583 行是继续加分支，还是先付一次重构成本。
4. **是否引入 import 边界工具**（新增 devDependency）。

---

## 10. 本文件不做什么

- 不改任何代码、不改任何测试。
- 不新增模块（`metrics` / `digest` 只是"该落在哪"的结论，未立项）。
- 不重画已有的视图结构，不评价 UI。
