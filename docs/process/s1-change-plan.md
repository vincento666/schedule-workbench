# schedule-workbench S1：change 清单与任务契约卡

date: 2026-12-17
role: 架构规划师（只读产出）
status: **PLAN — 未派发。** 本文件不是合同，是待团队助理分派、待用户裁 L3 的输入。
scope: 只覆盖设计文档 §8 落地顺序表的 **S1 行**（`simplification.md` §8，L286）。
引用约定：设计文档行为 `git show 9ae8151:<path>` 的计行；表格给「章节 + 行号」。

---

## 0. 基线与本次测量（先钉证据）

| 对象 | sha | 内容 | 与 main 关系 |
|---|---|---|---|
| `main` | `9d51e01f2a2b02fd5ef9edab4fc0f6e360f8a87f` | 单根 squash，483 文件 | 基线（**与任务书一致，未被移动**） |
| `design/domain-and-process` | `9ae81513709433f6ad12b96b6bf17bd2f2269f31` | main + 3 份设计文档（995 行） | main 是祖先 |
| `integration/main-baseline-catchup` | `0bb7e5ff629534c8e4b83e8ae54872df4334b5c9` | main + `gates.yml`（116 行） | main 是祖先 |
| `trial/agent-rd` | `a032e75150064612d06056d2bf127927180898ed` | tree 与 integration **完全相同**（`d67a44d`） | main 是祖先 |
| `hygiene/loop-slim` | `17c1a2402734b86ed924f00fab617d70f76e079d` | 110 文件 / +97 −11511 | **无共同祖先** |
| `hygiene/loop-compound-refactor` | `ba7d3579752085cf2fb113bb672be64f39a67de7` | 183 文件 / +931 −21358 | **无共同祖先** |
| `prototype/picker-lab-005` | `398fa76cf43a98d5b76498490b8f9bd92f58f054` | 374 文件 / +2831 −56090（自述 throwaway） | **无共同祖先** |
| `trae/agent-*` ×3 | 均为 `9d51e01` | 空指针 | 等于 main |

复现命令（**先做一次引用引导**：本仓库是 single-branch 克隆，`remote.origin.fetch` 只覆盖 `main`，`measured`；不引导则所有 `origin/<branch>` 命令报「有歧义的参数」）：

```bash
git fetch origin '+refs/heads/*:refs/remotes/origin/*' --prune
git ls-remote --heads origin
for r in design/domain-and-process integration/main-baseline-catchup trial/agent-rd; do
  git merge-base --is-ancestor main origin/$r && echo "$r: main IS ancestor"
done
git rev-parse origin/trial/agent-rd^{tree} origin/integration/main-baseline-catchup^{tree}
git diff --shortstat main origin/integration/main-baseline-catchup   # 1 file changed, 116 insertions(+)
git diff --shortstat main origin/hygiene/loop-slim                   # 110 files, +97 −11511
git diff --shortstat main origin/hygiene/loop-compound-refactor      # 183 files, +931 −21358
git diff --shortstat main origin/prototype/picker-lab-005            # 374 files, +2831 −56090
```

本次为读取上述分支先后执行了 `git fetch origin refs/heads/<b>`（只写 FETCH_HEAD）与一次 `git fetch origin '+refs/heads/*:refs/remotes/origin/*' --prune`（补齐远端跟踪引用），未建分支、未推送、未建 PR；`git status --porcelain` 结束时只有 1 行未跟踪目录（本文件），源码零改动。

### 0.1 与设计文档的一处重要更正（会影响 S1 的判断）

`simplification.md` §1.1（L21–L31）把「`main` 不是工作线的祖先」列为最贵的债，依据是 `main..hygiene/loop-slim` 197 提交 / 110 文件 / −11511 行。**该数字仍然成立**（本次复现值完全一致，`measured`），**但结论的适用范围已经变了**（`measured`）：

