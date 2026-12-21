# Changelog

## 0.5.0

Teaches every tool saveslot 0.5 offers, so the plugin keeps up with what the server can do. Still needs saveslot 0.5 or later on the server.

- Data sources: when the user has connected apps or devices to SaveSlot, `channel_list` shows them and `channel_tables` the tables each offers. A connected source that fits one of the user's slots has all of its tables added to that slot as linked tables in one `slot_change`, and the user is told afterwards what was added; a source worth connecting is named with the page where the user connects it. Starting to track something brings in a connected source that holds it. A connection limited to some slots cannot use data sources; the README says how to widen it.
- How a record came to be: `history_show` (why a value is what it is, who changed it, what it was before, and which write to undo), `history_as_of` (as recorded at a past moment), `history_changes` (what changed over a period, also in progress reviews) and `source_find` / `source_get` (the user's words and files behind a record).
- What waits for the user: `pending_list` lists the open items when the user asks what is waiting for them.
- Changing a slot reads its whole document with `slot_definition`, changes it and hands it to `slot_change`.
- Records fetched in a batch from another tool or service go into a table with a source key through `record_upsert`, so fetching them again adds nothing twice; a device's readings are kept as one summary per activity or day.
- `slot_list`'s common values (categories, payees, places) are used to match the user's words.
- A test checks that every tool of saveslot 0.5 is named in a skill, or listed with the reason it is left out.

## 0.4.0

Needs saveslot 0.5 or later on the server. `https://api.saveslot.ai/mcp` runs 0.5; a self-hosted server on 0.4 answers the tools the skills now name as unknown tools, so upgrade it first.

- The skills, README and detail pages name saveslot 0.5's MCP tools, one job each (`mcp__saveslot__slot_list`, `record_read`, `record_sql`, `record_write`, `slot_create` …) instead of the eleven `saveslot_*` tools, which 0.5 no longer has. A test checks that every tool they name is in 0.5's tool list.
- Starting to track something: when the user asks to keep a kind of record no slot fits, the skill looks for one of SaveSlot's guides (`skill_read`), creates the slot, records what they said and then says its tables, fields and units; it asks first only when unsure they asked for it. A fact that belongs in one of their slots but fits none of its tables gets a new table in that slot.
- Deleting comes in three kinds: a wrong record is revoked, only when the user names it in their own message (an OK to a list the agent showed does not count); "undo that change" uses `record_undo`; "forget what I told you" previews with `deletion_preview` and deletes with `deletion_apply` once the user agrees to the range, which needs a token issued with `--scope +delete`. Still no bulk delete.
- Items waiting for the user (conflicts, changes awaiting confirmation) are told to them and resolved as they decide.
- "If you are unsure whether they want something recorded, ask" is narrowed to what the server's rules say: ask when what decides the record is missing or contradicts itself.
- Nothing about a child under 14 is recorded (their body, health, school or schedule): SaveSlot's service in mainland China does not take children's personal information, so the skill says it is not kept here and writes nothing. The examples about children are gone.
- Connecting: when issuing a token again, use a new name (a revoked connection's name stays taken). For headless DSH, set `SAVESLOT_TOKEN` only for the command that starts it, not in the login shell, where saveslot 0.5's `connect` and other user-only commands refuse with exit code 6; Troubleshooting has that case. The console page is **My agents**.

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
