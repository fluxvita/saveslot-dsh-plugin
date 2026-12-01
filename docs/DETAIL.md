# SaveSlot for DSH

[中文](DETAIL.zh.md)

Connects [DSH](https://github.com/deepseek-ai/deepseek-harness) to [SaveSlot](https://saveslot.ai): the user's long-term record of spending, workouts, budgets, progress and anything else they track, shared by every agent they use, each value with its sources and history.

The plugin adds two things to a DSH profile:

- the SaveSlot MCP server (`https://api.saveslot.ai/mcp`), whose tools appear as `mcp__saveslot__saveslot_*`;
- a `saveslot` skill that tells the model when to read and record, and how to set up the connection.

This is a community plugin by FluxVita, not made or endorsed by DeepSeek.

## Install

```sh
dsh plugin --profile web add @fluxvita/saveslot-dsh-plugin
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

## Requirements

DSH 0.2.x. A SaveSlot account at https://saveslot.ai, or your own SaveSlot server.

## Privacy

The plugin sends nothing anywhere by itself. DSH calls the SaveSlot server only when the model uses a SaveSlot tool, with your token. See https://saveslot.ai/privacy.

## Support

support@saveslot.ai

## License

Apache-2.0