- `main` 现在是 `trial/agent-rd`、`integration/main-baseline-catchup`、`design/domain-and-process` 的祖先 → **新开的 change 分支不会再出现"110 文件、1.1 万行删除"的 PR**。
- N1 的残余只剩三条**无共同祖先的废弃线**（两条 hygiene + 一条 prototype），它们的产品内容已被 main 的 squash 超过：`hygiene/loop-slim` 相对 main 的 `loop/` 差异只有 3 个文件（`CURRENT-HISTORY.md` −84、`CURRENT.md`、`VERIFIERS.md` 各一处指针），而 main 侧反而**多出** `web/e2e` 55 vs 54、`specs/013-board-view/` 证据、`tests/core/stage-wip-limit.test.ts`（`measured`）。
- 因此 **N1 不再需要"把 main 并入工作线"这一不可逆历史动作**；S1 只需要"给废弃线定性 + 让保护规则可执行"。

**这条更正本身要人裁**（见 §5 L3-5）：若人不接受"降级"，C4 必须退回 BLOCKED。

---

## 1. 结论先行

1. **S1 只有 3 个真实文件**：`.github/workflows/gates.yml`（已在 `0bb7e5f` 上，逐字 116 行）、`.github/pull_request_template.md`、`.github/CODEOWNERS`。其余是引用动作（tag）与控制台设置。S1 的可逆性整体为**高**。
2. **S1 的真正阻塞不是技术，是两份未接受的东西**：三份设计文档状态是 `PROPOSAL — 未被接受为规范`（`domain-language.md` L4、`modules.md` L4、`simplification.md` L4），而 S1 的全部判据都出自它们；且 `CODEOWNERS` 缺 GitHub 账号句柄。**这两项不解决，S1 的合同无法通过 DoR。**
3. **依赖链只有一条硬的**：C1（`gates.yml` 进 main）→ C5（required checks / 分支保护）。check 名在 main 上不存在时，保护规则勾不出任何东西。
4. **最小并行切分只有一处**：C1 与 C2（不同文件、无共享状态、无数据依赖）。按团队规范「每项目 1 写 + 1 读」的 WIP 口径，建议仍串行；若允许 2 写并行，C1+C2 是唯一零冲突组合。
5. **C4（残余分支债务）当前 BLOCKED**，不是因为难，而是因为它要写"判定句"，而判定（退役 / 删除 / 保留）是 L3，不能由架构侧代填。**盘点已做（§0），判定等人。**
6. **S1 零 UI 条目**：设计文档里 UI 相关能力（C-6 度量面板、C-7 雷达图、C-8 活动流）均标"未实现 / 不立项"（`modules.md` §6-5 L247–L252、§7 L276–L288），且不属于 S1 的必要前置。

---

## 2. S1 边界（进 / 不进）

**进**（出处：`simplification.md` §8 S1 行，L286；§6 N1 L221–L226、N3 L233–L238）
- 让 `main` 上的门禁存在且可读（`gates.yml` 落地）。
- 让 PR 正文要求成为仓库默认（模板）。
- 让指定路径的 PR 自动找对人（CODEOWNERS）。
- 给三条无共同祖先的分支定性，使「main 是任一 change 分支祖先」可一条命令验证。
- required checks + 分支保护**启用**（人执行）。

**不进**（全部有出处，且都不是 S1 的前置）
- N2 CI 三道（e2e / `check-loop.py` / lint 决定）→ S2（§8 L287）。
- N6 分支名机械校验 → S2（需要 workflow 载体；§6 L249–L254 未进 §8 表，记为 gap G-9）。
- N8 `gates.sh` 单一入口 → S2（§6 L261–L266）。
- N5 + D1 规格单源 → S3，被 L3 选边阻塞（§8 L288、§10-2 L330）。
- D2–D7 / M1–M6 / N4 / N7 → S4/S5。
- `modules.md` §9 四项未决（B7 补丁下沉、删项目级联、状态容器拆分、import 边界工具）→ 独立立项。
- 任何产品代码、任何 UI、任何 PRD 能力（C-6~C-15）。

---

## 3. 任务契约卡

