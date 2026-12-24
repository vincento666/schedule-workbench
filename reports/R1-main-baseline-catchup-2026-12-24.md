# schedule-workbench 只读盘点（R1）与「main 基线追平 PR」方案

- 日期：2026-12-24 23:25–23:30 CST
- 仓库：`vincento666/schedule-workbench`（以 team 注册为准）
- 角色：调研分析师（只读）
- 只读声明：未修改任何受版本控制文件、未建/切分支、未 commit、未 push、未开/改/关 PR、未合并。比对使用 `/tmp/sw-inspect` 完整 bare 克隆（`git clone --bare --no-single-branch`）与 `gh` 只读 API；本地工作区 `/workspace/schedule-workbench-052e2e59` 仍是 `main@9d51e01` 的浅克隆（`.git/shallow` 仅 9d51e01），工作树原为干净。本报告文件是唯一新增的未跟踪文件（位于 `reports/`，未 add）。
- 证据级别：`measured` = 本次命令/API 实跑得到；`inferred` = 由实测推导、未直接验证；`guess` = 需人复核的猜测。

---

## 0. 结论先行

1. **`main` 与 `trial/agent-rd` 的实测 head**：`main = 9d51e01f2a2b02fd5ef9edab4fc0f6e360f8a87f`（与团队知识一致）；`trial/agent-rd = 7b4c6dea6960b1850bcae1c904266dcbe2bb9fc3`，**不是**团队知识记录的 `a032e75`——`a032e75` 是它的父提交，trial 在 2026-12-21 多了一个提交 `7b4c6de`（只新增一份 PR 正文草稿文件）。`measured`
2. **`main..trial/agent-rd` 只有 2 个提交、2 个文件、+230 行**：`a032e75`（`.github/workflows/gates.yml`，+116）与 `7b4c6de`（`artifacts/pr/trial-agent-rd-to-main-pr-body.md`，+114）。`main` 是 trial 的祖先（反向 `trial..main` 为 0 个提交）。`measured`
3. **两项内容都还没落到 `main`**：`main` 上无 `.github/` 目录（0 个 workflow、0 个 PR 模板），也无 `artifacts/pr/`。`a032e75` 的 gates.yml 内容同时存在于 PR #1、`integration/main-baseline-catchup`、PR #5 的临时分支，但全部未合并。`measured`
4. **当前 4 个 open PR 全是 draft，且没有任何一个能直接解掉「main 基线追平」**：#1 gates.yml（base main，Windows 红）、#2 PR 模板（base main，无 check）、#3/#4 跨平台测试修复（#4 堆叠在 #3 上，均无 check）。#5 是已关闭的 `[DO NOT MERGE]` 临时验证 PR，但它验证的那棵树 `724dfdd` **三端 gates 实测全绿**。`measured`
5. **关键陷阱：直接把 `trial/agent-rd` 或 `integration/main-baseline-catchup` 原样开 PR 合入 main，`gates (windows-latest)` 会红**——实测 `7b4c6de`、`a032e75`、PR #1 的 `399c598` 三次 run 都是 ubuntu/macos 绿、windows 红（6 个测试文件、8 个用例失败）。必须同时带上 PR #3/#4 的 8 个测试文件修复，才能满足团队规范 §12「三端 gates 全绿」。`measured`
6. **推荐方案**：新建干净分支 `change/s1-baseline-catchup`（自 `main@9d51e01`），包含 3 个提交：`a032e75`（gates.yml）+ `fddc913`（4 个测试文件）+ `ca1989c`（4 个测试文件）。合并后树哈希 `b2e83dde0ae15c3bca8a568ec8b7839aae712d12` 与已验证全绿的 PR #5 树 `724dfdd` **逐字节相同**；diff 为 9 文件 / +227 −32（259 改动行 ≤ 400、9 文件 ≤ 20，满足 §13 体积硬约束）。`measured`（树/行数）+ `inferred`（新分支自身 CI 需推送后实测）
7. **不建议原样使用现有两条候选**：
   - `trial/agent-rd@7b4c6de`：windows 红 + 带入过期元文件 `artifacts/pr/trial-agent-rd-to-main-pr-body.md`（其正文称「trial = main + 1 提交」「无推送凭据」「三端 gates 未运行」，均与现状不符）。`measured`
   - `integration/main-baseline-catchup@0bb7e5f`：windows 红；且其 `6294268` 合并提交是**内容零增益**（tree 与 main 完全相同 `5ceaef8`），其提交说明声称「main 是单根 squash、与 hygiene 无共同祖先」在完整历史下不成立——实测 `main` 有 203 个提交，`17c1a24`（hygiene/loop-slim）与 `ba7d357`（hygiene/loop-compound-refactor）都是 main 的祖先。`measured`
8. **人工确认点集中在 6 项**：PR 范围（3 提交 vs 仅 gates）、分支取舍、过期元文件处置、PR #1/#3/#4 的关闭/替代、合并策略（squash/merge/rebase，S1 的 L3-4）、合并后是否立即开启分支保护（当前 main 与 trial 均未保护，API 返回 404）。详见 §3.4。`measured`（现状）/ `inferred`（影响）

---

## 1. 远端实际状态（实测）

