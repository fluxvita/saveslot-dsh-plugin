# SaveSlot for DSH

[English](README.md)

把 [DSH](https://github.com/deepseek-ai/deepseek-harness) 接到 [SaveSlot](https://saveslot.ai)：你长期记录的开销、训练、预算、进度和其他想跟踪的事，所有 Agent 共用一份，每个值都带来源和历史。

用平常说话的方式问自己的数字和进度、根据自己的数据做回顾和计划、记下做过的事、开始记录一类新的事。

## 能做什么

- 问自己的记录：「这个月吃饭花了多少？」「我上次跑步是哪天？」
- 根据记录做回顾或计划：对照预算的月度开销回顾、根据上个月训练排的训练计划。
- 说一句发生了什么，就能记下、更正或撤销一条记录。
- 开始记录新的事：你说要记，DSH 就建好表和字段（有合适的 SaveSlot 指南就照着建），建完告诉你建了什么，你可以再让它改。
- 查一条记录的来龙去脉：一个值为什么是现在这样、谁改的、之前是多少、这周改了什么，以及它依据的是你说过的哪句话。
- 看哪些事在等你决定（两个 Agent 记得不一致、等你确认的改动），按你的决定处理。
- 接入你在 SaveSlot 连接的应用和设备（数据来源）：DSH 把它们的表加进合适的 slot，加完告诉你加了什么；值得连接的来源，它会附上去哪里连接的页面。

示例提问：

- 「这个月在外面吃饭花了多少？和上个月比呢？」
- 「今天深蹲 5×5，80 公斤。」
- 「给我做个这周的训练回顾。」
- 「我想开始记血压。」
- 「昨天午饭记的 38 不对，是 42。」
- 「三月房租为什么是 5200？谁改的？」
- 「我连接的应用里，哪些能接进开销这个 slot？」

## 插件加了什么

- SaveSlot 的 MCP 服务（`https://api.saveslot.ai/mcp`），工具名为 `mcp__saveslot__*`，例如 `mcp__saveslot__slot_list`、`mcp__saveslot__record_write`；
- 一个 `saveslot` 技能，告诉模型什么时候查、什么时候记，以及怎么接上；
- 一个 `start-tracking` 技能，在你要求时开始记录一类新的事；一个 `progress-review` 技能，根据你的记录做回顾或计划，只读不改。

需要一个 SaveSlot 账号（在 https://saveslot.ai 免费注册），或你自己部署的 SaveSlot 服务器（saveslot 0.5 或更新）。

这是 FluxVita Corporation 做的社区插件，不是 DeepSeek 官方出品，也不代表 DeepSeek 的认可。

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

这个令牌能查、能记、能建表。要让它能删除你告诉过 SaveSlot 的内容，签发时加 `--scope +delete`（「删除记录」）；只想让 DSH 查不让它记，加 `--scope read`。签发后的令牌改不了权限，要改就重新签发。重新签发时换个名字，例如 `--name "DSH 2"`：连接撤销后，它的名字仍然被占用。

把输出的令牌存成 DSH 凭据 `SAVESLOT_TOKEN`：在 DSH 设置里填，或在 `~/.dsh/.env` 里加一行 `SAVESLOT_TOKEN=<令牌>`。headless 模式改从环境变量读（见下文）。然后启动 DSH，问一句「这个月吃饭花了多少？」试试。

在 https://app.saveslot.ai 的 **My agents** 页面可以查看和撤销这个连接。

### headless 模式

headless 模式不带凭据存储，从环境变量读 `SAVESLOT_TOKEN`。只在启动 headless DSH 的那条命令或那个服务里设置它，例如从一个只有你能读的文件里取：

```sh
SAVESLOT_TOKEN="$(cat ~/.config/saveslot/dsh-token)" dsh headless "这个月吃饭花了多少？"
```

不要在你自己的登录 shell 里 export：从 saveslot 0.5 起，设置了 `SAVESLOT_TOKEN` 时，`saveslot connect` 等只能由你本人执行的命令会拒绝执行（退出码 6）。

### 自己部署的服务器

你的服务器要是 saveslot 0.5 或更新：技能里用的是 0.5 的工具名，旧版服务器会当作未知工具。启动 DSH 前把 `SAVESLOT_MCP_URL` 设成你服务器的 `/mcp` 地址，并用那台服务器的 profile 签发令牌。

## 升级和卸载

```sh
dsh plugin --profile web add github:fluxvita/saveslot-dsh-plugin   # 升级到最新版
dsh plugin --profile web remove @fluxvita/saveslot-dsh-plugin
```

改完要重启这个 profile，正在运行的还是旧版本。

## 排错

- **看不到 `mcp__saveslot__` 工具**：令牌没填或没读到。确认 `SAVESLOT_TOKEN` 填在了这个 profile 读的地方（DSH 设置或 `~/.dsh/.env`；headless 读环境变量），然后重启 DSH。
- **调用报授权错误**：令牌已撤销或过期。换个新名字重新签发，例如 `saveslot connect http --profile cloud --name "DSH 2"`，替换旧值。
- **`saveslot connect` 退出码 6**：这个 shell 里设置了 `SAVESLOT_TOKEN`。执行 `unset SAVESLOT_TOKEN` 后再试，令牌只放在启动 headless DSH 的地方。
- **调用报未知工具**：服务器比 saveslot 0.5 旧。自己部署的服务器请升级。
- **DSH 看不到你的数据来源**：只能看部分 slot 的连接不能列出或添加数据来源，在 https://app.saveslot.ai 的 **My agents** 把它放宽到全部 slot。自己部署的服务器没配数据来源时，不提供数据来源的工具。
- **插件有没有加载**：`dsh --profile web --dump-config` 里应该有 `# == @fluxvita/saveslot-dsh-plugin` 一层，带 `saveslot-mcp` 和 `saveslot-skill` 两行。

## 要求

DSH 0.2.x；一个 https://saveslot.ai 账号，或你自己部署的 SaveSlot 服务器（saveslot 0.5 或更新）。

## DSH 会怎么用你的记录

- **查**：你问到自己的数字、进度或过去的事，或者要根据这些数据做计划、总结时，它去读你的记录。
- **记**：你让它记下或更正的，它直接记；你提到一条属于已有表的新数据（「午饭 38」），它也直接记，并在回复里用一句话说明记了什么，方便你改或撤销。
- **不记**：你只是在问、在假设、在闲聊，或者是它推断出来、你没说出口的，都不记。
- **建表**：你说要记一类新的事，或你说的事属于已有的 slot 但没有合适的表时，它直接建，建完告诉你建了哪些表、字段和单位。
- **接入数据来源**：你连接的来源和某个 slot 的用途对得上时，它把这个来源的表加进那个 slot，加完告诉你加了什么；看不出该不该加时先问你。这些表只读，行由来源提供。
- **群聊**：在群聊、频道、会议等别人也能看到回复的地方，只有你在那里要求时它才用 SaveSlot。
- **删**分三种：你说记错了或不该有的记录，它撤销（历史保留）；「撤回刚才那次」，它撤回那一次改动；「忘掉我说过的」，它先列出会删掉什么，你同意了才删，这需要签发令牌时加了 `--scope +delete`。
- 没有批量删除：它只删你逐条点名的记录。要清空一张表或整个账号，去 https://app.saveslot.ai 。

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
