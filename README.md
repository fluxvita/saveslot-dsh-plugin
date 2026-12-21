# SaveSlot for DSH

[中文](README.zh.md)

Connects [DSH](https://github.com/deepseek-ai/deepseek-harness) to [SaveSlot](https://saveslot.ai): the user's long-term record of spending, workouts, budgets, progress and anything else they track, shared by every agent they use, each value with its sources and history.

Ask about your own numbers and progress, get reviews and plans built on your own data, record what you did, and start tracking something new, all in plain language.

## What you can do

- Ask about your own records: "what did I spend on food this month?", "when did I last run?".
- Get a review or a plan built on them: a monthly spending review against your budget, a training plan from last month's workouts.
- Record, correct or undo entries by saying what happened.
- Start tracking something new: ask for it, and DSH sets up the tables and fields (from one of SaveSlot's guides when one fits), then tells you what it created so you can ask for changes.
- See how a record came to be: why a value is what it is, who changed it, what it was before, what changed this week, and what you said that it rests on.
- See what waits for your decision (a conflict between two agents' records, a change awaiting your confirmation) and decide it.
- Bring in data from apps and devices you connected to SaveSlot (data sources): DSH adds their tables to the slot they fit and tells you what it added, and names a source worth connecting, with the page where you connect it.

Example prompts:

- "How much did I spend on eating out this month, and how does that compare with last month?"
- "Did 5×5 squats at 80 kg today."
- "Give me a weekly review of my training."
- "I want to start tracking my blood pressure."
- "The 38 for lunch yesterday was wrong, it was 42."
- "Why is my March rent 5,200? Who changed it?"
- "Which of my connected apps can feed my spending slot?"

## What the plugin adds

- the SaveSlot MCP server (`https://api.saveslot.ai/mcp`), whose tools appear as `mcp__saveslot__*`, such as `mcp__saveslot__slot_list` and `mcp__saveslot__record_write`;
- a `saveslot` skill that tells the model when to read and record, and how to set up the connection;
- a `start-tracking` skill that sets up a new kind of record when you ask for one, and a `progress-review` skill that builds a review or plan on your records, only reading.

You need a SaveSlot account (free at https://saveslot.ai) or your own SaveSlot server on saveslot 0.5 or later.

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

The token can read, record and create tables. It cannot delete what you told SaveSlot unless you add `--scope +delete` ("Delete records"); to let DSH read only, add `--scope read`. Permissions cannot be changed on an issued token: issue a new one. When you issue again, use a new name, such as `--name "DSH 2"`: a name stays taken after its connection is revoked.

Save the token it prints as the DSH credential `SAVESLOT_TOKEN`: in DSH's settings, or as a line `SAVESLOT_TOKEN=<token>` in `~/.dsh/.env`. The headless profile reads it from the environment instead (see below). Then start DSH and ask, for example, "what did I spend on food this month?".

You can see and revoke the connection on **My agents** at https://app.saveslot.ai.

### Headless

The headless profile has no credentials store and reads `SAVESLOT_TOKEN` from its environment. Set it only for the command or service that starts headless DSH, for example from a file only you can read:

```sh
SAVESLOT_TOKEN="$(cat ~/.config/saveslot/dsh-token)" dsh headless "what did I spend on food this month?"
```

Do not export it in your login shell: from saveslot 0.5, `saveslot connect` and the other commands only you run refuse to run while `SAVESLOT_TOKEN` is set (exit code 6).

### Self-hosted server

Your server needs saveslot 0.5 or later: the skills name the tools of 0.5, which an older server answers as unknown tools. Set `SAVESLOT_MCP_URL` to your server's `/mcp` address before starting DSH, and issue the token with that server's profile.

## Update or remove

```sh
dsh plugin --profile web add github:fluxvita/saveslot-dsh-plugin   # update to the latest version
dsh plugin --profile web remove @fluxvita/saveslot-dsh-plugin
```

Restart the profile afterwards; a running one keeps the old version.

## Troubleshooting

- **No `mcp__saveslot__` tools.** The token is missing or was not picked up. Check that `SAVESLOT_TOKEN` is set where your profile reads it (DSH's settings or `~/.dsh/.env`; the environment for headless), then restart DSH.
- **Calls fail with an authorization error.** The token was revoked or has expired. Issue a new one under a new name, such as `saveslot connect http --profile cloud --name "DSH 2"`, and replace the old value.
- **`saveslot connect` exits with code 6.** `SAVESLOT_TOKEN` is set in that shell. Run `unset SAVESLOT_TOKEN` and try again, and keep the token only where headless DSH starts.
- **Calls fail as unknown tools.** The server is older than saveslot 0.5. On a self-hosted server, upgrade it.
- **DSH cannot see your data sources.** A connection limited to some slots cannot list or add them: widen it to every slot on **My agents** at https://app.saveslot.ai. A self-hosted server without data sources does not offer these tools.
- **Is the plugin loaded?** `dsh --profile web --dump-config` shows a `# == @fluxvita/saveslot-dsh-plugin` layer with the rows `saveslot-mcp` and `saveslot-skill`.

## Requirements

DSH 0.2.x. A SaveSlot account at https://saveslot.ai, or your own SaveSlot server on saveslot 0.5 or later.

## What DSH does with your records

- **Reads** them when you ask about your own numbers, progress or past, or want a plan or summary built on them.
- **Records** what you ask it to record or correct, and a new fact you mention that fits one of your tables ("lunch was 38"); its reply says in one line what it recorded, so you can have it changed or undone.
- **Never records** what you only ask about, suppose or chat about, or what it inferred and you did not say.
- **Creates new tables** when you ask to keep a new kind of record, or when what you tell it belongs in one of your slots but none of its tables fits; it then tells you the tables, fields and units it created.
- **Adds a data source's tables** to a slot when a source you connected fits what the slot is for, and tells you afterwards what it added; it asks first when it cannot tell whether the source belongs. These tables are read-only: their rows come from the source.
- **In group chats**, channels, meetings and anywhere else other people can read the replies, it uses SaveSlot only when you ask for it there.
- **Deletes** in three ways: a record you say is wrong or should not exist is revoked (its history kept); "undo that" takes back one change; "forget what I told you" shows what would go and deletes it once you agree, which needs a token issued with `--scope +delete`.
- There is no bulk delete: it removes only entries you name one by one. To clear a table or your whole account, use https://app.saveslot.ai.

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
