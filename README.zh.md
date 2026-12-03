# SaveSlot for DSH

[English](README.md)

把 [DSH](https://github.com/deepseek-ai/deepseek-harness) 接到 [SaveSlot](https://saveslot.ai)：你长期记录的开销、训练、预算、进度和其他想跟踪的事，所有 Agent 共用一份，每个值都带来源和历史。

用平常说话的方式问自己的数字和进度、根据自己的数据做回顾和计划、记下做过的事、开始记录一类新的事。

## 能做什么

- 问自己的记录：「这个月吃饭花了多少？」「我上次跑步是哪天？」
- 根据记录做回顾或计划：对照预算的月度开销回顾、根据上个月训练排的训练计划。
- 说一句发生了什么，就能记下、更正或撤销一条记录。
- 开始记录新的事：DSH 先拟好表和字段，你同意了再建。

示例提问：

- 「这个月在外面吃饭花了多少？和上个月比呢？」
- 「今天深蹲 5×5，80 公斤。」
- 「给我做个这周的训练回顾。」
- 「我想开始记血压。」
- 「昨天午饭记的 38 不对，是 42。」

## 插件加了什么

- SaveSlot 的 MCP 服务（`https://api.saveslot.ai/mcp`），工具名为 `mcp__saveslot__saveslot_*`；
- 一个 `saveslot` 技能，告诉模型什么时候查、什么时候记，以及怎么接上；
- 一个 `start-tracking` 技能，经你同意后开始记录一类新的事；一个 `progress-review` 技能，根据你的记录做回顾或计划，只读不改。

需要一个 SaveSlot 账号（在 https://saveslot.ai 免费注册），或你自己部署的 SaveSlot 服务器。

这是 Fluxvita Corporation 做的社区插件，不是 DeepSeek 官方出品，也不代表 DeepSeek 的认可。

## 安装

```sh
dsh plugin --profile web add github:fluxvita/saveslot-dsh-plugin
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
dsh plugin --profile web add github:fluxvita/saveslot-dsh-plugin   # 升级到最新版
dsh plugin --profile web remove @fluxvita/saveslot-dsh-plugin
```

改完要重启这个 profile，正在运行的还是旧版本。

## 排错

- **看不到 `mcp__saveslot__` 工具**：令牌没填或没读到。确认 `SAVESLOT_TOKEN` 填在了这个 profile 读的地方（DSH 设置或 `~/.dsh/.env`；headless 读环境变量），然后重启 DSH。
- **调用报授权错误**：令牌已撤销或过期。用 `saveslot connect http --profile cloud --name DSH` 重新签发，替换旧值。
- **插件有没有加载**：`dsh --profile web --dump-config` 里应该有 `# == @fluxvita/saveslot-dsh-plugin` 一层，带 `saveslot-mcp` 和 `saveslot-skill` 两行。

## 要求

DSH 0.2.x；一个 https://saveslot.ai 账号，或你自己部署的 SaveSlot 服务器。

## DSH 会怎么用你的记录

- **查**：你问到自己的数字、进度或过去的事，或者要根据这些数据做计划、总结时，它去读你的记录。
- **记**：你让它记下或更正的，它直接记；你提到一条属于已有表的新数据（「午饭 38」），它也直接记，并在回复里用一句话说明记了什么，方便你改或撤销。
- **不记**：你只是在问、在假设、在闲聊，或者是它推断出来、你没说出口的，都不记。
- **建表**：只有你同意它拟好的表，才会新建。
- **群聊**：在群聊、频道、会议等别人也能看到回复的地方，只有你在那里要求时它才用 SaveSlot。
- 没有批量删除：它只撤销你点名的记录。要清空一张表或整个账号，去 https://app.saveslot.ai 。

## 隐私

插件自己不往外发任何数据。只有模型调用 SaveSlot 工具时，DSH 才带着你的令牌请求 SaveSlot 服务器。

- 隐私政策：https://saveslot.ai/privacy
- 服务条款：https://saveslot.ai/terms

## 参与贡献

改插件、跑检查见 [DEVELOPMENT.zh.md](DEVELOPMENT.zh.md)；拉取请求怎么提、怎么审见 [参与贡献](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.zh-CN.md)。

## 支持

support@saveslot.ai ，或 https://saveslot.ai/support 。

## 许可证

Apache-2.0