字段固定：目标 / 非目标 / 可执行验收（命令与期望）/ 改动白名单 / 依赖与阻塞 / 唯一写者 / 回滚 / 可逆性 / 证据标注 / 设计出处 / 接口或协议变更。

### C1 基线门禁落地：`gates.yml` 进 `main`

- **目标**：`main` 上存在唯一的 CI 定义，稳定产出三个 check 名（`gates (ubuntu-latest)` / `(windows-latest)` / `(macos-latest)`），使 C5 的 required checks 有对象可勾。
- **非目标**：不改 `gates.yml` 一个字（逐字沿用 `0bb7e5f`）；不补 e2e、不跑 `check-loop.py`、不裁决 lint（N2 全部延后）；不动产品代码。
- **可执行验收**：

```bash
# 1) PR 体量与内容（合并前，在 change 分支上）
git diff --stat main...origin/integration/main-baseline-catchup
#   期望： .github/workflows/gates.yml | 116 +++…；1 file changed, 116 insertions(+)

# 2) 内容逐字（行数）
git show origin/integration/main-baseline-catchup:.github/workflows/gates.yml | wc -l
#   期望：116

# 3) 合并后 main 上真的存在，且 job 名与矩阵未变形
git show main:.github/workflows/gates.yml | grep -c '^  gates:'
git show main:.github/workflows/gates.yml | grep -c 'os: \[ubuntu-latest, windows-latest, macos-latest\]'
#   期望：1 与 1

# 4) 合并后 main 包含该提交
git merge-base --is-ancestor 0bb7e5f main && echo MERGED
```

- **改动白名单**：`.github/workflows/gates.yml`（新增，1 文件 / 116 行）。
- **依赖与阻塞**：无前置 change。阻塞项：① 合并权在人（团队规范 §12）；② C2 尚未合并时，本 PR 正文按五段手写（模板缺位，非阻塞）。
- **唯一写者**：1 个 Builder。分支已存在且已推送，写者只需补 PR 正文与证据，**不要重写 `gates.yml`**。
- **回滚**：`git revert <合并提交>`（若为 squash 合并则 revert 单个 squash commit）。不改历史。
- **可逆性**：高。若 C5 已启用保护，需先解除 required checks 再回滚，否则 revert 的 PR 自身会被旧规则卡住。
- **证据标注**：
  - `measured`：116 行、1 文件、diff 值、job 名与矩阵原文、`trial/agent-rd` 与 `integration` tree 相同（`d67a44d1…`）。
  - `inferred`：合并后三个 check 名会出现在 PR 的 checks 里（GitHub 对 `pull_request` 取 head 分支的 workflow）；未在本沙箱实测（无 GitHub 凭据）。
  - `guess`：无。
- **设计出处**：`simplification.md` §1.1（L21–L31）、§1.2（L33–L45：lint 假步骤、e2e 排除理由）、§6 N1（L221–L226）、§8 S1 行（L286）。
- **接口或协议变更**：**是**。新增两个对外契约：三个 check 名（分支保护按名勾选）、触发分支白名单 `[main, trial/agent-rd]`。副作用：合并后 `trial/agent-rd` 与 main 内容相同（`measured`），其 umbrella PR 会退化为空 diff。

### C2 PR 模板：五段正文成为仓库默认

- **目标**：把团队规范 §12 的「PR 正文必含项」落成 `.github/pull_request_template.md`，让每张新 PR 自带骨架。
- **非目标**：不加 CI 校验模板段落（需要 workflow，归 S2/N6）；不新增流程文档类型（`simplification.md` §11 L339）；不复制团队知识库全文。
- **可执行验收**：

```bash
test -f .github/pull_request_template.md && echo PRESENT
grep -c '^## ' .github/pull_request_template.md          # 期望 ≥5
for s in '目标' '非目标' '可执行证据' '风险与回滚' '不合并原因'; do
  grep -q "^## .*$s" .github/pull_request_template.md || echo "MISSING $s"
done                                                     # 期望无输出
grep -qE 'measured|inferred|guess' .github/pull_request_template.md && echo EVIDENCE-LABELS
```

