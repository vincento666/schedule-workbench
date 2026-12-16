# 产品领域语言：让不写代码的人也能读懂

date: 2026-12-16
status: **PROPOSAL — 未被接受为规范。** 本文提出一套术语与概念模型，落地时以 ADR 逐条接受。
branch: `design/domain-and-process`（基线 `main` @ `9d51e01`）
读者分档：**非技术读者**（产品、验收、协作方）读第 1–4 节即可；**开发者**读第 2 节表格的「在系统里的位置」列与第 5–6 节。
证据标注：`measured` = 本次在代码/文件中实测；`inferred` = 我的推断或建议，代码里**没有**对应实现。

> **一句话**：一个本地运行的**工作台**，里面装着若干**项目**，项目下是若干**日程项**（任务 / 里程碑 / 时间块）；日程项有日期、归属、负责人；人用四种**视图**看同一份数据，AI 通过**命令行通道**读写，一切写入都留痕。

---

## 1. 一页速览

### 1.1 产品由四个词撑起来

| 词 | 一句话 | 类比 |
|---|---|---|
| **工作台** | 你本机上跑起来的这一个应用实例 | 一个 Excel 程序 |
| **项目** | 一组同色日程项的**分组标签** | 一个标签页（不是文件夹） |
| **日程项** | 一件有时间属性的事：任务、里程碑或时间块 | 一行"待办+时间" |
| **视图** | 同一份数据的不同看法：矩阵 / 日历 / 表格 / 看板 | 同一张表的不同排序 |

### 1.2 现状与 PRD 的落差（先说清楚，免得读文档的人被误导）

PRD（`docs/prd/2026-10-20-team-project-workbench-prd.md`）把产品叫作"团队项目工作台"，并把能力排到 C-15。代码里目前**只有**：日程项 + 项目 + 阶段（看板列）+ 参与人名册 + 计时器 + 导入导出 + AI 写入待批链（`measured`）。

PRD 里已写、代码里**没有**的：健康度面板、雷达图、活动流、AI 巡检/周报、参与人角色生效、多人协作、依赖、描述与评论、MCP（`measured`：全仓无对应模块）。

所以本文的术语表严格区分三态：**已实现** / **只建模不执行** / **未实现**。凡未实现的词，写文案时不得当成已经有的功能描述。

---

## 2. 术语表

> 阅读法：**中文名**是以后书面与界面上的唯一写法；**反例**说明这个词**不能**被用来指什么（这是消除歧义的主要手段）；**在系统里的位置**给出代码事实，方便开发对齐。

### 2.1 容器与所有权

| 中文名 | 一句话定义 | 反例（不是什么） | 在系统里的位置 |
|---|---|---|---|
| **工作台** | 一个在本机运行的应用实例，含数据目录与界面 | 不是账号、不是云端空间、不是租户 | 产品整体；数据落在数据目录（见下条） |
| **数据目录** | 磁盘上一个文件夹，装着这个工作台的全部数据 | 不是数据库、不是同步盘 | `web/app/lib/workspace-root.ts`（默认 `../.local-data/default-workspace`，可用 `SCHEDULE_WORKBENCH_ROOT` 覆盖） |
| **工作区配置** | 数据目录里的全局设置：时区、一周起始日、每日容量、AI 写入策略、阶段列表、参与人名册 | 不是"用户档案"，不区分登录人 | `workspace.json` → `packages/core/src/domain/workspace.ts` |
| **参与人** | 名册里的一个人或一个 AI，有 id、名字、角色，可标 `agent` | 不是登录用户、不是权限主体（角色今天不生效） | `workspace.members[]`；`memberRoleSchema`。**今天界面只能"启用团队维度 + 写入第一个参与人"，没有加第二个人或删人的接口**（`measured`） |
| **角色** | 参与人的 `admin` / `member` / `guest` 标签 | **不是权限**：今天没有任何行为因角色而不同 | `packages/core/src/domain/workspace.ts`（注释明写 "STORED and never CONSULTED"） |

