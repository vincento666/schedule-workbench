# 流程精简方案：以 mini-harness 为参照，砍掉第二真源

date: 2026-12-16
status: **PROPOSAL — 未被人接受为规则。** 本文不改 `loop/` 任何文件，只提方案与分批落地顺序。
branch: `design/domain-and-process`（基线 `main` @ `9d51e01`）
scope: 流程与门禁；不改业务代码、不碰 `main` / `trial/*`。
证据标注：`measured` = 本次实测的仓库事实（附命令）；`inferred` = 我的推断，未被实现或记录证明。

> **结论先行（五条）**
>
> 1. **流程文字已经够简，别再改措辞。** 2026-12-15 的 `loop-align` 已把主序列对齐成 mini 的 change 序列，`loop/README.md` 只有 30 行。再压缩 `FLOW.md` / `VERIFICATION.md` 的句子，收益接近零（`measured`）。
> 2. **真正的债是四个工程事实，不是文字**：`main` 不是工作线的祖先（PR 门禁事实上不可执行）、规格双源（`specs/` 与 `openspec/` 各写一遍）、CI 少三道（e2e / lint / 流程自检）、过程产物无索引与保留期（`specs/013` 一个 change 108 个文件）。
> 3. **该删的是"第二真源"，不是步骤**：规格二选一、待办二选一、复核合并一次。步骤本身（propose → 契约复核 → 人审 → TDD → 门禁 → 独立验收 → review → Learning Gate）一条都不删。
> 4. **该增的全是可执行约束**：CI job、脚本、PR 模板、CODEOWNERS、evidence 索引。新增一份"讲规则的文档"算失败。
> 5. **唯一不许动的硬约束**：写的人不自证（builder 不写 `CURRENT.md`、不判自己 PASS；checker / reviewer / UAT 独立上下文、只读、跑真命令）。

---

## 1. 实测现状（先看数字，再看主张）

### 1.1 分支与合并地基

| 事实 | 命令 | 结果 |
|---|---|---|
| `main` 不是工作线的祖先 | `git merge-base --is-ancestor main origin/hygiene/loop-slim` | **假**（exit 1） |
| `main` 与最新工作线的差异 | `git diff --stat main origin/hygiene/loop-slim` | **110 files, +97 / −11,511** |
| 工作线领先 `main` 的提交 | `git rev-list --count main..origin/hygiene/loop-slim` | 197 |
| `trial/agent-rd` 领先 `main` | `git rev-list --count main..origin/trial/agent-rd` | 1（只有 `gates.yml`） |
| `gates.yml` 只在 `trial` 上 | `git show origin/trial/agent-rd:.github/workflows/gates.yml` | 存在；`main` 上不存在 |

**这是最贵的一条债。** 团队规范要求"每个 change 一支 → draft PR → 三端 gates → 独立验收 → 人工合并"，但 `main` 与工作线没有共同祖先，任何 change 分支开出的 PR 都会显示 110 个文件、1.1 万行删除。评审者无法从 diff 里看出"这个 change 改了什么"，PR 门禁在事实层面不可执行（`measured`）。

### 1.2 CI 实际跑了什么

`origin/trial/agent-rd:.github/workflows/gates.yml`（116 行）跑了：install → lint → typecheck（root/web/core）→ vitest → `next build`，三端矩阵。

| 缺口 | 证据 |
|---|---|
| lint 永远不执行 | 根 `package.json` 无 `lint` 脚本；CI 的 lint 步骤检测后打 `::warning` 并 `exit 0` |
| E2E 不在 CI | workflow 头部注释自陈排除：浏览器安装 + 3211 端口独占，超出 20 分钟单 job 准入 |
| 视觉基线不在 CI | `build:gate` 用 `next build` 代替（`distdir-guard` 的 `spawnSync("pnpm")` 在 Windows 不可用） |
| 流程自检不在 CI | `loop/check-loop.py`（1409 行）只在本地收口时跑 |
| 规格真源不在 CI | `openspec validate --specs` 登记为 ACTIVE verifier，但本机 `command -v openspec` 为空 → 这道门没有执行者 |

