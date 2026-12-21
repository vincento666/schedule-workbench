<!--
PR 标题建议：ci: add three-OS gates workflow (trial/agent-rd -> main)

依据：团队规范 §12（PR 五段）+ .github/pull_request_template.md（change/s1-c2-pr-template）。
空段写「无」。证据三档：measured = 本次实测；inferred = 推断未证明；guess = 猜测需人复核。
-->

## 目标 / 非目标

**目标**

- 把 `trial/agent-rd` 的基线校正到 `main@9d51e01` 之上，使 trial 成为「main + 单个可评审 change」，可按 change 拆分合并，而不是整支合入。
- 交付 S0 三端门禁 workflow（`.github/workflows/gates.yml`）：`install → lint → typecheck(root/web/core) → test → build`，check 名固定为 `gates (ubuntu-latest)` / `gates (windows-latest)` / `gates (macos-latest)`，供分支保护直接勾选。

**非目标**

- 不改 `main`（本次不写 main，也不合并）。
- 不改 workflow 内容（本次 rebase 不产生任何文件改动，见证据 1–2）。
- 不接 Playwright E2E、不补 lint 配置/依赖、不改 `web` 的 `build:gate`（Windows 上 `distdir-guard` 的 `spawnSync("pnpm")` 问题仍按 workflow 头注释排除）。
- 不开 PR（本环境无 `GH_TOKEN`，`gh` 未登录），不 force push，不合并。

## change 列表

| # | change | 分支 | 提交 | 一句话 |
|---|---|---|---|---|
| 1 | s0-gates-workflow | `trial/agent-rd` | `a032e75` | 三端 gates：pnpm 依赖缓存 + install/lint/typecheck×3/test/build；lint 缺失显式告警而非静默通过 |

改动规模：1 文件 / +116 行（`git diff --stat main...trial/agent-rd`），在「≤400 改动行且 ≤20 文件」硬约束内。

## 可执行证据

```bash
# 1) 基线与 rebase（无冲突、无改写）
$ git merge-base main origin/trial/agent-rd
9d51e01f2a2b02fd5ef9edab4fc0f6e360f8a87f
$ git log --oneline main..origin/trial/agent-rd
a032e75 ci: add gates workflow (install/lint/typecheck/test/build on three OS)
$ git log --oneline origin/trial/agent-rd..main
（空）
$ git switch -c trial/agent-rd a032e75 && git rebase main
当前分支 trial/agent-rd 是最新的。
$ git rev-parse HEAD
a032e75150064612d06056d2bf127927180898ed

# 2) 差异面
$ git diff --stat main...origin/trial/agent-rd
 .github/workflows/gates.yml | 116 ++++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 116 insertions(+)

# 3) workflow 结构（PyYAML 6.0.3）
$ /tmp/yv/bin/python -c "import yaml;d=yaml.safe_load(open('.github/workflows/gates.yml')) ..."
YAML parse: OK
workflow name: gates
push branches: ['main', 'trial/agent-rd']
pr branches: ['main', 'trial/agent-rd']
dispatch: True
permissions: {'contents': 'read'}
timeout-minutes: 20 | fail-fast: False
resolved check names: ['gates (ubuntu-latest)', 'gates (windows-latest)', 'gates (macos-latest)']

# 4) workflow 引用的脚本是否真的存在
$ for f in package.json web/package.json packages/*/package.json; do node -e "...scripts..."; done
package.json -> {"typecheck":"tsc --noEmit","test":"vitest run"}
web/package.json -> {"typecheck":"tsc --noEmit","build":"next build"}
packages/core/package.json -> {"typecheck":"tsc --noEmit","build":"tsc"}

# 5) lint 缺失断言（workflow 声称"无 lint 脚本/配置/依赖"）
$ ls -a | grep -E '^\.(eslintrc|prettierrc|biome)'
none at root
# web/ 与 packages/core/ 同样无配置文件；三处 package.json 均无 eslint/prettier/biome 依赖
package.json no linter deps
web/package.json no linter deps
packages/core/package.json no linter deps

# 6) pnpm 版本钉定一致性
$ node -e "const p=require('./package.json');console.log(p.packageManager)"
pnpm@10.28.2        # 与 workflow setup-pnpm 的 version: 10.28.2 一致

# 7) 推送（无凭据，失败；非 force）
$ GIT_TERMINAL_PROMPT=0 git push origin trial/agent-rd
致命错误：could not read Username for 'https://github.com': terminal prompts disabled
push-exit=128
$ gh auth status
You are not logged into any GitHub hosts.
```