### 2.2 工作对象

| 中文名 | 一句话定义 | 反例（不是什么） | 在系统里的位置 |
|---|---|---|---|
| **日程项** | 最小的工作单位：一个标题 + 一种类型 + 可选日期/时间/阶段/负责人 | 不是工单、不是 issue、不是文档 | `packages/core/src/domain/item.ts`（`ScheduleItem`） |
| **任务** | 日程项的一种类型：要做的事，可跨天 | 不是"项目阶段"、不是"子任务层级"（本产品没有父子任务） | `item.kind = "task"` |
| **里程碑** | 日程项的一种类型：**一个时间点上的标记** | **不是项目阶段门、不是发布版本、不是甘特图的里程碑依赖** | `item.kind = "milestone"` |
| **时间块** | 日程项的一种类型：一段被占用的时间，带起止时刻，不跨天 | 不是"任务耗时记录" | `item.kind = "time_block"`（唯一允许 `startsAt`/`endsAt` 的类型） |
| **项目** | 给日程项上色与分组的标签 | **不是容器**：项目没有起止、没有状态、没有成员 | `packages/core/src/domain/project.ts`（只有 `title` 与 `colorToken`） |
| **阶段** | 看板的一列，属工作区级的有序列表 | 不是日程项状态（两者正交）；不是流程引擎的节点 | `workspace.stages[]`；`packages/core/src/domain/stage.ts` |
| **默认四阶段** | 首次启用团队维度时种下的四列：待办 / 进行中 / 待评审 / 完成 | 不是模板（不可套用、不可多套并存）；不是强制流程 | `DEFAULT_STAGES`；种子幂等且只写一次 |
| **在制品上限** | 某个阶段"建议最多放几张卡"的数字，只做强调、不阻拦 | **不是权限、不是硬性限制**：超限只高亮，不禁止拖入 | `stage.wipLimit`（可选正整数） |
| **负责人** | 某个日程项指到某个参与人 | 不是"当前登录人"、不是权限授予 | `item.assigneeId` → `workspace.members[].id`；指向不存在的人会被拒写 |

### 2.3 时间

| 中文名 | 一句话定义 | 反例（不是什么） | 在系统里的位置 |
|---|---|---|---|
| **日期** | 日程项落在哪一天，本地日历日，不带时区 | 不是时间戳、不是 UTC 时刻 | `item.plainDate`（`YYYY-MM-DD`） |
| **结束日** | 跨天日程项的最后一天 | 不是"完成时间"、不是截止提醒 | `item.endsDate`（可选；不得早于日期；时间块不可用） |
| **起止时刻** | 时间块在当天的开始与结束，本地墙钟时间 | 不是 UTC、不是时长（时长是两者之差） | `item.startsAt` / `item.endsAt`（`HH:mm`，`24:00` 只作结束） |
| **今日** | 按工作区时区算出的"今天" | 不是服务器时区、不是浏览器本地时区 | `todayInTimeZone()`；e2e 用 `SCHEDULE_WORKBENCH_TODAY` 钉住 |
| **一周起始日** | 周视图从周一还是周日开始 | 不是"工作日历"、不改变数据 | `workspace.weekStart` |
| **时间线行序** | 时间线视图里用户手动拖出来的行顺序 | 不是优先级、不是排序规则 | `item.timelineRank`（形如 `2026-11-16#3`，含周与位次） |
| **每日容量** | 一天可安排多少分钟，用于容量提示 | 不是硬上限、不是工时统计 | `workspace.dailyCapacityMinutes`（缺省 480） |
| **预估 / 实际** | 人填的预计分钟数 / 计时器累计出的分钟数 | 不是"故事点"、不是对外报价 | `item.estimatedMinutes` / `item.actualMinutes` |

### 2.4 AI 与治理