- **改动白名单**：`.github/pull_request_template.md`（新增，1 文件）。
- **依赖与阻塞**：与 C1 文件不相交，可并行。验证"新 PR 自动带出模板"只能在合并后观察（平台侧）。
- **唯一写者**：1 个 Builder。
- **回滚**：revert 单个提交（删文件即回到现状）。
- **可逆性**：高。
- **证据标注**：
  - `measured`：仓库当前**无** `.github` 目录（工作区与 `main` 树均无）。
  - `inferred`：GitHub 会对新 PR 自动填充模板；段落名按团队规范 §12 五项 + 证据三档。
- **设计出处**：`simplification.md` §6 N3（L233–L238）；团队规范 §12「PR 正文必含」。
- **接口或协议变更**：**是**（评审协议）。人审读什么由模板固定；无运行时接口。

### C3 CODEOWNERS：指定路径自动找对人

- **目标**：让「改流程文件 / 改领域 schema 必须指定评审人」从记忆变成仓库事实。
- **非目标**：不开启 "Require review from Code Owners"（那是 C5 的保护设置）；不引入组织结构或新依赖。
- **可执行验收**：

```bash
test -f .github/CODEOWNERS && echo PRESENT
grep -q '^/loop/' .github/CODEOWNERS && echo LOOP-OK
grep -q '^/packages/core/src/domain/' .github/CODEOWNERS && echo DOMAIN-OK
```

- **改动白名单**：`.github/CODEOWNERS`（新增，1 文件）。
- **依赖与阻塞**：**BLOCKED（DoR 缺项 G-1）**：设计只写「指定流程文件与 `packages/core/src/domain/` 的评审人」（§6 N3 L235–L236），**未给任何 GitHub 账号或 team 句柄**。缺句柄则文件即使存在也不生效，判定句无法写，不得由规划侧编造。
- **唯一写者**：1 个 Builder（句柄由人提供后）。
- **回滚**：revert。
- **可逆性**：高。
- **证据标注**：`measured`（无 `.github`）；`inferred`（路径 → 评审人路由；`.github/` 与 `specs/` 是否也纳入为我的推断，非设计原文）；`gap`（句柄缺失）。
- **设计出处**：`simplification.md` §6 N3（L233–L238）；`modules.md` §3.1 规则与 §5 七条边界（L100–L124、L197–L208，说明 domain 是"不许反向依赖"的中心，值得专人评审）。
- **接口或协议变更**：**是**（review 路由协议）。

### C4 残余分支债务：给三条无共同祖先的分支定性

- **目标**：让 S1 的验收判据「`main` 是任一 change 分支的祖先」对所有**仍在用**的分支成立，且能用一条命令验证；三条废弃线降为归档引用。
- **非目标**：不改写任何历史（禁 rebase / force push）；不删除远端分支（除非人另行授权）；**不合并它们的任何内容**；**不新建 `docs/adr/`**（N7 属 S5，此处提前会与 §11「不新增流程文档类型」冲突）。
- **可执行验收**：

```bash
# 1) 现存分支里，除已定性的三条外，main 都应为祖先
for s in $(git ls-remote --heads origin | awk '{print $1}'); do
  git merge-base --is-ancestor origin/main $s || echo "OFF-LINE $s"
done
#   期望：输出恰为 17c1a24… / ba7d357… / 398fa76… 三条（若人选择保留 tag）

# 2) 归档引用带判定句
git tag -l 'archive/*' | wc -l        # 期望 3
git tag -n99 archive/hygiene-loop-slim | grep -oE 'superseded|archive-only'

# 3) 判定可复核：三条线相对 main 的真实差异
git diff --shortstat main origin/hygiene/loop-slim
```

