# Developing the plugin

English · [简体中文](DEVELOPMENT.zh.md)

How the plugin is built, how to try a change in DSH, and the checks a pull request must pass. To install and use it, see the [README](README.md). How pull requests are made and reviewed is in [CONTRIBUTING](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.md): Conventional Commit titles, `git commit -s` on every commit, no AI attribution, squash merges.

## What is in it

| File | What it does |
| --- | --- |
| `cordis.patch.yml` | The bundle patch DSH applies when the plugin is installed (`dsh.bundle.patch` in `package.json`). It inserts two rows: `saveslot-mcp`, DSH's own MCP client pointed at SaveSlot, and `saveslot-skill`, this package. |
| `index.js` | Registers the bundled `saveslot` skill with DSH's skills service. |
| `skill/saveslot.md` | The skill body: when SaveSlot fits, when it does not, and how to connect. |
| `locale/`, `docs/DETAIL*.md`, `icon.svg` | The title, summary, detail page and icon DSH shows for the plugin. |

There is no build step: the package ships these files as they are. `@deepseek-ai/dsh-skill` is a peer dependency that DSH provides.

### The token header

The MCP row sends `Authorization: Bearer <token>`. Profiles with a credentials service (web, tui, desktop) expand the template `${credential:SAVESLOT_TOKEN}`; headless has none and fails on a credential template, so the header is a `!!js` expression that reads the environment variable `SAVESLOT_TOKEN` there. Keep both branches when you change it.

### The skill

The skill describes when SaveSlot fits; it does not press the model to use it. No "always", "must", "prefer" or "before you answer", no mention of other tools, and nothing recorded that the user did not say. `test/plugin.test.mjs` checks these words.

The skills and docs name saveslot 0.5's MCP tools (`slot_list`, `record_write` …). The test also checks that every tool they name is in `TOOLS_0_5`, the tool list of saveslot 0.5: when saveslot renames or adds a tool, update that list with the skills, so a stale name fails here rather than in a user's chat.

## Setup

Node 24 (`.nvmrc`) and pnpm (`packageManager` in `package.json`; `corepack enable` provides it).

```sh
pnpm install
pnpm check
```

`pnpm check` runs:

| Script | Checks |
| --- | --- |
| `pnpm test` | The provider, the skill text, the bundle patch, the files `package.json` points at, the locale files. |
| `pnpm pack:check` | What `npm publish` would ship: the files DSH needs, nothing from `test/`, `scripts/` or `.github/`. |
| `pnpm test:dsh` | Installs this directory into a throwaway DSH profile with the real `dsh plugin add` and checks the composed profile (`--dump-config`). |

CI also checks the pull request title (`pnpm title "<title>"`), the sign-offs (`pnpm dco`) and scans for secrets.

## Trying a change in DSH

Install your working copy into a profile; DSH links it, so edits show after a restart:

```sh
dsh plugin --profile web add /absolute/path/to/saveslot-dsh-plugin
dsh --profile web --dump-config   # shows the # == @fluxvita/saveslot-dsh-plugin layer
```

Use a token for a test account, never your own data. Remove the plugin from the profile when you are done (`dsh plugin --profile web remove @fluxvita/saveslot-dsh-plugin`).

To override a setting of the bundle in one profile, add an item with the row's `id` to `$DSH_HOME/profiles/<profile>/cordis.patch.yml`. It replaces the row's whole `config`, so restate every value you need.

## Releasing

Maintainers only. Bump `version` in `package.json` and add its entry to `CHANGELOG.md` in a pull request. After it is merged, run the **release** workflow on `main` with the input `publish`; it waits for an approval in the `npm-publish` environment (required reviewer: Aiden; only `main` may deploy to it), publishes through npm trusted publishing with provenance, and drafts the GitHub release.

No npm token is stored in the repository: npm trusted publishing trades the job's OIDC token for a short-lived token of this package. It is set up once on npmjs.com, in the package's settings under **Trusted publisher**: GitHub Actions, organization `fluxvita`, repository `saveslot-dsh-plugin`, workflow `release.yml`, environment `npm-publish`. A trusted publisher can only be added to a package that exists, so the first version (0.3.0) was published by hand on 12-04 by an owner of the `@fluxvita` scope: `pnpm install --frozen-lockfile && pnpm check && npm publish --access public` on `main` at `v0.3.0`.
