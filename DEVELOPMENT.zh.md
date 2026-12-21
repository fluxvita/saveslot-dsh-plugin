# 开发说明

[English](DEVELOPMENT.md) · 简体中文

插件怎么组成、怎么在 DSH 里试改动、拉取请求要过哪些检查。安装和使用见 [README](README.zh.md)。拉取请求怎么提、怎么审见[参与贡献](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.zh-CN.md)：标题用 conventional commits，每个提交 `git commit -s`，不加 AI 署名，squash 合并。

## 组成

| 文件 | 作用 |
| --- | --- |
| `cordis.patch.yml` | 安装插件时 DSH 应用的 bundle patch（`package.json` 里的 `dsh.bundle.patch`）。插入两行：`saveslot-mcp`，用 DSH 自带的 MCP 客户端连 SaveSlot；`saveslot-skill`，即本包。 |
| `index.js` | 向 DSH 的技能服务注册随包技能 `saveslot`。 |
| `skill/saveslot.md` | 技能正文：什么时候适合用 SaveSlot、什么时候不用、怎么接上。 |
| `locale/`、`docs/DETAIL*.md`、`icon.svg` | DSH 插件页显示的标题、简介、详情和图标。 |

没有构建步骤，包里就是这些文件。`@deepseek-ai/dsh-skill` 是 peer 依赖，由 DSH 提供。

### 令牌请求头

MCP 那一行发送 `Authorization: Bearer <令牌>`。有凭据服务的 profile（web、tui、desktop）展开模板 `${credential:SAVESLOT_TOKEN}`；headless 没有凭据服务，遇到凭据模板会报错，所以请求头写成 `!!js` 表达式，在那里读环境变量 `SAVESLOT_TOKEN`。改它时两个分支都要保留。

### 技能

技能说明什么时候适合用 SaveSlot，不催模型去用：不写 always、must、prefer、「回答前先查」，不提别的工具，用户没说出口的不记。`test/plugin.test.mjs` 会检查这些词。

技能和文档里写的是 saveslot 0.5 的 MCP 工具名（`slot_list`、`record_write` 等）。测试还会检查写到的每个工具都在 `TOOLS_0_5`（saveslot 0.5 的工具列表）里：saveslot 改名或加工具时，把这份列表和技能一起改，这样旧名字在这里就报错，不会等到用户聊天时才失败。

## 准备

Node 24（`.nvmrc`）和 pnpm（`package.json` 的 `packageManager`；`corepack enable` 即可）。

```sh
pnpm install
pnpm check
```

`pnpm check` 包括：

| 脚本 | 检查 |
| --- | --- |
| `pnpm test` | 技能注册、技能正文、bundle patch、`package.json` 指向的文件、locale 文件。 |
| `pnpm pack:check` | `npm publish` 会发出去的内容：DSH 需要的文件都在，不含 `test/`、`scripts/`、`.github/`。 |
| `pnpm test:dsh` | 用真的 `dsh plugin add` 把当前目录装进一个临时 profile，检查合成后的配置（`--dump-config`）。 |

CI 还会检查拉取请求标题（`pnpm title "<标题>"`）、签名（`pnpm dco`），并扫描密钥。

## 在 DSH 里试改动

把工作目录装进一个 profile；DSH 用链接方式安装，改完重启就生效：

```sh
dsh plugin --profile web add /absolute/path/to/saveslot-dsh-plugin
dsh --profile web --dump-config   # 能看到 # == @fluxvita/saveslot-dsh-plugin 这一层
```

用测试账号的令牌，不要用自己的真实数据。试完把插件从 profile 里移除（`dsh plugin --profile web remove @fluxvita/saveslot-dsh-plugin`）。

要在某个 profile 里覆盖 bundle 的配置，在 `$DSH_HOME/profiles/<profile>/cordis.patch.yml` 里加一项，`id` 写那一行的 id。它会替换那一行的整个 `config`，不会合并，需要的值都要重写一遍。

## 发布

仅限维护者。在拉取请求里改 `package.json` 的 `version`，并在 `CHANGELOG.md` 加上这一版。合并后在 `main` 上运行 **release** 工作流，输入 `publish`；它会等 `npm-publish` 环境的审批（审批人 Aiden，只允许 `main` 发布），通过 npm 可信发布带来源证明发布，并起草 GitHub release。

仓库里不存任何 npm 令牌：npm 可信发布用任务的 OIDC 令牌换一个只对这个包有效的短期令牌。只需在 npmjs.com 上配一次，在包设置的 **Trusted publisher** 里填：GitHub Actions，组织 `fluxvita`，仓库 `saveslot-dsh-plugin`，工作流 `release.yml`，环境 `npm-publish`。可信发布只能加在已存在的包上，所以第一版（0.3.0）已于 12-04 由 `@fluxvita` 的所有者手动发布：在 `main` 的 `v0.3.0` 上运行 `pnpm install --frozen-lockfile && pnpm check && npm publish --access public`。