| 中文名 | 一句话定义 | 反例（不是什么） | 在系统里的位置 |
|---|---|---|---|
| **AI 写入策略** | 工作台级开关：AI 每次写入都要人批（`manual_each`）还是直接生效（`auto_apply`） | 不是"AI 开关"（AI 只能通过通道读写，没有内嵌模型）；不是权限角色 | `workspace.aiWritePolicy` |
| **待批改动** | AI 提出、尚未生效的写入草稿，一条含一个或多个操作 | 不是"建议"（它有确定的写入内容）；不是已生效数据 | `proposals/<id>.json`；`packages/core/src/domain/proposal.ts` |
| **已生效** | 已经落到数据文件、所有读者都能看到的数据 | 不是"界面上显示了"（界面会显示待批覆盖层，那不等于生效） | `items/<id>.json` |
| **留痕** | 每次写入的不可变记录：谁（人/AI）、用什么策略、改前改后 | 不是运行日志、不是错误日志、不是操作历史界面 | `audit/YYYY-MM/<id>.json`；`packages/core/src/domain/audit.ts` |
| **写入漏斗** | 所有单条日程项写入必经的同一段逻辑：校验 → 按策略直写或转待批 → 留痕 | 不是"接口"、不是可绕过的中间层 | `putItem()` in `packages/core/src/application/schedule-service.ts` |
| **Agent 通道** | 外部 AI 操作工作台的唯一入口：skill → Python 包装 → CLI → 核心逻辑 | **不是 MCP**（未实现）、不是内嵌模型、不是 HTTP 给外部用 | `.agents/skills/schedule-workbench/SKILL.md`、`src/cli/main.ts` |

### 2.5 视图

| 中文名 | 一句话定义 | 反例（不是什么） | 在系统里的位置 |
|---|---|---|---|
| **视图** | 同一份日程数据的呈现方式，切换视图不改数据 | 不是"模块"、不是"权限范围"、不是"数据副本" | 顶部的视图切换（`matrix` / `calendar` / `table` / `board`） |
| **矩阵** | 行 = 项目，列 = 日期，格子里放日程项 | 不是看板、不是甘特图 | `web/app/components/schedule-matrix.tsx` |
| **日历** | 容器视图，含三个子模式：周（时间网格）、月、时间线 | 不是"日历订阅" | 月：`month-calendar.tsx`；周：`week-agenda.tsx`；时间线：`timeline-view.tsx` |
| **时间线** | 一周的水平甘特：横轴是钟点，纵轴是日程项 | 不是项目排期表、不是依赖图 | `web/app/components/timeline-view.tsx` |
| **表格** | 可搜索/筛选/排序的只读清单 | 不是可编辑电子表格 | `web/app/components/table-view.tsx` |
| **看板** | 列 = 阶段，泳道 = 负责人，卡片可拖拽改阶段 | 不是"仪表盘"、不是度量面板 | `web/app/components/board-view.tsx` |
| **收件箱** | 还没排期的日程项池（没有日期的项），按项目分组，可拖到日期上 | 不是消息通知、不是待审队列 | `web/app/components/inbox.tsx`（`undated`） |
| **检查器** | 右侧详情面板：改标题/类型/状态/日期/预估/结束日 | 不是"设置" | `web/app/components/inspector.tsx` |

### 2.6 状态与计时

| 中文名 | 一句话定义 | 反例（不是什么） | 在系统里的位置 |
|---|---|---|---|
| **状态** | 日程项的进度标签：计划中 / 进行中 / 已完成 | **不是阶段**（阶段是看板列）；不是流程状态机（无迁移规则，可直接改） | `item.status`（`planned` / `in_progress` / `done`） |
| **计时器** | 针对**一个**日程项的正计时/倒计时/番茄钟，工作台全局只有一个 | 不是"工时表"、不是多人并行计时 | `workspace.activeTimer`；`start/pause/resume/stop` |
| **番茄钟** | 计时器的一种模式 | 不是任务类型、不是统计口径 | `timerMode: "pomodoro"` |

---

## 3. 黑话与同义清理