### 1.1 关键 ref

| ref | head sha | 提交日期 | 与 main 关系 | 说明 | 级别 |
|---|---|---|---|---|---|
| `main` | `9d51e01f2a2b02fd5ef9edab4fc0f6e360f8a87f` | 2026-12-16 17:54 +0800 | — | 203 个可达提交；`233705f`（+3 份 docs/prd）与 `0867360`（远端 initial commit）的合并 | measured |
| `trial/agent-rd` | `7b4c6dea6960b1850bcae1c904266dcbe2bb9fc3` | 2026-12-21 18:16 +0800 | main 是祖先（`main..trial` = 2，`trial..main` = 0） | `a032e75` → `7b4c6de` | measured |
| `integration/main-baseline-catchup` | `0bb7e5ff629534c8e4b83e8ae54872df4334b5c9` | 2026-12-16 23:58 +0800 | main 是祖先（`main..` = 2） | `6294268`（合并 `17c1a24` + `9d51e01`，tree=`5ceaef8`=main tree）→ `0bb7e5f`（合并 `a032e75`，tree=`d67a44d`=main+gates.yml） | measured |
| `change/s1-c1-gates`（PR #1） | `399c5989b5340878177db8e5feedea3a471f95d9` | 2026-12-17 17:17 +0800 | main 是祖先（1 提交） | tree=`d67a44d`，与 `a032e75`、`0bb7e5f` 逐字节同树 | measured |
| `change/s1-c2-pr-template`（PR #2） | `b541b561d8541f07821c2f04c5c2c66189f83706` | 2026-12-17 17:17 +0800 | main 是祖先（1 提交） | `.github/pull_request_template.md` +44 | measured |
| `change/s2-win-posix-tests`（PR #3） | `fddc91377ef55f3c889a581c63328bb9a518a910` | 2026-12-18 09:11 +0800 | main 是祖先（1 提交） | 4 个测试文件 +78 −26 | measured |
| `change/s2-win-posix-tests-2`（PR #4） | `ca1989cdb97949c4b757e9980f7436e90498d902` | 2026-12-18 15:22 +0800 | main 是祖先（2 提交，堆叠在 #3 上） | 再 4 个测试文件 +33 −6 | measured |
| `design/domain-and-process` | `9ae81513709433f6ad12b96b6bf17bd2f2269f31` | 2026-12-16 23:54 +0800 | main 是祖先（1 提交） | 3 份设计文档 +995，无 PR | measured |
| `design/s1-change-plan` | `aeedd721aab7a5a6d08bff8755365cf40a583474` | 2026-12-17 11:00 +0800 | main 是祖先（1 提交） | `docs/process/s1-change-plan.md` +309，无 PR | measured |
| `hygiene/loop-slim` | `17c1a2402734b86ed924f00fab617d70f76e079d` | 2026-12-15 10:15 +0800 | **是 main 的祖先** | 已被 `a577b8f` 合入 main | measured |
| `hygiene/loop-compound-refactor` | `ba7d3579752085cf2fb113bb672be64f39a67de7` | 2026-12-13 19:37 +0800 | **是 main 的祖先** | 已被 `d939d73` 合入 main | measured |
| `prototype/picker-lab-005` | `398fa76cf43a98d5b76498490b8f9bd92f58f054` | 2026-08-29 22:40 +0800 | 与 main 共同祖先 `f7413a4`，非祖先 | 自述 throwaway，未合入 | measured |
| `trae/agent-37514abf11494a26` | `25160b1df9f4843bace6634b59bedf1acba7e6c9` | 2026-12-19 13:01 +0800 | main 是祖先（1 提交） | `slim-plan-2026-12-19.md` +197，无 PR | measured |
| `trae/agent-ce582dd3fb8ef943` | `ccad2a6dfbb6bdcbf2a534e2528cb083f09f7a07` | 2026-12-17 09:09 +0800 | main 是祖先（1 提交） | `artifacts/s1-change-plan/s1-plan.md` +309，无 PR | measured |
| 其余 7 支 `trae/agent-*` | 均为 `9d51e01` | — | 等于 main | 空壳指针 | measured |

- 远端共 **24 支 heads**（`git ls-remote --heads origin` / `gh api .../branches`）。`measured`
- 远端 **0 个 tag**。`measured`

### 1.2 Open PR 列表（`gh pr list --state open`）

| # | 标题 | base ← head | head sha | 状态 | checks（实测） |
|---|---|---|---|---|---|
| 1 | `ci(gates): bring the S0 three-OS gate workflow onto main` | `main` ← `change/s1-c1-gates` | `399c598` | OPEN / draft / mergeable | ubuntu SUCCESS、macos SUCCESS、**windows FAILURE**（run `50246407337`） |
| 2 | `docs(pr): add the five-section pull request template` | `main` ← `change/s1-c2-pr-template` | `b541b56` | OPEN / draft / mergeable | 无 checks |
| 3 | `test(harness): make the POSIX-only gate tests cross-platform` | `main` ← `change/s2-win-posix-tests` | `fddc913` | OPEN / draft / mergeable | 无 checks |
| 4 | `test(harness): make the remaining four gate tests cross-platform` | `change/s2-win-posix-tests` ← `change/s2-win-posix-tests-2` | `ca1989c` | OPEN / draft / mergeable | 无 checks（堆叠在 #3 上） |