`web/e2e` 下有 54 个 spec 文件（`measured`：`ls web/e2e/*.spec.ts | wc -l`）。看板拖拽、键盘移动、a11y、本地化这些"最容易被做完但不对"的行为，目前**只在人记得跑的本地门禁里**存在。

### 1.3 读面与存档（这层其实健康）

| 类别 | 文件 | 行数 |
|---|---|---|
| 常读面 | `AGENTS.md` 1792 B、`loop/README.md` 30、`loop/FLOW.md` 135、`loop/VERIFICATION.md` 78、`loop/spec-flow.md` 154、`loop/VERIFIERS.md` 48、`loop/TODO.md` 30 | ≈ 500 行 |
| 触发读 | `loop/LESSONS.md` 424、`loop/hooks/README.md` 72、`loop/automation-spec.md` 34 | 530 |
| 永不读（存档） | `RATIONALE.md` 1807、`VERIFIERS-ARCHIVE.md` 724、`CURRENT-HISTORY.md` 472、`LESSONS-ARCHIVE.md` 246、`TODO-ARCHIVE.md` 141、`LESSONS-RETIRED.md` 23 | **3,413** |

存档不是债：它不在读面上，成本为零，而"被删文字逐字进存档"是团队规范里的一条硬规矩（删档反而违规）。**本方案不动存档**，只禁止第五、第六个存档文件出现。

### 1.4 记录面：过程 paperwork

| 观察 | 数字 |
|---|---|
| `specs/` 下 change 目录 | 17 个，其中 **4 个是纯流程 change**（`loop-align` 6 文件、`loop-harness-refactor` 15、`loop-slim` 4、`verification-hygiene` 2 = **27 文件**） |
| 单个产品 change 的证据量 | `specs/013-board-view/` **108 文件**，6 个 `evidence/` 子目录 |
| 规格双源 | `openspec/specs/` 5 个能力规格 + `openspec/changes/archive/` 16 个已归档 change，**同时**有 `specs/<id>/spec.md` 17 份 |
| 待办双源 | `loop/TODO.md` 17 行能力欠账 + `specs/*/tasks.md` + `openspec/` |
| 教训表 | `loop/LESSONS.md` Active 12 块 / 424 行，**12 块的 Class 全是 `judgment`，Executor 全是 `none`** |

最后一条自相矛盾：`AGENTS.md` 要求"可执行的必须带执行器"，而现有 Active 教训一条都没有执行器——它们实际是"给下一个 agent 看的散文"，读面成本 424 行，拦截力为零（`measured`）。

### 1.5 台账与事实不一致

`loop/TODO.md` 第 1 行仍写 "Host Hook registration — Not registered by template copy"，但仓库里 `.codex/hooks.json`、`.claude/settings.json`、`.opencode/plugins/loop-hooks.js` 三个适配文件都在（`measured`）。台账既没被删也没被更新，说明"台账无人复核"本身就是流程缺口。

---

## 2. 逐项对照：mini 怎么做 vs 本仓现状