> 一张表定生死：左列是**以后不要再写**的说法，右列是唯一写法。处置列里"文案"指界面与 PRD，"代码"指标识符，二者可以不同步，但**必须能一一映射**。

| 旧说法（混用中） | 统一为 | 处置 | 依据 |
|---|---|---|---|
| 节点 / node / 条目 / 事项 / 工作项 / 卡片 / card | **日程项** | 文案全改；代码 `ScheduleItem` 保留，`FixtureNode` 标为"视图模型"（见 modules.md） | `web/app/lib/strings.ts` 里"新建节点"、`web/app/fixtures.ts` 的 `FixtureNode` |
| 工作区 / workspace（同时指应用与数据目录） | **工作台**（应用）+ **数据目录**（磁盘） | 拆成两个词；界面"导入工作区"改为"导入数据目录"或加一句解释 | `workspaceSchema` 装的是配置；数据在目录里 |
| 阶段 / 列 / 状态（三者混用） | **阶段**（看板列）+ **状态**（计划中/进行中/已完成） | 文案不得用"状态"指列；代码 `stageId` 与 `status` 不得互借 | `stage.ts` 与 `item.status` 是两个字段 |
| 里程碑（被当成阶段门/版本） | **里程碑** = 一个时间点标记 | 若要说阶段门，用"阶段 + 状态"；不要给里程碑加语义 | `kind: "milestone"` 只有标题与日期 |
| 成员 / 参与者 / 用户 / assignee | **参与人**（名册）+ **负责人**（某个日程项上的人） | 文案统一；"用户"一词在本产品内退场（没有登录） | `members[]` 与 `assigneeId` |
| 提案 / 审批 / approval / 待办 | **待批改动**（名词）+ **批准**（动作） | 文案统一；"审批流"退场 | `proposalSchema` |
| 审计 / audit / 日志 / log / 事件 / event | **留痕** | 与"运行日志"分开；代码 `audit` 保留 | `audit.ts` |
| 看板 / 面板 / 仪表盘 / dashboard | **看板**（视图）+ **度量面板**（未实现） | 未实现的不得叫"面板" | `board-view.tsx` 存在；无 dashboard 模块 |
| 甘特 / gantt / 时间线 | **时间线** | 文案统一"时间线"；代码 `timeline-*` 保留 | `strings.ts` 用"时间线" |
| 夹具 / fixture / 假数据 | **演示数据**（`web/app/fixtures.ts`）+ **测试数据**（e2e） | 二者不是产品概念，不得出现在用户文案里 | `fixtures.ts` |
| AI 功能 / 智能体 / Agent（当动词用） | **Agent 通道**（能力）+ **外部 Agent**（执行者） | 本产品不含模型；"AI 帮你做"必须说清是哪个 Agent 在跑 | PRD §1.2「AI 由外部 Agent 供给」 |
| 种子阶段 / 模板 / stageTemplate | **默认四阶段** | "模板"退场（不可套用多套） | `seedDefaultStages()` |

---

## 4. 概念模型

### 4.1 实体清单

| 实体 | 一句话 | 关键字段 | 谁可写 | 状态 |
|---|---|---|---|---|
| 数据目录 | 一个工作台的全部数据 | `workspace.json` + `items/` + `projects/` + `proposals/` + `audit/` | 核心层 | 已实现 |
| 工作区配置 | 全局设置 | `defaultTimeZone` `weekStart` `dailyCapacityMinutes` `aiWritePolicy` `stages[]` `members[]` `activeTimer` | 核心层 | 已实现 |
| 日程项 | 最小工作单位 | `kind` `title` `plainDate` `endsDate` `startsAt/endsAt` `projectId` `stageId` `status` `assigneeId` `estimatedMinutes` `actualMinutes` `timelineRank` | 人（直写）/ AI（受策略） | 已实现 |
| 项目 | 分组与颜色 | `title` `colorToken` | 人 | 已实现 |
| 阶段 | 看板列 | `title` `colorToken` `wipLimit` | 人 | 已实现 |
| 参与人 | 名册条目 | `id` `name` `role` `agent` | 人 | 已实现（角色**不执行**） |
| 待批改动 | AI 的写入草稿 | `state` `operations[]` | AI 创建、人批准 | 已实现（`rejected` 无写入方，见 §4.3） |
| 留痕 | 不可变写入记录 | `actor` `action` `policy` `before` `after` `createdAt` | 系统 | 已实现 |
| 度量 / 自评 / 依赖 / 评论 | PRD 的 C-6~C-14 | — | — | **未实现** |