- 已关闭：#5 `[DO NOT MERGE] verify(win): temporary three-OS gates run for the Windows test fix`，base `main` ← `verify/win-gates-temp`，head `724dfdd`，2026-12-18 关闭；该分支已从远端删除（`ls-remote` 无此 head，但 `refs/pull/5/head` 仍可取到）。`measured`
- **没有任何 open PR 的 head 是 `trial/agent-rd` 或 `integration/main-baseline-catchup`**。`measured`

### 1.3 CI 运行与门禁结论（`gh run list` + job 日志）

| run id | 事件 / head | 时间 | 结论 | 关键读数 |
|---|---|---|---|---|
| `49770928448` | push `trial/agent-rd@a032e75` | 2026-12-16 | failure | ubuntu/macos success；windows test 失败：Test Files 6 failed / 32 passed (38) |
| `50246407337` | pull_request `change/s1-c1-gates@399c598`（PR #1） | 2026-12-18 | failure | ubuntu/macos success；windows test 失败：Test Files 6 failed / 32 passed (38) |
| `50247922472` | pull_request `verify/win-gates-temp@724dfdd`（PR #5） | 2026-12-18 | **success** | 三端全绿；windows：Test Files 38 passed (38)，Tests 260 passed (260) |
| `50778469589` | push `trial/agent-rd@7b4c6de` | 2026-12-21 | failure | ubuntu/macos success；windows test 失败：Test Files 6 failed / 32 passed (38)，Tests 8 failed / 250 passed / 2 skipped (260) |

`7b4c6de` 在 windows 上的 8 个失败用例（job `156698460769` 日志实测）：
- `tests/harness/team-dimension-not-enforced.test.ts`：`012.1 the negative scan covers every product source root`
- `tests/harness/board-move-truth-layer.test.ts`：`013.2 no existing requirement block was weakened or deleted`
- `tests/harness/board-move-write-paths.test.ts`：4 个（write-path scan / putItem funnel / items directory / item HTTP surface）
- `tests/harness/e2e-distdir-restore.test.ts`：`the guard CLI rejects an unknown mode`（expected 1 to be 2）
- `tests/harness/team-dimension-truth-layer.test.ts`：`012.1 no existing scenario was weakened or deleted`
- `tests/harness/e2e-artifact-write-isolation.test.ts`：文件级失败 `spawnSync pnpm ENOENT`（Windows 无 `pnpm` 可执行名）

这些正是 PR #3（`fddc913`）与 PR #4（`ca1989c`）修复的 8 个测试文件；PR #5 把 gates.yml + 这 8 个文件合在一棵树上后三端全绿。`measured`

### 1.4 分支保护 / 仓库设置

- `GET /repos/.../branches/main/protection` → **404 Branch not protected**；`trial/agent-rd` 同样 404。`rulesets` 为 `[]`。`measured`
- `allow_merge_commit=true`、`allow_squash_merge=true`、`allow_rebase_merge=true`、`delete_branch_on_merge=false`。`measured`
- Actions 已启用（`enabled=true`，`allowed_actions=all`）。`measured`
- 当前环境 `gh` 已登录 `vincento666`（admin 权限；token 不在此记录），与 trial 上元文件所述「无推送凭据」不符。`measured`

### 1.5 与团队知识 / 既有文档的差异（需修正）

| 项 | 既有记录 | 本次实测 | 级别 |
|---|---|---|---|
| `trial/agent-rd` head | `a032e75` | `7b4c6de`（`a032e75` 的下一提交，只加 PR 正文草稿） | measured |
| `main` 历史形态 | S1 计划 §0 / `6294268` 提交说明称「单根 squash、483 文件」「与 hygiene 无共同祖先」 | `main` 有 203 个提交；`17c1a24` 与 `ba7d357` 均为 main 祖先；`9d51e01` 的第一父是 `233705f`，其父为 `e56c87b` | measured |
| `hygiene/loop-slim` 相对 main | 无共同祖先、110 文件 / +97 −11511 | 是 main 的祖先；`git diff 17c1a24 main` = 110 文件 / +11511 −97（方向相反） | measured |
| `prototype/picker-lab-005` | 无共同祖先 | 与 main 有共同祖先 `f7413a4`，但未合入 | measured |
| 推送凭据 | trial 元文件称无凭据、`gh` 未登录 | 本环境 `gh` 已登录 `vincento666`（admin） | measured |
| PR #1–#4 状态 | 与 slim-plan 2026-12-19 一致（全 open draft） | 2026-12-24 仍全 open draft；新增 run `50778469589`（trial 红） | measured |

> 推断：`6294268` 的「单根 squash / 无共同祖先」很可能是当时在浅克隆（depth=1）里测量导致的误判；在完整克隆与 GitHub API 下均不成立。`inferred`

---

## 2. `main..trial/agent-rd` 提交与文件差异（按 change 归组）

### 2.1 提交清单（`git log --oneline main..trial/agent-rd`，共 2 条）