| 维度 | mini-harness（成熟做法） | 本仓现状 | 处置 |
|---|---|---|---|
| 变更单位 | 一个里程碑一个 OpenSpec change，分支 `change/<id>` | 一个 unit 一份 `specs/<id>/`，分支 `hygiene/<主题>` 或 `trial/*` | **改**：分支名与 change 目录强制同名（N6） |
| 规格源 | 只有 `openspec/` 一处；证据在 `docs/verification/` | `specs/<id>/spec.md` 与 `openspec/` 下的 change delta + 能力规格双写 | **删一处**（D1） |
| 契约 | 一页验证契约（目标/行为/判据/坏法/不验什么） | 同款，已落地 `loop/VERIFICATION.md` | **保留** |
| 契约复核者 | 独立上下文子代理，六项检查，只给路径不给叙事 | 同款（`FLOW.md` Contract check） | **保留** |
| 实现 | TDD 红→绿，一切片一次提交，≤3 相邻 task | 同款；hook 强制 preflight | **保留** |
| 门禁 | 四道一条命令 `scripts/gates.sh`，看退出码 | 16 行命令表（`VERIFIERS.md`）+ 手工按序跑；E2E 手工 | **并成脚本**（N8 见 §6） |
| 独立验收 | 子代理只读、跑真命令、逐条映射证据；三半（mock/真实端点/UAT） | 同款 + 额外一道"交付前证据审计" | **合并**（M1） |
| 变异测试 | 里程碑收尾跑一轮，dud mutant 不算 | 同款 | **保留** |
| Learning Gate | 可执行/判断/一次性三分；可执行必须带执行器并落地 | 有分类字段，但 12/12 无执行器 | **改**：无执行器不得升 Active（D7） |
| 读量纪律 | 三份常读 + CURRENT-history 不读 + 脚本校验字节 | 同款，更细 | **保留**（本仓这块比 mini 好） |
| 文档净增 | `docs/process/` 单次净增 ≤0 | 同款（`check-loop.py` 的 growth 检查） | **保留** |
| 归档 | 归档在 change 分支上做，代码与规格一次合入 | 同款 | **保留** |
| 合并权 | 归档全绿即自动 merge + push（人只在 8 种例外停） | 人持有合并权，agent 只推分支 | **不照搬**（见 §7） |
| 脚本入口 | `gates.sh` / `new-change.sh` / `check-change.sh` / `branch-inventory.sh` | `check-loop.py` 一个巨型脚本 + 7 个 hook 脚本 | **拆**（D7 + N8） |

---

## 3. 必须保留（不可让）

保留项按"删了会立刻出事"排序，只列结论，全文在 `loop/FLOW.md` 的 Invariants 节。

| # | 保留项 | 为什么不能动 |
|---|---|---|
| K1 | **builder / checker / verifier 三分，写的人不自证** | 同一上下文里先写后审，模型会认可自己刚写的（`FLOW.md` 已写明）；这是整套流程唯一的收益来源 |
| K2 | **checker / reviewer / UAT 只读、独立上下文、跑真命令** | "没跑过"的 PASS 等于没有验收；换个提示词不算隔离 |
| K3 | **契约先于人审，人只审一页验证契约** | 这是人唯一必须读的东西；砍掉就变成 agent 自定判据 |
| K4 | **三分验收：mock / 真实端点 / UAT** | mock 全绿不算完成，是本仓与 mini 的共同底线 |
| K5 | **变异一轮 + 坏法清单** | 唯一能证明"判据钉住值而不是形状"的手段 |
| K6 | **人持有合同接受与合并权** | 团队规范 §12：agent 不合并、不 force push |
| K7 | **`CURRENT.md` 是唯一运行时指针** | 双指针是多线并行的万恶之源（本仓已有历史教训） |

可以砍的都不在这七条里；凡与这七条冲突的提议一律本方案自行否决。

---

## 4. 可以删（D 系列）

每条给：删什么 / 为什么 / 风险 / 前置条件。**没写前置条件的都是可以立刻做的。**

### D1 规格双源 → 单源（最大的一笔）

- **删什么**：`specs/<id>/spec.md` 作为"行为真源"的身份。保留 `openspec/` 为唯一行为真源；`specs/<id>/` 降级为**证据与任务账本**（`report.md` + `tasks.md` + `evidence/`）。
- **为什么**：`loop/spec-flow.md` 自己写着 "never maintain permanent dual writes"，而现状每个 change 写两遍（`openspec/changes/<id>/specs/<cap>/spec.md` 与 `specs/<id>/spec.md`）。两处真源必然漂移，且漂移后无法判定谁对。
- **风险**：① `openspec` CLI 本机未安装，`openspec validate --specs` 这道 ACTIVE 门没有执行者；单源化之后"没有门"的规格源等于没校验。② `specs/013/spec.md` 是已接受合同，按规矩不得改写。
- **前置**：先落地 N5（让 `openspec validate` 能被跑起来，或显式降级并记账）；存量 `specs/*/spec.md` 全部**冻结**（只读、不再改字），新的 change 不再产生第二份 spec。
- **回滚**：一步 revert；单源化不改任何文件内容，只改"哪个算真源"的记账。