### 4.2 关系图

```mermaid
erDiagram
    DATA_DIR ||--|| WORKSPACE : "workspace.json"
    DATA_DIR ||--o{ ITEM : "items/<id>.json"
    DATA_DIR ||--o{ PROJECT : "projects/<id>.json"
    DATA_DIR ||--o{ PROPOSAL : "proposals/<id>.json"
    DATA_DIR ||--o{ AUDIT : "audit/YYYY-MM/<id>.json"

    WORKSPACE ||--o{ MEMBER : "members[] 可选"
    WORKSPACE ||--o{ STAGE : "stages[] 可选（有序）"
    WORKSPACE ||--o| TIMER : "activeTimer 全局唯一"

    PROJECT ||--o{ ITEM : "projectId（结构可空、界面必填）"
    STAGE ||--o{ ITEM : "stageId（可为空）"
    MEMBER ||--o{ ITEM : "assigneeId（可为空）"

    PROPOSAL ||--|{ OPERATION : "operations[]"
    OPERATION ||--|| ITEM : "record：一份完整的日程项"
    AUDIT }o--|| ITEM : "before/after 快照"

    WORKSPACE {
        string schemaVersion "恒为 1"
        string weekStart "monday 或 sunday"
        int dailyCapacityMinutes "缺省 480"
        string aiWritePolicy "manual_each 或 auto_apply"
    }
    ITEM {
        string kind "task / milestone / time_block"
        string status "planned / in_progress / done"
        string plainDate "YYYY-MM-DD 可选"
        string endsDate "可选，仅 task 与 milestone"
        string assigneeId "可选，须指向存在的人"
        string stageId "可选"
        string projectId "可选"
    }
    PROPOSAL {
        string state "pending / partially_applied / applied / rejected"
    }
    AUDIT {
        string actor "human 或 ai"
        string policy "human_direct / manual_each / auto_apply"
    }
```

> 读图要点：**项目、阶段、参与人三者都不"拥有"日程项**，它们只是日程项上的三个可选指针（`projectId` / `stageId` / `assigneeId`）。但**删除行为不对称**（`measured`）：
> - 删**项目** = 删除该项目下的**全部日程项**（含未排期的），直接删文件、不写留痕（`deleteProject`）；
> - 删**阶段** = 只把引用它的日程项的 `stageId` 清空，日程项保留、版本号 +1，同样不写留痕（`deleteStage`）；
> - 删**参与人** = 只从名册移除，日程项上的 `assigneeId` 变成悬空指针，看板把它渲染成"未知负责人"（`measured`：`web/app/lib/strings.ts` 的 `unknownAssignee`），不会自动清空。
>
> `inferred`：这是当前实现的形状，PRD 里"项目"更像容器，若将来要改成容器，属于数据模型决策，必须走 L3。

### 4.3 状态机（三个，彼此独立）

**① 日程项状态**（`item.status`）

```mermaid
stateDiagram-v2
    [*] --> 计划中
    计划中 --> 进行中
    进行中 --> 已完成
    计划中 --> 已完成
    已完成 --> 进行中
    进行中 --> 计划中
```

- `measured`：三种值都在 schema 里，但**没有任何迁移校验**——任何状态可直接写成任何状态，服务层不拦。
- `inferred`：这是有意的（日程工具不该管流程合规），但必须在文档里写明，否则会被当成"能约束流程"。