| # | 提交 | 作者 / 日期 | 标题 | 改动文件 | 行数 | 归组 change | main 状态 |
|---|---|---|---|---|---|---|---|
| 1 | `a032e75150064612d06056d2bf127927180898ed` | trae-agent / 2026-12-16 18:05 +0800 | `ci: add gates workflow (install/lint/typecheck/test/build on three OS)` | A `.github/workflows/gates.yml` | +116 | S0 / S1-C1 三端门禁 | **待追平**（main 无 `.github/`） |
| 2 | `7b4c6dea6960b1850bcae1c904266dcbe2bb9fc3` | traeagent / 2026-12-21 18:16 +0800 | `feat: update workspace` | A `artifacts/pr/trial-agent-rd-to-main-pr-body.md` | +114 | PR 元数据（trial→main 草稿正文） | **待追平**（但不建议进代码 PR） |

### 2.2 文件差异（`git diff --stat main trial/agent-rd`）

```
 .github/workflows/gates.yml                    | 116 +++++++++++++++++++++++++
 artifacts/pr/trial-agent-rd-to-main-pr-body.md | 114 ++++++++++++++++++++++++
 2 files changed, 230 insertions(+)
```

- `git diff --name-status main trial/agent-rd` → 两行均为 `A`。`measured`
- `a032e75` 的 gates.yml：blob `33aa50a903aa7d94d68c16eb98e9855dfafa89ec`，sha256 `d7cf145fff323c67fda0ef3bf67db30199b6475147196923727b6dc66e9b772a`；与 `399c598`（PR #1）、`0bb7e5f`（integration）、`724dfdd`（PR #5）逐字节相同（`git diff` 为空）。`measured`
- `7b4c6de` 的元文件：sha256 `dbd4205acdb68191effac6c266a02c70bc9e77cd261cfc8e8cdf66d306d7aa4a`；内容为一份五段式 PR 正文草稿，但已过期（见 §2.5）。`measured`

### 2.3 按 change 归组：已落地 / 待追平

**A. `main..trial` 范围内**

| change | 提交 | 文件 | 行数 | 已落地 main？ | 待追平？ | 说明 |
|---|---|---|---|---|---|---|
| S0 / S1-C1：三端 gates workflow | `a032e75` | `.github/workflows/gates.yml` | +116 | 否 | 是 | 内容同 PR #1 / integration / PR #5；三处未合并 |
| PR 正文草稿（元数据） | `7b4c6de` | `artifacts/pr/trial-agent-rd-to-main-pr-body.md` | +114 | 否 | 是（建议排除） | 草稿过期，见 §2.5 |

**B. 已落地在 `main` 的内容（不在 `main..trial`）**

- `9d51e01` 合并了 `233705f`（仅新增 `docs/prd/` 3 文件 / +640）与 `0867360`（远端 initial：`README.md`、`.gitignore`、`docs/architecture/README.md`）。`measured`
- `main` 的 203 个提交包含完整本地历史：`hygiene/loop-slim@17c1a24`、`hygiene/loop-compound-refactor@ba7d357`、unit 013.2（`dc39d13`）等。`measured`
- 7 支 `trae/agent-*` 空壳分支等于 `main`，无额外内容。`measured`

**C. 周边未落地 change（不在 `main..trial`，但与追平 PR 的组合直接相关）**

| change | 分支 / PR | 提交 | 文件 / 行数 | 状态 | 说明 |
|---|---|---|---|---|---|
| S1-C2：PR 模板 | `change/s1-c2-pr-template` / PR #2 | `b541b56` | `.github/pull_request_template.md` +44 | OPEN draft，无 check | 独立，可单独走 |
| S2：POSIX 测试跨平台（第一批） | `change/s2-win-posix-tests` / PR #3 | `fddc913` | 4 文件 +78 −26 | OPEN draft，无 check | 修复 windows 6 个失败文件中的 4 个 |
| S2：剩余 4 个测试跨平台（第二批） | `change/s2-win-posix-tests-2` / PR #4 | `ca1989c` | 4 文件 +33 −6 | OPEN draft，无 check；base 是 #3 | 堆叠在 #3 上，合计 8 文件 +111 −32 |
| 设计文档 | `design/domain-and-process` | `9ae8151` | 3 文件 +995 | 无 PR | `PROPOSAL` 状态（S1 计划 L3-1） |
| S1 change 计划 | `design/s1-change-plan` | `aeedd72` | `docs/process/s1-change-plan.md` +309 | 无 PR | 与 `ccad2a6` 内容相同（路径不同） |
| 减负体检 | `trae/agent-37514abf11494a26` | `25160b1` | `slim-plan-2026-12-19.md` +197 | 无 PR | 含 P1 推荐（与本次结论一致） |
| S1 计划 artifact | `trae/agent-ce582dd3fb8ef943` | `ccad2a6` | `artifacts/s1-change-plan/s1-plan.md` +309 | 无 PR | 同上 |

### 2.4 候选 head 对比（决定「追平 PR」用哪棵树）

