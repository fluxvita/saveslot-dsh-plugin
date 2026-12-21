# Changelog

## 0.3.1

- The company is written FluxVita Corporation, as on its certificate of incorporation.
- Published to npm as `@fluxvita/saveslot-dsh-plugin` (0.3.0, from `v0.3.0`, was the first version there), and from now on through the release workflow with npm trusted publishing: no npm token is stored, and each version waits for an approval in the `npm-publish` environment.

## 0.3.0

- Two more skills: `start-tracking` sets up a new kind of record (find a fitting table, draft a slot in plain words, create it only after the user agrees, then record what they already said), and `progress-review` builds a review or plan on the user's records (totals from `saveslot_sql`, the period before for comparison, gaps named; it only reads). The `saveslot` skill points to both. Each skill's name and description come from its file's front matter.
- The README and the detail pages say what the plugin does, with example prompts, the account it needs, and links to the privacy policy, the terms and support.
- Install from GitHub (`github:fluxvita/saveslot-dsh-plugin`): the package is not on npm.
- The publisher is named FluxVita Corporation.

## 0.2.0

- A fact the user mentions that fits one of their tables is recorded without asking first, and the reply says in one line what was recorded, so they can have it changed or undone. In a group chat, a channel, a meeting or anywhere else people other than the user can read the replies, the skill uses SaveSlot only when the user asks for it there, and replies with only what they asked for.
- The skill's description names what the user tracks and when to use it (questions about their own records, a plan or advice built on their data, a new fact they mention), as in the other SaveSlot plugins.

## 0.1.0

- First release: the SaveSlot MCP server (`https://api.saveslot.ai/mcp`, or `SAVESLOT_MCP_URL`) and a `saveslot` skill that says when to read and record, and how to connect.