**② 待批改动**（`proposal.state`）

```mermaid
stateDiagram-v2
    [*] --> pending: AI 写入且策略 manual_each
    pending --> partially_applied: 批准其中一条操作
    pending --> applied: 批准最后一条操作
    partially_applied --> applied: 批准剩余操作
    pending --> rejected: （无代码路径）
```

- `measured`：`rejected` 在 schema 里，但全仓没有写它的函数；没有"拒绝"接口，也没有 CLI 命令。
- 含义：今天人**只能批准，不能驳回**；不想生效就永不批准（草稿留在 `proposals/`）。

**③ 计时器**（`workspace.activeTimer`）

```mermaid
stateDiagram-v2
    [*] --> 空闲: 无 activeTimer
    空闲 --> 计时中: start(itemId, mode)
    计时中 --> 已暂停: pause()
    已暂停 --> 计时中: resume()
    计时中 --> 空闲: stop()（累计进 actualMinutes）
    已暂停 --> 空闲: stop()
```

- `measured`：工作台全局只有一个计时器；`stop` 把整分钟数记到对应日程项的 `actualMinutes`。

### 4.4 四个"到底怎么切"的裁决

**裁决 1：个人日程与团队日程不是两个实体。**

- 切法：**同一个工作台、同一批日程项**。"个人日程"是没启用参与人名册时的样子；"团队日程"是启用了名册、给日程项填了负责人之后的样子。
- 反例：不是两套数据、不是两个数据目录、不是"切换到团队模式就搬家"。
- 依据：`workspace.members` 是可选字段，缺席即"团队维度关闭"（`measured`）；看板的泳道按负责人分，人不在册就没有泳道。

**裁决 2：项目是标签，不是容器。**

- 切法：项目 = 颜色 + 标题；日程项用 `projectId` 指向它。
- 反例：项目没有状态机、没有起止日期、没有成员列表、不参与权限。
- **一处不一致（`measured`）**：数据结构上 `projectId` 可空（`item.ts`），但人经界面新建或改写日程项时，两条 HTTP 写路径都强制要求 `projectId`（`web/app/api/items/route.ts`、`web/app/api/items/[id]/route.ts` 均返回 `"projectId is required"`）。所以"属于某个项目"在今天的实际使用中是**必填**的。二者必须选一个口径，不能两说。
- 影响：PRD 说"团队项目工作台"，读者会以为有"项目"这个重实体。**文案必须说"项目分组"**，否则用户会问"项目怎么归档/怎么加成员"——今天都没有。
- `inferred`：若要真做"项目"实体（含状态、成员、里程碑），是新的数据模型决策，不是改名。

**裁决 3：里程碑与阶段门无关。**

- 切法：里程碑是 `kind`，表示"这一天有个点"。阶段门是"看板某列 + 状态"的组合，不需要新实体。
- 反例：里程碑不是版本号、不是依赖链节点、不是"阶段开始的标志"。
- 风险：`里程碑` 是中文里最容易被误读的词。文案里首次出现时必须加一句"（一个时间点标记，不是阶段门）"。

**裁决 4：权限已建模、未执行。**

- 切法：参与人有 `role`，但**今天不生效**——没有登录、没有会话、没有鉴权中间件、没有任何行为因角色而不同（`measured`：`memberRoleSchema` 的注释明写）。
- 反例：不要说"管理员可以…"、"访客只能看…"；这些行为不存在。
- 写法：文档与界面一律写"参与人角色（未启用）"。

### 4.5 AI 能力现状与术语落点

PRD 的四类 AI 动作，落到今天的能力上：