| 候选 head | 相对 main 的提交 | 文件 / 行数 | gates | 测试修复 | 元文件 | 三端 gates 实测 | 结论 |
|---|---|---|---|---|---|---|---|
| `trial/agent-rd@7b4c6de` | `a032e75`、`7b4c6de`（2） | 2 文件 +230 | 有 | 无 | 有 | run `50778469589`：**windows 红**（6 文件 / 8 用例） | 不推荐原样合 |
| `integration/main-baseline-catchup@0bb7e5f` | `6294268`、`0bb7e5f`（2） | 1 文件 +116 | 有 | 无 | 无 | 无自身 run；tree 同 `a032e75`（红） | 不推荐：含无意义 merge `6294268`，windows 红 |
| `change/s1-c1-gates@399c598`（PR #1） | `399c598`（1） | 1 文件 +116 | 有 | 无 | 无 | run `50246407337`：**windows 红** | 不推荐单独合；被新 PR 替代 |
| `verify/win-gates-temp@724dfdd`（PR #5） | `fddc913`、`ca1989c`、`724dfdd`（3） | 9 文件 +227 −32 | 有 | 有 | 无 | run `50247922472`：**三端全绿**（38 文件 / 260 用例） | 内容正确，但提交信息/PR 是临时标记，建议重建干净分支同树 |
| **推荐新分支** `change/s1-baseline-catchup` | `a032e75` + cherry-pick `fddc913`、`ca1989c`（3） | 9 文件 +227 −32 | 有 | 有 | 无 | 未跑（需推送后实测）；树与 `724dfdd` 相同 `b2e83dd` | **推荐** |

- 树等价性实测：`git merge-tree --write-tree ca1989c a032e75` 输出 `b2e83dde0ae15c3bca8a568ec8b7839aae712d12`，与 `724dfdd^{tree}` 完全相同。`measured`
- 体积：`git diff --shortstat main...724dfdd` → `9 files changed, 227 insertions(+), 32 deletions(-)`；满足 §13「单 PR ≤400 改动行且 ≤20 文件」。`measured`
- 分文件行数（`724dfdd` 相对 main）：gates.yml +116；`e2e-artifact-write-isolation` +11 −1；`e2e-distdir-restore` +23 −24；`build-failure-preload.cjs` +23；`schedule-cli-wrapper` +21 −1；`board-move-truth-layer` +12 −2；`board-move-write-paths` +5 −1；`team-dimension-not-enforced` +4 −1；`team-dimension-truth-layer` +12 −2。`measured`

### 2.5 过期元文件的具体问题（`7b4c6de`）

`artifacts/pr/trial-agent-rd-to-main-pr-body.md` 是 trial→main 的 umbrella PR 正文草稿，但以下断言已与实测冲突：`measured`（逐条比对）

1. 称 `git log main..origin/trial/agent-rd` 只有 `a032e75`（1 提交）——实际 2 提交（多了 `7b4c6de` 自己）。
2. 称 `main` 相对 trial 仅 1 文件 / +116 行——实际 2 文件 / +230 行。
3. 称本环境无 `GH_TOKEN`、`gh` 未登录、push 退出 128——当前 `gh` 已登录 `vincento666`（admin），且 `7b4c6de` 本身已推到远端。
4. 称三端 gates「未运行」——实际已运行 4 次（含 `7b4c6de` 的失败 run `50778469589`）。

结论：该文件不应作为新 PR 的正文来源，也不建议随代码 PR 合入 main；PR 正文应重写。`inferred`（基于上述 measured 冲突）

---

## 3. 「main 基线追平 PR」方案

### 3.1 推荐方案（首选）

- **分支名**：`change/s1-baseline-catchup`（新分支，自 `main@9d51e01` 切出；符合 S1 计划 G-10 的 `change/s1-<slug>` 口径）。备选：`integration/main-baseline-catchup-v2`（若团队助理要求保留 integration 命名空间）。
- **包含的提交**（3 个，顺序建议如下）：
  1. `a032e75` —— `ci: add gates workflow (install/lint/typecheck/test/build on three OS)`（`.github/workflows/gates.yml` +116）。做法：`git switch -c change/s1-baseline-catchup a032e75`，可保留该提交原 SHA。
  2. `fddc913` 的 cherry-pick —— `test(harness): make the POSIX-only gate tests cross-platform`（4 文件 +78 −26）。cherry-pick 后 SHA 会变（committer 元数据），内容不变。
  3. `ca1989c` 的 cherry-pick —— `test(harness): make the remaining four gate tests cross-platform`（4 文件 +33 −6）。同样为新 SHA。
  - 合并结果树 = `b2e83dde0ae15c3bca8a568ec8b7839aae712d12`（= 已验证全绿的 `724dfdd` 树）。`measured`（树等价）/ `inferred`（新提交 SHA 由本地环境决定）
  - 备选构造：从 `ca1989c` 切分支并 `git merge --no-ff a032e75`，可保留三个原 SHA，但会多一个 merge commit；或直接用 `724dfdd` 作 head，但其提交信息是 `ci(verify): temporary...`，不建议原样交付。
- **明确不包含**：`7b4c6de`（过期元文件）、`b541b56`（PR 模板，独立 PR #2）、设计文档/计划文档、任何产品代码。
- **规模**：9 文件 / +227 −32（259 改动行），1 个逻辑目标「让 main 拥有三端可绿的门禁基线」。`measured`

**为什么这样组合**（每条都有实测支撑）：

