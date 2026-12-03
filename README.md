# SaveSlot for DSH

[中文](README.zh.md)

Connects [DSH](https://github.com/deepseek-ai/deepseek-harness) to [SaveSlot](https://saveslot.ai): the user's long-term record of spending, workouts, budgets, progress and anything else they track, shared by every agent they use, each value with its sources and history.

Ask about your own numbers and progress, get reviews and plans built on your own data, record what you did, and start tracking something new, all in plain language.

## What you can do

- Ask about your own records: "what did I spend on food this month?", "when did I last run?".
- Get a review or a plan built on them: a monthly spending review against your budget, a training plan from last month's workouts.
- Record, correct or undo entries by saying what happened.
- Start tracking something new: DSH drafts the tables and fields, and creates them once you agree.

Example prompts:

- "How much did I spend on eating out this month, and how does that compare with last month?"
- "Did 5×5 squats at 80 kg today."
- "Give me a weekly review of my training."
- "I want to start tracking my blood pressure."
- "The 38 for lunch yesterday was wrong, it was 42."

## What the plugin adds

- the SaveSlot MCP server (`https://api.saveslot.ai/mcp`), whose tools appear as `mcp__saveslot__saveslot_*`;
- a `saveslot` skill that tells the model when to read and record, and how to set up the connection;
- a `start-tracking` skill that sets up a new kind of record with your agreement, and a `progress-review` skill that builds a review or plan on your records, only reading.

You need a SaveSlot account (free at https://saveslot.ai) or your own SaveSlot server.

This is a community plugin by FluxVita Corporation, not made or endorsed by DeepSeek.

## Install

```sh
dsh plugin --profile web add github:fluxvita/saveslot-dsh-plugin
```

Use the profile you start DSH with (`web`, `tui`, …).

## Connect your SaveSlot

DSH connects with a token you issue from the SaveSlot command line:

```sh
npm install -g @fluxvita/saveslot
saveslot login --profile cloud
saveslot connect http --profile cloud --name DSH
```

The token can read, record and create tables. To let DSH read only, add `--scope read` to the `connect` command.

Save the token it prints as the DSH credential `SAVESLOT_TOKEN`: in DSH's settings, or as a line `SAVESLOT_TOKEN=<token>` in `~/.dsh/.env`. The headless profile has no credentials store: export `SAVESLOT_TOKEN` in the environment that starts it. Then start DSH and ask, for example, "what did I spend on food this month?".

You can see and revoke the connection on the Agents page at https://app.saveslot.ai.

### Self-hosted server

Set `SAVESLOT_MCP_URL` to your server's `/mcp` address before starting DSH, and issue the token with that server's profile.

## Update or remove

```sh
dsh plugin --profile web add github:fluxvita/saveslot-dsh-plugin   # update to the latest version
dsh plugin --profile web remove @fluxvita/saveslot-dsh-plugin
```

Restart the profile afterwards; a running one keeps the old version.

## Troubleshooting

- **No `mcp__saveslot__` tools.** The token is missing or was not picked up. Check that `SAVESLOT_TOKEN` is set where your profile reads it (DSH's settings or `~/.dsh/.env`; the environment for headless), then restart DSH.
- **Calls fail with an authorization error.** The token was revoked or has expired. Issue a new one with `saveslot connect http --profile cloud --name DSH` and replace the old value.
- **Is the plugin loaded?** `dsh --profile web --dump-config` shows a `# == @fluxvita/saveslot-dsh-plugin` layer with the rows `saveslot-mcp` and `saveslot-skill`.

## Requirements

DSH 0.2.x. A SaveSlot account at https://saveslot.ai, or your own SaveSlot server.

## What DSH does with your records

- **Reads** them when you ask about your own numbers, progress or past, or want a plan or summary built on them.
- **Records** what you ask it to record or correct, and a new fact you mention that fits one of your tables ("lunch was 38"); its reply says in one line what it recorded, so you can have it changed or undone.
- **Never records** what you only ask about, suppose or chat about, or what it inferred and you did not say.
- **Creates new tables** only after you agree to the draft it shows you.
- **In group chats**, channels, meetings and anywhere else other people can read the replies, it uses SaveSlot only when you ask for it there.
- There is no bulk delete: it undoes only entries you name. To clear a table or your whole account, use https://app.saveslot.ai.

## Privacy

The plugin sends nothing anywhere by itself. DSH calls the SaveSlot server only when the model uses a SaveSlot tool, with your token.

- Privacy policy: https://saveslot.ai/privacy
- Terms: https://saveslot.ai/terms

## Contributing

See [DEVELOPMENT.md](DEVELOPMENT.md) for working on the plugin and running its checks, and [CONTRIBUTING](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.md) for how pull requests are made and reviewed.

## Support

support@saveslot.ai, or https://saveslot.ai/support.

## License

Apache-2.0