| PRD 的说法 | 今天的真实状态 | 用哪个词 |
|---|---|---|
| AI 读日程 | **已有**：`item list` / `GET /api/state` 返回全部日程项与待批改动 | 读日程 |
| AI 建任务 | **已有**：`item put --actor ai`，受 `aiWritePolicy` 约束，`manual_each` 下落为待批改动 | 建日程项（不是"建任务"——除非类型是任务） |
| AI 给建议 | **未实现**（PRD C-9 只读巡检 + 风险提示 + 周报草稿） | 建议（必须标"未实现"） |
| AI 做汇总 | **未实现**（同 C-9） | 汇总（必须标"未实现"） |
| AI 改状态/改期 | **不允许**：PRD 红线"AI 不得自行改状态、阶段、日期"；写入必须走待批链 | 不得说"AI 会自动调整" |

---

## 5. 与 PRD 能力的对应

| PRD 能力 | 术语落点 | 现状（`measured`） |
|---|---|---|
| C-1 团队维度模型（成员/负责人/角色） | 参与人 / 负责人 / 角色（未执行） | 已实现（`members[]`、`assigneeId`） |
| C-2 阶段模板（默认四阶段） | 默认四阶段 | 已实现（种子幂等） |
| C-3 看板视图 | 看板 / 阶段 / 在制品上限 | 已实现（含拖拽改阶段与 WIP 强调） |
| C-4 Agent 友好 CLI | Agent 通道 | **部分**：只有 5 条命令（workspace init / item list / item put / proposal approve / policy set） |
| C-5 Agent 身份与写审计 | 留痕 / 写入漏斗 | 已实现（`actor: ai` + `policy`） |
| C-6 健康度面板 | 度量面板 | **未实现** |
| C-7 雷达图 + 自评 | 能力项 / 自评 | **未实现** |
| C-8 统一活动流 | 活动流 | **未实现**（留痕有数据，无界面） |
| C-9 首条 AI 工作流 | 巡检 / 风险 / 周报草稿 | **未实现** |
| C-10~C-15 | 自动化规则 / MCP / 依赖 / 描述与评论 / 多人协作 / 内嵌模型 | **未实现** |

---

## 6. 写作规则（文案 / 规格 / 代码三处）

1. **一个概念一个词**：正文里出现同义词即视为缺陷，按第 3 节表改。
2. **未实现的功能不许用现在时**："面板会显示…" 错；"面板（未实现）" 对。
3. **不用内部标识符当用户词**：`stageId`、`assigneeId`、`manual_each` 只出现在开发文档；界面一律"阶段 / 负责人 / 每次都要批准"。
4. **数字说清口径**：分钟就是分钟，不换算成"点"或"小时"；"今日"必须说明按工作区时区。
5. **代码命名与术语的映射固定**：`ScheduleItem`=日程项、`Stage`=阶段、`Member`=参与人、`Proposal`=待批改动、`AuditEvent`=留痕、`FixtureNode`=视图模型（仅前端）。新增实体必须先在本文登记。

---

## 7. inferred 与未决

**标为 `inferred`（无实现或需人裁）**

1. "项目改成容器"是产品方向问题，本文只记录现状不是容器。
2. 团队日程是否需要"团队视图"独立入口（今天靠看板泳道近似）。
3. `rejected` 是补上"驳回"动作，还是从 schema 删除（今天不可达）。
4. 里程碑是否需要在时间线上有独立样式（今天与任务同渲染，只靠类型区分）。

**未决（L3，需人裁）**

1. **是否接受本文作为唯一术语源**：接受即意味着 `strings.ts`、PRD、规格三处按第 3 节改文案，工作量在文案层。
2. **"工作区"一词是否保留**：本文建议拆成"工作台 + 数据目录"，但 `import workspace` 的既有文案与 `openspec` 规格都用了"工作区"，改词要动规格文本。
3. **是否允许"里程碑"继续指时间点标记**：若不接受，需要一个新中文词（如"节点标记"），那会与"节点"的历史用法冲突。

---

## 8. 本文件不做什么

- 不改任何代码、不改 `web/app/lib/strings.ts` 的文案（只给目标词表）。
- 不新增产品概念（不引入"迭代""版本""依赖"等未实现词）。
- 不评价 PRD 的目标是否合理，只对术语与实体边界负责。