- 只带 `gates.yml`（PR #1 / integration / 字面 `main..trial` 去掉元文件）→ `gates (windows-latest)` 必红：实测 `a032e75`（run `49770928448`）与 `399c598`（run `50246407337`）都是 6 文件 / 8 用例失败。
- 只带测试修复（PR #3/#4）→ 分支上没有 `gates.yml`，PR 不产生任何 check（实测 `checks: []`），无法满足 §12。
- 两者合并到同一棵树（PR #5 实测）→ 三端全绿（run `50247922472`，windows 38 文件 / 260 用例全过），且 check 名在 PR 自身 merge ref 上出现，满足分支保护勾选前置（S1-C5 依赖 C1）。`measured`
- 不整支合并 trial：团队规范 §12 明确「trial 的 PR 仅作 umbrella，最终按 change 拆分合并，不整支合入」；本方案是一支可独立评审的 change PR，且不夹带过期元文件。`inferred`（规范解读）

### 3.2 备选方案与取舍

| 方案 | 内容 | 优点 | 缺点 / 风险 | 建议 |
|---|---|---|---|---|
| A（推荐） | 新分支 3 提交：gates + 两批测试修复 | 三端可绿（同已验证树）；体积合规；一支 PR 解死锁；不夹带元文件 | 把 S1-C1 与 S2 两项 change 合在一支 PR，需人确认是否接受「一个目标」口径 | **首选** |
| B（字面追平） | `trial/agent-rd@7b4c6de` → main，2 提交 2 文件 | 严格等于 `main..trial` | windows 红，不满足 §12；带入过期元文件；与 PR #1 重复 | 不建议 |
| C（复用现有 integration 分支） | `integration/main-baseline-catchup@0bb7e5f` → main | 分支已存在、已推送 | windows 红；`6294268` 是无内容增益的合并；提交说明与事实不符 | 不建议原样用 |
| D（严格 trial 先行，两段式） | 把 `fddc913`+`ca1989c` cherry-pick 到 `trial/agent-rd@7b4c6de` 之上 → trial 先绿 → 再 `trial → main` | 符合「trial 先行」；保留 trial 作为集成分支 | 多一轮 CI；`trial → main` 仍会带 `7b4c6de` 元文件；trial 会被额外提交推进 | 备选，需人裁 |
| E（拆成两支 PR） | 先 PR gates（仍红）→ 再 PR 测试修复 | 单 change 单 PR | 第一步必红、无法合入；形成死锁 | 不可行 |

### 3.3 PR 标题与正文要点（五段式，按团队规范 §12）

**建议标题**：`ci(gates): catch main up to the trial baseline — three-OS gates + cross-platform gate tests`
（备选：`ci(gates): land the three-OS gates workflow and Windows gate test fixes on main`）

**正文要点**

1. **目标 / 非目标**
   - 目标：让 `main` 获得唯一的 CI 定义 `.github/workflows/gates.yml`（固定产出 `gates (ubuntu-latest)` / `gates (windows-latest)` / `gates (macos-latest)` 三个 check 名），并同时落地 8 个测试文件的跨平台修复，使三端 gates 在 main 上可绿；为 S1-C5 分支保护/required checks 提供可勾选对象。
   - 非目标：不改 `gates.yml` 一个字（逐字沿用 `a032e75`，sha256 `d7cf145f…`）；不接 Playwright E2E、不改 lint 空转策略、不跑 `check-loop.py`（N2 归 S2）；不动产品代码（`web/`、`packages/`、`src/` 零改动）；不含 PR 模板（PR #2）、不含 CODEOWNERS、不含 `artifacts/pr/` 元文件；不合并、不 force push、不改写历史。
2. **change 列表**
   - S1-C1：`a032e75`，`.github/workflows/gates.yml` +116。
   - S2 前置（测试跨平台）：`fddc913` + `ca1989c`（cherry-pick 后为新 SHA），8 个测试文件 +111 −32。
   - 合计 9 文件 / +227 −32；tree `b2e83dd` = PR #5 已验证树 `724dfdd`。
   - 说明：PR #1（gates，重复）、PR #3/#4（测试修复，已并入）由本 PR 替代，合并后由人关闭；PR #2 独立保留。
3. **可执行证据**（measured，命令原样）
   - `git merge-base --is-ancestor main HEAD` → 0（main 是祖先）
   - `git log --oneline main..HEAD` → 3 个提交
   - `git diff --shortstat main...HEAD` → `9 files changed, 227 insertions(+), 32 deletions(-)`
   - `git rev-parse HEAD^{tree}` → `b2e83dde0ae15c3bca8a568ec8b7839aae712d12`（与 `724dfdd^{tree}` 相同）
   - `git show HEAD:.github/workflows/gates.yml | sha256sum` → `d7cf145fff323c67fda0ef3bf67db30199b6475147196923727b6dc66e9b772a`
   - 对照证据：PR #5 run `50247922472` 三端全绿（windows：38 文件 / 260 用例）；`a032e75` run `49770928448`、PR #1 run `50246407337`、trial `7b4c6de` run `50778469589` 均 windows 红（6 文件 / 8 用例）——证明「只带 gates 不够，必须带测试修复」
   - 未验证项（如实标注 `inferred`）：本新分支自身的推送后 CI 结果；独立验收尚未进行