- **改动白名单**：**无文件改动**。写 = annotated tag（远端 ref）+ PR 正文。tag 由人执行，agent 不 push。
- **依赖与阻塞**：**BLOCKED** on §5 的 **L3-2**（退役 / 删除 / 保留）与 **L3-4**（合并策略口径，决定 tag message 里怎么描述"已被 squash 超过"）。
- **唯一写者**：1 个 Builder 起草 PR 正文；tag 动作由人。
- **回滚**：`git tag -d` + 删除远端 tag（`git push --delete origin <tag>`）。不涉历史。
- **可逆性**：高（tag 是引用，不是历史）。
- **证据标注**：
  - `measured`：三条线 `git merge-base main <b>` 为空；`loop-slim` 相对 main 的 `loop/` 差异仅 3 文件；main 侧比 `loop-slim` 多 `web/e2e` 1 个 spec、`specs/013` 证据、`tests/core/stage-wip-limit.test.ts`；两条 hygiene 均无 `.github`。
  - `inferred`：三条线的产品内容"已被 squash 超过"，因此合并价值为零。
  - `guess`：`prototype/picker-lab-005` 是否仍需保留为人可查的设计参考（自述 throwaway，见其提交标题 2026-08-29）。
- **设计出处**：`simplification.md` §1.1（L21–L31）、§6 N1（L221–L226）、§8 S1 判据（L286）、§10 未决1（L329）、§9 风险表 N1 行（L318）。
- **接口或协议变更**：否。

### C5 required checks 与分支保护启用（人工控制台动作，非代码 change）

- **目标**：把「PR + 1 approval + 三端 gates 全绿 + 禁 bypass」变成平台强制，覆盖 `main` 与 `trial/agent-rd`。
- **非目标**：agent 不执行、不代点、不绕过；不改 workflow；不扩大保护范围。
- **可执行验收**（人执行后由 agent 只读复核）：

```bash
gh api repos/vincento666/schedule-workbench/branches/main/protection \
  --jq '.required_status_checks.contexts'
#   期望含：gates (ubuntu-latest) / gates (windows-latest) / gates (macos-latest)
gh api repos/vincento666/schedule-workbench/branches/main/protection \
  --jq '{approvals: .required_pull_request_reviews.required_approving_review_count, admins: .enforce_admins.enabled}'
#   期望：approvals=1，admins=true
# 若 gh 无凭据 → 以控制台截图作为证据，并在 PR 正文标注证据级别
```

- **改动白名单**：**无文件**。证据落 PR 正文（或仓库外截图，标注位置）。
- **依赖与阻塞**：**严格依赖 C1 合并**（check 名未在 main 上出现则无法勾选）；C2/C3 合并后保护才有内容。阻塞项：仓库 admin 权限在人。
- **唯一写者**：人（唯一）。
- **回滚**：控制台解除 required checks / 关闭 enforce_admins / 移除 bypass 名单。
- **可逆性**：高，但「禁 bypass」会**立即**改变所有人的合并路径（含紧急修复）。
- **证据标注**：`measured`（本沙箱 `gh auth status` 未登录，`GH_TOKEN` 未设 → 平台侧现状本次不可测）；`inferred`（GitHub 保护规则行为、check 名必须先出现）；`gap`（agent 无 admin 权限）。
- **设计出处**：`simplification.md` §6 N3（L233–L238）、§8 S1 行（L286）；团队规范 §12「分支保护（用户在 GitHub 设置）」。
- **接口或协议变更**：**是**（合并权限协议，影响全团队）。

---

## 4. 依赖顺序与最小并行切分

```
C1 (gates.yml → main) ────────────────> C5 (保护/required checks，人)
C2 (PR 模板)  ───────────────┐
C3 (CODEOWNERS) ─── G-1 ─────┴───────> C5 才有内容可保
C4 (tag 定性) ── BLOCKED on L3-2 / L3-4（写域：远端 ref，无文件）
```