### D2 删 `loop/automation-spec.md`（34 行）

- **删什么**：整份文件。它自陈 "It is not a scheduler and grants no authority by existing"，正文 15 个字段全是 `UNRESOLVED`，`proven_runs: 0`。
- **为什么**：文件存在被误读成"已就绪"正是它自己警告的事；L0–L3 四行定义已有一份在 `FLOW.md` 的 "Product re-entry and automation" 段。
- **风险**：将来真开自动化时少了字段清单 → 需要时从 git 历史取回（`git log -- loop/automation-spec.md`）。
- **配平**：−34 行，`FLOW.md` 不增。

### D3 拆 `loop/check-loop.py`：1409 行 → 目标 ≤350 行

- **删什么**：散文解析型检查——表格转义管道解析、fence label 索引、字段续行预算、verifier 命令可解析性、lessons 收件箱生命周期。保留四类：
  1. 常读面总字节（`ALWAYS_READ_BYTE_BUDGET`）；
  2. `CURRENT.md` 必填字段与字段预算；
  3. `TODO.md` / `LESSONS.md` 行数与块数上限；
  4. 流程文档净增非正（growth）。
- **为什么**：一个 1409 行的自制散文 linter 是第二实现，规则一改就要改解析器；它拦的东西里，真正防住事故的是"读面别膨胀"。mini 用四个小脚本各管一件事，没有一个是散文解析器。
- **风险**：被删检查覆盖的存量违规会漏。**前置**：删前对每项被删检查留一条控制证据（在删除前跑一次、证明它当初拦得住），并按"fail-on-new"处理剩余存量。
- **配平**：−1059 行代码，读面不变。

### D4 删 `loop/VERIFIERS.md` 的非注册表内容

- **删什么**：`013-board-view` 段里的 `NOT CARRIED` 行、`product-reentry` 段的散文。文件只留注册表（Status / Purpose / Command）。
- **为什么**：注册表是"跑哪些命令"，豁免与场景说明是"这一次 change 的判断"。混写的结果是一条 change 的豁免被永久登在全局表上（`test -z "$(git status --porcelain)"` 至今还挂着），后来者会照抄。
- **风险**：豁免失去可见性 → 豁免改记在对应 change 的 `report.md`，`CURRENT.md` 的 limits 里留一行指针。
- **配平**：−20 行。

### D5 删 4 个纯流程 change 目录的正文

- **删什么**：`specs/loop-align/`、`specs/loop-slim/`、`specs/verification-hygiene/`、`specs/loop-harness-refactor/` 的 `spec.md` / `tasks.md` / `report.md` 正文（27 文件）。**保留**其中的可执行证据脚本（`red-proofs.py` / `verify.py` / `measure.py`），移到 `loop/checks/` 并在收口时由 N8 的 `gates.sh` 调用。
- **为什么**：这四份的耐用内容只有"人当时裁了什么"，那是一句 ADR，不是四份 200 行的合同；而脚本是能跑的，属于门禁。
- **风险**：证据链断（"当时为何这么改"无处可查）→ 每条裁决先落 `docs/adr/NNNN-*.md` 一句话，再删正文；`specs/013` 里被引用的路径做一次全仓 grep 改写。
- **前置**：`docs/adr/` 建好（N7），且四份的裁决已落 ADR。
- **配平**：−约 900 行散文。