4. **风险与回滚**
   - 风险 1：合并后 `gates` 仍红（若新分支树与 `724dfdd` 不一致、或 lockfile/依赖漂移）。触发信号：PR 上 `gates (windows-latest)` 在 test 步骤失败。
   - 风险 2：把 gates 与测试修复放同一 PR，被评审认为违反「一个 change 只做一件事」；缓解：正文说明二者共同构成「main 基线可绿」单一目标，或改走备选 D。
   - 风险 3：lint 步骤仍为空转 `::warning`，绿灯不代表有 lint 覆盖（既有事实，非本 PR 引入）。
   - 风险 4：`gates.yml` 的 `on.push.branches` 含 `main`，合并后 main 的 push 会触发一次三端运行；若失败会成为红灯。
   - 回滚：`git revert <合并提交>`（squash 合并则 revert 单个 squash commit；merge 合并可 revert merge commit 或逐个 revert `a032e75`/测试提交）；不改写历史、不 force push。若已开启分支保护，须由人先临时移除 required checks 再回滚，回滚后重跑三端确认。
5. **不合并原因**
   - R1 为只读盘点，尚未创建分支、推送或开 PR；
   - 新分支自身尚未跑三端 gates（需推送后实测）；
   - 测试工程师新会话独立验收尚未进行（开发自述不算证据）；
   - 人工裁决项未完成：PR 范围（A/B/C/D）、合并策略（S1 L3-4）、PR #1/#3/#4 处置、分支保护是否同步启用；
   - 合并权仅用户，agent 不合并、不 force push。

### 3.4 需要人工确认的点

| # | 确认项 | 选项 | 建议默认 | 级别 |
|---|---|---|---|---|
| 1 | **PR 范围** | A：gates + 两批测试修复（3 提交，9 文件）；B：仅字面 `main..trial`；C：复用 integration；D：trial 先行两段式 | **A**（唯一有三端实测全绿同树支撑的方案） | L2/L3（跨 S1/S2 change 组合） |
| 2 | **分支** | 新建 `change/s1-baseline-catchup`；或复用/重命名现有 `integration/main-baseline-catchup` | 新建；旧 integration 分支保留或另行清理，不 force push | L2 |
| 3 | **过期元文件 `7b4c6de`** | 排除在新 PR 外并保留在 trial；或从 trial 删除/更新；或随 PR 一起合入 | 排除；PR 正文重写；trial 上的旧文件后续单独处理 | L2 |
| 4 | **Open PR #1/#3/#4 处置** | 合并后关闭 #1（重复 gates）、#3/#4（内容已并入）；#2 独立保留 | 合并后关闭；或先关 #1/#3/#4 防误合 | L2 |
| 5 | **合并策略（S1 L3-4）** | squash / merge commit / rebase；仓库三者均开启 | 若需保留 `a032e75`/`fddc913`/`ca1989c` 原 SHA → merge commit；若需单提交好回滚 → squash；须人裁 | **L3** |
| 6 | **分支保护 / required checks（S1-C5 / L3-3）** | 合并后立即由人在 GitHub 设置三个 `gates (...)` + 1 approval + 禁 bypass；或延后 | 合并后立即设置（当前 main/trial 均 404 未保护） | **L3**（人执行） |
| 7 | **执行者** | 下一轮由哪个 Builder 推分支、开 draft PR；本环境 `gh` 已登录 `vincento666`（admin） | 团队助理派 1 个 Builder；agent 只推分支、不开合并 | L2 |
| 8 | **合并后 trial / 分支清理** | 是否 fast-forward `trial/agent-rd` 到 main（会涉及 `7b4c6de`）；是否删除 `integration/main-baseline-catchup` 与 7 支空壳 `trae/agent-*` | 人裁；删除远端 ref 属不可逆，需显式授权 | L3（若删 ref） |
| 9 | **是否接受 S1 计划 §0.1 更正** | 接受「main 已含两条 hygiene 历史、N1 降级」；或退回 BLOCKED | 接受（实测 203 提交、`17c1a24`/`ba7d357` 均为祖先） | L3（影响 C4） |

### 3.5 证据标注汇总

- `measured`：全部 head SHA、PR 列表/状态/checks、4 次 CI run 的结论与失败用例、`main..trial` 2 提交 / 2 文件 / +230、树哈希 `5ceaef8`/`d67a44d`/`b2e83dd`、gates.yml sha256、main 203 提交与祖先关系、分支保护 404、仓库合并设置、24 支 heads、0 tag、`gh` 登录状态。
- `inferred`：新分支推送后的三端结果（基于同树 PR #5 全绿推断应为绿）；「6294268 源于浅克隆误判」；「元文件不应随 PR 合入」的评审判断；合并后分支保护行为。
- `guess`：无（本报告未使用猜测级结论）。

---

## 4. 下一步建议