- **硬串行**：C1 → C5。理由：required checks 按 check 名勾选，名字在 main 上不存在时保护规则为空（`simplification.md` §8.1 L302–L303 已把"PR 门禁不可读时 required checks 保护的是看不见的 diff"写成必须串行的理由）。
- **可并行（零冲突）**：C1 与 C2。写域文件不相交（`.github/workflows/gates.yml` vs `.github/pull_request_template.md`），无共享状态、无数据依赖。C3 文件上同样不相交，但被 G-1 阻塞。
- **按 WIP 口径的推荐排法**（团队规范 §4：每项目 1 写 + 1 读）：
  1. 第 1 刀：**C1 写** + 团队助理推进 **L3-1**（读/裁）。C1 必须先落，否则 S2 全部被卡。
  2. 第 2 刀：**C2 写**（同时收 G-1 句柄）。
  3. 第 3 刀：**C3 写**（句柄到位后）。
  4. 第 4 刀：**C4**（L3-2/L3-4 裁决后）+ **C5 人执行**（C1 合并后即可开始，不必等 C2/C3）。
- **写域相交禁止并行**的具体落点：C2 与 C3 都新建于 `.github/` 目录下，但文件不同 → 允许并行；**若模板与 CODEOWNERS 被要求合并进同一个 PR，则必须串行并由同一写者完成**（单 PR 体积上限 §13：≤400 行、≤20 文件，本组远低于上限）。
- **独立验收用命令清单**（交给测试工程师新会话，只读，逐条映射）：见 C1 验收 1–4、C2 验收 1–4、C3 验收 1–2、C4 验收 1–3、C5 验收 1–2。S1 无产品行为，验收判据全部是 git / gh 命令，`openspec` 不得出现在任何 S1 判据中（G-5）。

---

## 5. 需用户拍板的 L3 项 vs 可延后

### L3（目标 / 边界 / 不可逆风险）

| # | 决策 | 为什么是 L3 | 不裁的后果 |
|---|---|---|---|
| L3-1 | **是否接受三份设计文档为规范**（`domain-language.md` §7 未决1 L322–L324；三份均标 `PROPOSAL`） | 决定 S1 全部判据的出处是否有效 | S1 无合法合同可写；C1–C5 的"设计出处"字段全部悬空 |
| L3-2 | **三条无共同祖先分支如何定性**：tag 归档 / 删除远端引用 / 保留不动 | 历史认定，且删除远端 ref 不可逆（本仓 `git tag` 现为 0，`measured`） | C4 无法派发 |
| L3-3 | **`main` 与 `trial/agent-rd` 启用 required checks + 禁 bypass** | 立即锁住所有人的合并路径，含紧急修复 | S1 的"能拦住"不成立；后续 S2–S6 仍在人工自律下运行 |
| L3-4 | **PR 合并策略**：squash / merge commit / rebase | 决定"单根 squash"历史能否维持，以及 C1 的回滚粒度与 tag message 口径 | C1 的回滚方式无法写死；C4 判定句无法落笔 |
| L3-5 | **是否接受把 N1 从"不可逆历史动作"降级**（依据 §0.1 的实测：main 已是三条活跃线的祖先） | 设计文档把 N1 定为 L3（§8 L286）；降级等于修改该判断 | 若不接受，C4 退回 BLOCKED，且 S1 验收判据需改写 |

### 可延后（明确不进 S1，也不是 S1 的前置）

- N2（CI 三道）、N6（分支名机械校验）、N8（`gates.sh`）→ S2。
- N5 + D1（规格单源与执行者）、D2–D7、M1–M6、N4、N7 → S3/S4/S5（`simplification.md` §8 L287–L291）。
- `modules.md` §9 四项：B7 补丁下沉（L308）、删项目级联（L309，本项**本身是 L3**）、状态容器拆分（L310）、import 边界工具（L311，新增 devDependency）。
- e2e 进 CI 的预算（`simplification.md` §10-5 L333）。
- 全部 UI / PRD 能力（C-6~C-15）：`modules.md` §7 L276–L288 一律"未实现"。

---

## 6. DoR 缺项（gap，不编造）