### D6 删 `.omx/drafts/` 的 7 份旧草稿

- **删什么**：`2026-07-23` 与 `2026-10-xx` 的 7 份 slice 草稿。
- **为什么**：`spec-flow.md` 规定 PRD 只住 `docs/prd/`，"一份 PRD 只有一份拷贝"；这 7 份是历史 re-entry 记录，结论已进 `docs/prd/` 与 `README`。
- **风险**：低。删前 grep 引用。
- **条件**：`grep -rn "\.omx/drafts" --include=*.md .` 无 live 引用。

### D7 Lessons 的"无执行器即降级"

- **删什么**：不是删文件，而是删"12 块 judgment 常驻 Active"这件事。规则：`Executor: none` 的块**不得**升 Active，只能留在收件箱（现上限 8 条）或被改写成可执行约束（测试/类型/lint/脚本）后落地。
- **为什么**：424 行 Active、12/12 无执行器 = 每次接手都读一遍、一次也拦不住。可执行的进测试，判断类的压成一句话（一进一出），其余进存档。
- **风险**：判断类经验被丢 → 逐条判：能进 `VERIFICATION.md` 已成句的在（A-05/A-08 已部分在），其余摘一句进 ADR 或存档。
- **配平**：−约 300 行。

---

## 5. 可以合并（M 系列）

### M1 三次独立复核 → 两次

- **合并什么**：契约复核（apply 前）+ 两轴 review（收口）+ 交付前证据审计（收口后）。后两者并为一次两轴 review；证据审计**只对高风险 change**触发（围栏/权限/数据格式/公开契约）。
- **为什么**：三次子代理调用看的是同一份 diff，边际收益递减；mini 的第三道本来就只在"高风险 change"加一次反方取证。
- **风险**：中低风险 change 的证据强度下降 → 用 K5（变异）与 K4（真实端点）兜底，它们不依赖子代理。
- **配平**：每次 change 少一次子代理调用。

### M2 三次人审 → 一个批次窗口

- **合并什么**：合同接受、UAT 归属、合并批准，合并到团队已有的 18:00 汇总窗口；只有"不可逆/安全/成本"才即时弹窗。
- **为什么**：团队已按"09:00 启动 / 18:00 决策"运转，逐 change 弹窗与节律冲突，且会诱导人"点通过"。
- **风险**：验收被拖到当天 18:00 → 合同里写明 TTL，超时按"保守侧不作为"处理（团队规范 §5 已定）。
- **配平**：不涉文档行数。

### M3 `loop/TODO.md` 的产品缺陷行 → 产品 backlog

- **合并什么**：17 行里至少 8 行是产品缺陷（抓取条 2px、设置写失败无内联报错、`Object.entries` 未校验、tier commit 监听未命名空间化、evidence 行缺树标签…），迁到产品 backlog；`loop/TODO.md` 只留 harness 能力欠账（hook 信任、指纹算法、evidence 保留）。
- **为什么**：现在是"流程文件里藏产品待办"，接手的人按 `CURRENT.md` 读流程，永远看不到这 8 条缺陷。
- **风险**：迁徙途中丢行 → 逐行搬、搬完在 `TODO-ARCHIVE.md` 记指针。

### M4 `loop/hooks/README.md`（72 行）→ 并入 `FLOW.md` 一段 + 脚本头注释

- **合并什么**：只留"两个 hook、三个阶段、主机注册要人验"三句进 `FLOW.md`；字段与适配细节进 `pretool.sh` 头注释。
- **为什么**：同一件事现在写在三个地方（FLOW、hooks/README、脚本注释），改一处必漏两处；而且 hooks/README 里的注册状态已经过时（见 §1.5）。
- **配平**：−72 + 6。

### M5 `FLOW.md` 与 `VERIFICATION.md` 的重复段各留一处

