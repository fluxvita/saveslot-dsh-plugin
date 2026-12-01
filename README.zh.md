# SaveSlot for DSH

[English](README.md)

把 [DSH](https://github.com/deepseek-ai/deepseek-harness) 接到 [SaveSlot](https://saveslot.ai)：你长期记录的开销、训练、预算、进度和其他想跟踪的事，所有 Agent 共用一份，每个值都带来源和历史。

插件给 DSH 的 profile 加两样东西：

- SaveSlot 的 MCP 服务（`https://api.saveslot.ai/mcp`），工具名为 `mcp__saveslot__saveslot_*`；
- 一个 `saveslot` 技能，告诉模型什么时候查、什么时候记，以及怎么接上。

这是 FluxVita 做的社区插件，不是 DeepSeek 官方出品，也不代表 DeepSeek 的认可。

## 安装

```sh
dsh plugin --profile web add @fluxvita/saveslot-dsh-plugin
```

把 `web` 换成你启动 DSH 用的 profile（`web`、`tui` 等）。

## 接上你的 SaveSlot

DSH 用你从 SaveSlot 命令行签发的令牌连接：

```sh
npm install -g @fluxvita/saveslot
saveslot login --profile cloud
saveslot connect http --profile cloud --name DSH
```

这个令牌能查、能记、能建表。只想让 DSH 查不让它记，在 `connect` 命令后加 `--scope read`。

把输出的令牌存成 DSH 凭据 `SAVESLOT_TOKEN`：在 DSH 设置里填，或在 `~/.dsh/.env` 里加一行 `SAVESLOT_TOKEN=<令牌>`。headless 模式不带凭据存储，要在启动它的环境里设置 `SAVESLOT_TOKEN`。然后启动 DSH，问一句「这个月吃饭花了多少？」试试。

在 https://app.saveslot.ai 的 Agent 页面可以查看和撤销这个连接。

### 自己部署的服务器

启动 DSH 前把 `SAVESLOT_MCP_URL` 设成你服务器的 `/mcp` 地址，并用那台服务器的 profile 签发令牌。

## 升级和卸载

```sh
dsh plugin --profile web update @fluxvita/saveslot-dsh-plugin
dsh plugin --profile web remove @fluxvita/saveslot-dsh-plugin
```

改完要重启这个 profile，正在运行的还是旧版本。DSH 用 pnpm 安装插件，pnpm 会跳过一天内刚发布的版本；想马上装新版本，在包名后加版本号，比如 `@fluxvita/saveslot-dsh-plugin@0.1.0`。

## 排错

- **看不到 `mcp__saveslot__` 工具**：令牌没填或没读到。确认 `SAVESLOT_TOKEN` 填在了这个 profile 读的地方（DSH 设置或 `~/.dsh/.env`；headless 读环境变量），然后重启 DSH。
- **调用报授权错误**：令牌已撤销或过期。用 `saveslot connect http --profile cloud --name DSH` 重新签发，替换旧值。
- **插件有没有加载**：`dsh --profile web --dump-config` 里应该有 `# == @fluxvita/saveslot-dsh-plugin` 一层，带 `saveslot-mcp` 和 `saveslot-skill` 两行。

## 要求

DSH 0.2.x；一个 https://saveslot.ai 账号，或你自己部署的 SaveSlot 服务器。

## 隐私

插件自己不往外发任何数据。只有模型调用 SaveSlot 工具时，DSH 才带着你的令牌请求 SaveSlot 服务器。详见 https://saveslot.ai/privacy 。

## 参与贡献

改插件、跑检查见 [DEVELOPMENT.zh.md](DEVELOPMENT.zh.md)；拉取请求怎么提、怎么审见 [参与贡献](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.zh-CN.md)。

## 支持

support@saveslot.ai

## 许可证

Apache-2.0