| # | gap | 影响的卡 | 需要谁补 |
|---|---|---|---|
| G-1 | `CODEOWNERS` 缺 GitHub 账号 / team 句柄（设计只写"指定评审人"） | C3 | 用户 / 团队助理 |
| G-2 | PR 合并策略（squash / merge / rebase）未定 | C1 回滚、C4 判定句 | 用户（L3-4） |
| G-3 | S1 的 change 记录载体未裁决：`FLOW.md` Close 段要求"per change 至多一份 Gate Report（optional）"（L104–L107），而 D1/D5 指向"别再产生第二真源" | 全部 | 架构侧建议（L1）：S1 **不新建 `specs/<id>/`**，证据落 PR 正文 + 本文件；需团队助理知会，不必上 L2 |
| G-4 | S1 的"独立验收"形式未定义（无产品行为可跑） | 全部 | 本文件 §4 已给命令清单，作为验收输入；测试工程师按该清单只读复核 |
| G-5 | `openspec` CLI 在本机不存在（`command -v openspec` 为空），`VERIFIERS.md` 的 `openspec validate --specs` 无执行者 | 全部（约束） | 已写入约束：S1 判据不得引用它；根治属 N5/S3 |
| G-6 | 三份设计文档 `status: PROPOSAL` | 全部 | 用户（L3-1） |
| G-7 | 平台侧事实不可测：本沙箱 `gh` 未登录（`gh auth status` = 未登录，`GH_TOKEN` 未设）、`node_modules` 缺失；且 `remote.origin.fetch` 只覆盖 `main` | C1-4、C3-3、C5-1/2、全部 `origin/*` 判据 | 有凭据/有依赖的一侧复核；§0 的引用引导命令必须先跑。C1 的 1–3 条判据已刻意只用 git，不依赖 pnpm |
| G-8 | 无备份 tag（`git tag -l` 为 0 条）→ 若将来真做历史动作，缺"先打 tag"的前置 | 无当前影响 | 记账，S1 不需要 |
| G-9 | N6（分支名 == change 目录名）在 §8 落地表里**没有归属步**（§6 L249–L254 新增，§8 L283–L291 未列） | 不阻塞 S1 | 团队助理归位（建议 S2，需 workflow 载体）。**本文件不代填** |
| G-10 | S1 各 change 的 `branch` 命名未定：仓库历史用 `hygiene/*`、`trial/*`，N6 目标是 `change/<id>` | 全部 | 建议本批按 `change/s1-<slug>` 命名（只命名，不实现 N6 校验）；属 L2，由团队助理确认口径 |

---

## 7. 本次不做什么

- 规划阶段只读：未改代码、未推送、未建 PR。本文件随后以单独提交落到 `docs/process/s1-change-plan.md`（分支 `design/s1-change-plan`，基于 `design/domain-and-process` @ `9ae8151`），未触碰其他文件。
- 未改写设计文档的任何判断；§0.1 的更正作为「待裁的测量事实」上报，不擅自替换文档结论。
- 未补 N2 / N5 / N6 / N8 的内容，未扩大 roadmap。
- 未给 `CODEOWNERS` 编造账号、未给 L3 项预填答案、未把"应做"写成"已定"。

---

## 8. 附：S1 完成定义（供人审一页）

S1 完成当且仅当下列四条**全部**可由第三方只读复核：

1. `git show main:.github/workflows/gates.yml | wc -l` → 116（C1）。
2. `test -f .github/pull_request_template.md && test -f .github/CODEOWNERS`（C2、C3）。
3. `for s in $(git ls-remote --heads origin | awk '{print $1}'); do git merge-base --is-ancestor origin/main $s || echo OFF-LINE $s; done` 的输出**只含已定性的归档线**（C4）。
4. `gh api .../branches/main/protection` 的 `required_status_checks.contexts` 恰为三个 gates 名，且 `enforce_admins=true`（C5）。

四条中任一条不可复核，S1 不算完成——与 `simplification.md` §8.2（L305–L307）的共同判据一致。