- **合并什么**：`FLOW.md` 的 Invariants 段与 `VERIFICATION.md` 的 "Gates, mutation and independent verification" 段有重复（"builder never approves its own completion"、"a missing verdict is not a pass"）。规则留 `FLOW.md`，验证方法留 `VERIFICATION.md`，互相只留一行指针。
- **为什么**：两处写同一规则，改一处必漏一处——这正是本仓 A-09 的教训（记录里的说法要与其树绑定）。
- **配平**：−约 15 行。

### M6 `specs/<id>/evidence/` 六个子目录 → 一个索引 + 原始文件

- **合并什么**：`report.md` 是唯一入口，`evidence/` 只放原文，不写第二份说明；保留期：change 归档后 90 天，工作树文件删除（git 历史即存档）。
- **为什么**：013 一个 change 108 文件，找一条证据要翻目录；而证据的价值在"能被指到"，不在"都在树里"。
- **风险**：删早了要 `git show` 取回 → 索引行必须带树 sha 与命令。

---

## 6. 必须新增（N 系列）

新增项一律是**可执行**的，没有一条是"再写一份规则文档"。

### N1 修复 `main` 的可合并性（最高优先，L3）

- **做什么**：让 `main` 成为工作线的祖先。二选一：① 把 `main` 以 merge 方式并入当前工作线，再让 `main` 快进到该合并点；② 新建 `develop` 作集成分支，`main` 只跟随发布。**禁止 rebase 改写历史**。
- **验收判据**：`git merge-base --is-ancestor main <任一 change 分支>` 为真；`git diff --stat main...<change>` 只含该 change 触碰的文件；PR 页面 diff ≤ 该 change 的冻结范围。
- **风险**：① 这是一次性不可逆的历史动作 → 人裁，先打 tag 备份；② 若线上保护规则以旧 sha 为准，需同步改。

### N2 CI 补齐三道

- **做什么**：① e2e job（仅 ubuntu、串行 3211、缓存 playwright 浏览器、独立 20 分钟超时）；② `python3 loop/check-loop.py --today <date>` job；③ lint 做决定：要么加一个配置（biome 一个文件 + 一条命令），要么把该步骤整段删掉。
- **验收判据**：三个 job 名出现在 PR 的 checks 里并全绿；`gates.yml` 里不再有 `::warning ... exit 0` 的假步骤。
- **风险**：e2e 进 CI 会把 flake 变成红灯 → 先用 `--repeat-each=1` 跑 10 次统计稳定度，把 flaky spec 记为 `test.fixme` 并开对应 change。

### N3 PR 模板 + CODEOWNERS + required checks

- **做什么**：把团队规范 §12 的 PR 正文要求落成 `.github/pull_request_template.md`（目标/非目标、change 列表、可执行证据、风险与回滚、不合并原因），`CODEOWNERS` 指定流程文件与 `packages/core/src/domain/` 的评审人。
- **为什么**：现在这些要求只活在团队知识库与人的记忆里，PR 里不写也没人拦。
- **验收判据**：新建 PR 自动带模板；改 `loop/*` 或 domain schema 的 PR 自动请求指定评审人。

### N4 证据索引与保留期（见 M6）

- **验收判据**：任一 change 的任一条验收项，从 `report.md` 两次点击内可到原文；`find specs/*/evidence -type f | wc -l` 对单个 change ≤ 40。

### N5 让规格真源有执行者（L3，取决于 D1 的选择）

- **做什么**：若选 `openspec` 为真源，`openspec validate --all --strict` 必须能在 CI 跑（新增一个 devDependency 与一条命令）；若选 `specs/`，则写一个 60 行脚本校验 `spec.md` 的必需小节。
- **验收判据**：CI 里存在这道门且能人为造红（故意删一个小节 → 红）。
- **风险**：新增依赖属 L3，需人裁。

### N6 一个 change 一张卡的机械校验

