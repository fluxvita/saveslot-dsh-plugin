# SaveSlot for DSH

[中文](README.zh.md)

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

## Update or remove

```sh
dsh plugin --profile web update @fluxvita/saveslot-dsh-plugin
dsh plugin --profile web remove @fluxvita/saveslot-dsh-plugin
```

Restart the profile afterwards; a running one keeps the old version. DSH installs plugins with pnpm, which skips a version published within the last day: to get a new release at once, add the version, as in `@fluxvita/saveslot-dsh-plugin@0.1.0`.

## Troubleshooting

- **No `mcp__saveslot__` tools.** The token is missing or was not picked up. Check that `SAVESLOT_TOKEN` is set where your profile reads it (DSH's settings or `~/.dsh/.env`; the environment for headless), then restart DSH.
- **Calls fail with an authorization error.** The token was revoked or has expired. Issue a new one with `saveslot connect http --profile cloud --name DSH` and replace the old value.
- **Is the plugin loaded?** `dsh --profile web --dump-config` shows a `# == @fluxvita/saveslot-dsh-plugin` layer with the rows `saveslot-mcp` and `saveslot-skill`.

## Requirements

DSH 0.2.x. A SaveSlot account at https://saveslot.ai, or your own SaveSlot server.

## Privacy

The plugin sends nothing anywhere by itself. DSH calls the SaveSlot server only when the model uses a SaveSlot tool, with your token. See https://saveslot.ai/privacy.

## Contributing

See [DEVELOPMENT.md](DEVELOPMENT.md) for working on the plugin and running its checks, and [CONTRIBUTING](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.md) for how pull requests are made and reviewed.

## Support

support@saveslot.ai

## License

Apache-2.0