| 判据 | 结果 | 证据级别 | 出处 |
|---|---|---|---|
| trial 已基于 main@9d51e01，rebase 无冲突、无提交改写（HEAD 仍 `a032e75`） | PASS | measured | 上文命令 1 |
| trial 相对 main 仅 1 个提交、1 文件 / +116 行 | PASS | measured | `git diff --stat main...trial...`，命令 2 |
| workflow YAML 可解析；check 名与 §12 要求的三个名字逐字一致 | PASS | measured | 命令 3 |
| 触发面覆盖 `main` / `trial/agent-rd` 的 push 与 PR，另有 `workflow_dispatch` | PASS | measured | 命令 3 |
| workflow 引用的 5 个脚本（root typecheck/test、web typecheck/build、core typecheck）均存在 | PASS | measured | 命令 4 |
| 「仓库无 lint 脚本/配置/依赖」的断言成立，lint 步骤走 `::warning` 分支 | PASS | measured | 命令 5 |
| `pnpm` 版本钉定（10.28.2）与 `packageManager` 一致 | PASS | measured | 命令 6 |
| 三端 `gates` 实际运行结果 | 未运行（无推送凭据，无法触发 CI） | inferred | 命令 7 |
| `pnpm install --frozen-lockfile` 与 `pnpm-lock.yaml` 同步 | 未验证（本环境未安装依赖） | inferred | — |
| 远端分支是否含本次结果 | 一致：`origin/trial/agent-rd` 已是 `a032e75`，无待推送差异 | measured | `git ls-remote --heads origin` |

## 风险与回滚

- 风险 1（门禁红掉阻塞合并）：workflow 在 `main` 的 push 上触发，合并后首次运行若 `next build` 缺环境变量或 lockfile 漂移，required check 会红。
- 风险 2（伪绿灯）：lint 步骤当前恒为 `::warning`，gates 绿不代表有 lint 覆盖，评审容易误读。
- 风险 3（平台特异）：Windows 上 `shell: bash` 依赖 git-bash；步骤只用 `node -e` 与 `pnpm`，风险低但未经实测。
- 触发信号（出现即认为风险落地）：PR 上 `gates (ubuntu-latest)` 在 install/build 步骤失败；或评审把 lint 告警当作 lint 通过。
- 回滚：`git revert a032e75`（不改写历史）。若分支保护已启用 required checks，须由用户先解除 `main` / `trial/agent-rd` 的 required checks 再回滚，回滚后排一次三端 gates 确认。

## 不合并原因

1. **无推送凭据**：本环境 `GH_TOKEN` 缺失、`gh` 未登录，`git push` 退出码 128，无法推分支或开 PR（远端 `origin/trial/agent-rd` 恰好已是 `a032e75`，故不存在待更新差异，但也无法借此产生 CI 记录）。
2. **三端 gates 从未运行**：§12 要求「三端 `gates` 全绿」，当前无任何 CI 运行记录，该条不满足。
3. **独立验收未做**：测试工程师新会话独立验收（PASS/ISSUES/BLOCKED）尚未进行，开发自述不算证据。

解除条件：具备推送权限的人 `git push origin trial/agent-rd`（快进，无需 force）→ 建 draft PR（umbrella）→ 三端 `gates` 全绿 → 测试工程师独立验收 PASS → 用户人审合并。合并权仅用户。