- **做什么**：脚本校验 `change/<id>` 分支名 == change 目录名 == PR 标题前缀；不合法则 CI 红。
- **为什么**：本仓历史分支名是 `hygiene/<主题>`，一个分支里塞了多个 change（1409 行的检查器、四份流程合同），事后无法回答"哪次提交属于哪次裁决"。
- **验收判据**：故意用不合规分支名开 PR → 红。

### N7 `docs/adr/`（决策有家）

- **做什么**：`docs/adr/NNNN-slug.md`，正文 1–3 句，编号递增，被推翻的标 `superseded`。
- **为什么**：现在流程裁决写在 `loop/RATIONALE.md`（1807 行，混着"论证 + 逐字存档 + 会话记录"），导致"找一条裁决为什么这么定"要读 1807 行。ADR 是 O(1) 查询。
- **验收判据**：本轮每一个 D/M 决策在合并前都有一条 ADR；`RATIONALE.md` 转为只追加存档。

### N8 单一门禁入口 `loop/checks/gates.sh`

- **做什么**：把 `VERIFIERS.md` 的 16 行命令表变成一条命令，按"便宜的在前"排序（typecheck → vitest → e2e → build → check-loop），任一非零即退出非零；同时调用 `loop/checks/` 下的证据脚本。
- **为什么**：手工按序跑 16 条命令必然漏；mini 的四道门禁也是 `gates.sh` 一个入口。
- **验收判据**：`bash loop/checks/gates.sh` 退出码 0；故意改坏一处 → 非零且指出哪一道。

---

## 7. 明确不照搬 mini 的三处

| 不照搬 | mini 的做法 | 本仓为什么不能照搬 |
|---|---|---|
| 自动 merge + push | 归档条件全过即自动合并进 `main` | 团队规范 §7/§12：`main` 只读、合并权在用户、agent 不 push `main`。**改法**：把"合并所需证据"自动化（N1–N4），合并动作留给人 |
| A–F 六条运行时不变量 | 围栏、日志、窗口预算等，是 harness 的产品本体 | 本仓是日程工具，其不变量是"本地文件唯一真源 / 写入必走漏斗 / 留痕只追加"，业已存在（`putItem` 漏斗 + `audit/`）。再抄一份 A–F 会变成第二套教条 |
| 阶段进入六问（grill） | 每个里程碑 propose 前答六问，人给答案 | 本仓已有 PRD + 合同 + 验证契约三层，六问与之重叠；每多一层人审，M2 的"批次窗口"就被抵消 |

---

## 8. 落地顺序

原则：**先修地基（能评审），再补门禁（能拦住），最后删（能变薄）**。删永远排在"有替代"之后。

| 步 | 做什么 | 依赖 | 验收判据 | 停放点（需人裁） |
|---|---|---|---|---|
| **S0** | 流程文字冻结：`loop/*.md` 只许删/并，不许新增规则句 | 无 | 连续两个 change 对 `loop/*.md` 的净增 ≤0（`git log --numstat`） | 无（L0 自决） |
| **S1** | N1 修 `main` 祖先 + N3 PR 模板/CODEOWNERS | S0 | `git merge-base --is-ancestor main <change 分支>` 真；PR diff 只含该 change 文件；新 PR 自动带模板 | **L3**：历史动作 + 分支保护设置 |
| **S2** | N2 CI 三道 + N8 `gates.sh` | S1（PR 门禁可读才谈得上 required checks） | 三个新 job 首次跑绿并可设为 required；`bash loop/checks/gates.sh` 退出 0 | **L3**：是否引入 lint 配置（新增依赖） |
| **S3** | D1 + N5 规格单源 | S2（真源校验必须先有执行者） | 新 change 不再产生第二份 `spec.md`；`openspec validate`（或替代脚本）能造红 | **L3**：单源选哪边 + 是否加依赖 |
| **S4** | D2/D3/D4/D5/M3/M4/M5/M6 + D6 | S3（引用改写要先落） | `loop/` 读面字节下降 ≥15%；`check-loop.py` ≤350 行且四类检查仍能造红；`docs/process/` 净增 ≤0 | 无（L0/L1），除 D5 的目录删除 |
| **S5** | D7 Lessons 降级 + N7 ADR 记账 | S4 | Active 块数 ≤6 且每块有执行器或一句话；本轮每个决策有 ADR | **L1**：判断类教训的取舍 |
| **S6** | 复盘：按新流程跑一个真实 change（建议 PRD 的 T3 首条 AI 工作流） | S1–S5 | 该 change 全程不出现"第二真源"、不出现假的 CI 步骤、evidence 可两次点击定位 | 无 |