1. **上报与裁决**：团队助理把 §3.4 的 1–6 项提交用户/架构侧裁决（尤其范围、合并策略、分支保护）。R1 到此保持只读。
2. **获批后（推荐路径 A）**：
   - Builder 在 `main@9d51e01` 上建 `change/s1-baseline-catchup`，按 §3.1 放入 3 个提交，核对 tree 为 `b2e83dd`、diff 为 9 文件 +227 −32；
   - 推送分支（快进、非 force）→ 开 draft PR（base `main`，正文按 §3.3 五段）→ 等三端 `gates`（应复现 PR #5 绿色，但以本次 run 为准）；
   - 测试工程师**新会话独立验收**（只读复核 PR 正文证据、diff、CI run，给出 PASS/ISSUES/BLOCKED）→ 用户在 PR 留结论并人审合并；
   - 合并后：人配置 `main`/`trial/agent-rd` 分支保护与 required checks；关闭 PR #1/#3/#4；PR #2 单独推进；按裁决处理 `integration/main-baseline-catchup`、空壳 `trae/agent-*` 与 `7b4c6de`。
3. **若人选择备选 D（trial 先行）**：先把 `fddc913`+`ca1989c` cherry-pick 到 `trial/agent-rd@7b4c6de` 之上，等 trial 三端全绿，再开 `trial → main` 的 umbrella PR；同时决定是否从 trial 移除 `7b4c6de` 元文件（注意：移除会产生新提交，不能 rewrite 已推送的 trial）。
4. **知识库修正**：把团队知识/交接中的 `trial=a032e75` 更新为 `7b4c6de`；补记「main 非单根 squash，203 提交，hygiene 两支已为祖先」；补记 PR #5 绿色 run `50247922472` 与 trial 红色 run `50778469589`，避免后续重复踩「gates-only 会红」。
5. **可并行的只读/独立项**：PR #2（PR 模板）与本次无文件冲突，可继续独立评审；设计文档（`design/domain-and-process`）的 L3-1 接受问题与本 PR 无直接阻塞关系，但影响 S1 后续 C3/C4。

---

## 5. 复现命令（原样）

> 本地工作区是浅克隆（`.git/shallow` = 9d51e01），`main..trial` 等跨分支比对在完整克隆上做；以下命令均只读。

```bash
# 0) 完整只读克隆（/tmp，不碰工作区）
git clone --bare --no-single-branch https://github.com/vincento666/schedule-workbench.git /tmp/sw-inspect
cd /tmp/sw-inspect && git fetch origin '+refs/heads/*:refs/heads/*' '+refs/pull/*/head:refs/pull/*/head'

# 1) 远端实际 heads
git ls-remote --heads https://github.com/vincento666/schedule-workbench.git

# 2) main / trial 关系与差异
git rev-parse main trial/agent-rd integration/main-baseline-catchup
git merge-base main trial/agent-rd
git rev-list --left-right --count main...trial/agent-rd
git log --oneline main..trial/agent-rd
git diff --name-status main trial/agent-rd
git diff --shortstat main trial/agent-rd

# 3) main 历史与祖先（纠正「单根 squash / 无共同祖先」）
git rev-list --count main
git merge-base --is-ancestor 17c1a24 main && echo 'loop-slim IS ancestor'
git merge-base --is-ancestor ba7d357 main && echo 'loop-compound IS ancestor'
git rev-parse main^{tree} 6294268^{tree} a032e75^{tree} 399c598^{tree} 0bb7e5f^{tree} 724dfdd^{tree}

# 4) gates.yml 逐字节一致与推荐树
for r in a032e75 399c598 0bb7e5f 724dfdd; do git show $r:.github/workflows/gates.yml | sha256sum; done
git merge-tree --write-tree ca1989c a032e75   # b2e83dd... == 724dfdd^{tree}
git diff --stat main...724dfdd

# 5) 平台侧状态（只读 API）
gh pr list --repo vincento666/schedule-workbench --state open \
  --json number,title,baseRefName,headRefName,headRefOid,isDraft,mergeable
gh pr list --repo vincento666/schedule-workbench --state all --limit 20 \
  --json number,title,state,baseRefName,headRefName,mergedAt,closedAt
gh run list --repo vincento666/schedule-workbench --limit 20 \
  --json databaseId,event,headBranch,headSha,conclusion,createdAt
gh api repos/vincento666/schedule-workbench/branches/main/protection        # 404
gh api repos/vincento666/schedule-workbench/branches/trial%2Fagent-rd/protection  # 404
gh api repos/vincento666/schedule-workbench/rulesets                        # []
gh api repos/vincento666/schedule-workbench/actions/permissions
```

### 关键证据索引

- `main..trial` 提交：`a032e75`（gates.yml +116）、`7b4c6de`（PR 元文件 +114）
- 三端全绿 run：`50247922472`（`724dfdd`，PR #5，2026-12-18）
- 三端红（windows）run：`49770928448`（`a032e75`）、`50246407337`（`399c598`，PR #1）、`50778469589`（`7b4c6de`，trial 当前 head）
- 推荐树：`b2e83dde0ae15c3bca8a568ec8b7839aae712d12`（= `724dfdd^{tree}`）
- gates.yml sha256：`d7cf145fff323c67fda0ef3bf67db30199b6475147196923727b6dc66e9b772a`
- 过期元文件 sha256：`dbd4205acdb68191effac6c266a02c70bc9e77cd261cfc8e8cdf66d306d7aa4a`