### 8.1 依赖关系（谁阻塞谁）

```
S0 ──> S1 ──> S2 ──> S3 ──> S4 ──> S5 ──> S6
                     └──> N4(证据索引) 可与 S4 并行
N7(ADR) 与 S3 并行，但必须先于 D5
```

- **可并行**：N4 与 S4；N7 与 S3。
- **必须串行**：S1 → S2（PR 门禁不可读时，required checks 保护的是看不见的 diff）。
- **阻塞等待**：N5（规格校验的依赖决策）会阻塞 S3 全部动作。

### 8.2 每步的共同判据

每一步都用同一句话验收：**"这一步做完，下一个人能不能用一条命令或一次点击，自己看出它对不对。"** 看不出来的步骤不算做完。

### 8.3 本文件自己的成本与配平

本文是 proposal，不是规则，因此不占 `docs/process/` 的常驻读面（无人要求不读）。它必须**自我配平**：S4 落地时，D2/D4/M4/M5 删掉的散文（约 130 行在读面上）与本文（约 340 行，落在读面外）不构成净增；若 S5 之后再无人引用本文，按 D5 的处理方式归档进 git 历史。

---

## 9. 风险与回滚

| 风险 | 触发信号 | 回滚 |
|---|---|---|
| N1 的历史动作出错 | `main` 与工作线关系异常、PR diff 仍巨大 | 用打好的 tag 恢复 `main`；不改写历史，只回退引用 |
| e2e 进 CI 后长期红 | 连续 3 次红灯来自同一 spec | 该 spec 标 `test.fixme` 并开 change；不降 required checks |
| 删检查后漏掉真实违规 | 复盘发现本可拦住的事故 | `git revert` 单个删除提交；控制证据已留档 |
| 单源化后找不到历史规格 | 有人问"当时为什么这么定" | `git log -- specs/<id>/spec.md`；ADR 已有摘要 |
| Lessons 降级丢失判断经验 | 同一类错误重复出现两次 | 从存档取回单块，改写成可执行约束后再升 Active |

---

## 10. 未决项（需人裁，按 L3 上报）

1. **N1 走哪条路**：`main` 并入工作线（快、但把历史一次性对齐）还是新建 `develop`（稳、但要改团队规范里"试运行分支"的定义）。
2. **规格单源选哪边**：`openspec`（与 mini 一致，但要装 CLI 进 CI）还是 `specs/<id>/`（git 原生、已验证可跑，但能力真相层要新造）。
3. **是否允许引入 lint**（biome 一个配置文件）：团队规范把"新增运行时依赖"列为 L3，devDependency 是否需要同样裁决。
4. **D5 是否删纯流程 change 目录正文**：证据脚本移走、散文进 ADR 之后，删除是否仍违反"记录只增不改"。
5. **e2e 进 CI 的预算**：54 个 spec 串行的时长上限（20 / 30 / 分片）由谁定。

---

## 11. 这份方案不做什么

- 不改 `loop/FLOW.md` / `VERIFICATION.md` / `spec-flow.md` 的任何句子（措辞已够简，见 §1.3）。
- 不动任何存档文件（`RATIONALE.md` 等 3,413 行）。
- 不做 `main` / `trial/*` 的任何写操作，不改业务代码。
- 不引入新的流程角色、不新增流程文档类型（ADR 是记录，不是流程）、不做多模型评审团。
