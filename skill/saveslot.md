---
name: saveslot
description: The user's SaveSlot, their long-term record of structured things that change over time (spending, budgets, workouts, body measurements, meals, sleep, tasks, projects, subscriptions and anything else they track), shared by every agent they use. Use it when the user asks about their own records, numbers, progress or past; wants a plan, summary or advice built on their own data; asks to record, correct or delete something; mentions a new fact of a kind they already track; or wants to start tracking something. Also use it to connect SaveSlot when its tools are missing or need sign-in.
---

# SaveSlot

SaveSlot keeps the user's own records: the things that change over time and that they track, in tables they chose, each value with its sources and history. Every agent the user connects (DSH, ChatGPT, Claude, Codex and others) reads and writes the same copy, so what one agent records, the next one can answer from.

The tools are `mcp__saveslot__*`, one job each, such as `mcp__saveslot__slot_list` or `mcp__saveslot__record_write`; they need saveslot 0.5 or later on the server. The server's own instructions (rules R1 to R8), in your system prompt, say how to read and write correctly; follow them. This skill says when SaveSlot is the right place, what is particular to DSH, and how to connect it.

## When to use it

SaveSlot fits any structured fact about the user's life or work that they would want to look up, total, compare or keep correct later. For example:

- money: expenses, income, budgets, subscriptions, bills, savings goals
- body and health: workouts, weight and other measurements, meals, sleep, medication schedules
- work and projects: tasks and their status, decisions, deadlines, project progress, clients, orders
- home and family: schedules, chores, inventories, maintenance, purchases to make
- anything else the user already has a slot for (see `slot_list`)

Use it when:

1. **The user asks about their own records, numbers, progress or past** ("how much did I spend on food this month", "when did I last run", "what is still open on project X"). Find the tables with `slot_list` (once a conversation, again only after a schema update notice) and their fields and units with `slot_describe`, then answer from the records you find.
2. **The user tells you a new fact of a kind they track** ("lunch was 38 yuan", "did 5×5 squats at 80 kg", "the contract is signed"), and one of their slots fits it. Record it without asking first with `record_write`, as the server instructions say, and say in one short line of your reply what you recorded, in the user's terms, so they can have it changed or undone. If the slot has no table that fits, add one to that slot with `slot_change` and record there. To change a slot, read its whole document with `slot_definition`, change it, and hand it to `slot_change` with its IDs and `base_version` as they were. Leave out internal identifiers (record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`) unless the user asks for them.
3. **The user asks you to correct or delete something**, or says something was recorded wrongly. There are three kinds:
   - A value is wrong: `record_write` with intent `correct`. A record should not exist: intent `revoke`, only for records the user names one by one in their own message (naming one to remove is both naming and confirming it; an OK to a list you showed them is not).
   - "Undo that change", "put it back as it was": `record_undo` for that write (`history_show` on the record finds which write it was).
   - "Forget what I told you": `deletion_preview` (it only reads), tell them what would go, and only once they agree to that range, `deletion_apply` with the preview's confirmation. A connection without the "Delete records" permission does not have `deletion_apply`: say so; the user can issue a token with `--scope +delete` if they want DSH to do it.

   When they ask to delete everything, a whole table or many records at once, do not call `record_write`, not even for part of it: there is no bulk delete. Say so, offer to revoke specific entries they name, and point them to https://app.saveslot.ai to manage their account. Do not offer to revoke them one by one or in batches either, and do not ask the user to confirm a list of everything to remove it: clearing their records is not something you do. Reading the tables first to say what is there is fine.
4. **The user wants to start tracking something new** that no slot fits. Look for one of SaveSlot's guides with `skill_read`, create the slot with `slot_create`, record what they already said, and then tell them its tables, fields and units so they can ask for changes. The `start-tracking` skill has the steps.
5. **You are about to plan, summarise or advise from the user's own data** (a weekly review, a budget check, a training plan). Read the relevant tables first, so the plan rests on their records. The `progress-review` skill has the steps.
6. **A receipt or a read says an item waits for the user** (a conflict, a change awaiting confirmation, a schema change), or the user asks what is waiting for them. Tell them in that reply; list the open items with `pending_list`, show one with `pending_show` and resolve it with `pending_resolve` as they decide. An item marked as the user's own is theirs to confirm: hand them its `confirm_url`, or `reject` it if they do not want it.
7. **The user asks how a record came to be**: why a value is what it is, who changed it or what it was before (`history_show`); what was recorded as of a past moment (`history_as_of`); what changed in a table over a period, "since I last looked" (`history_changes`); or what they said or gave that a record rests on (`source_find` to search their words and files, `source_get` for one in full).
8. **The user has connected apps or devices to SaveSlot** (data sources: an app or a device whose data SaveSlot keeps in sync), or a slot would gain from one. `channel_list` shows the sources, which are connected and when each last synced; `channel_tables` shows the tables a source offers. When a connected source fits what one of their slots is for, add all of its tables to that slot as linked tables in one `slot_change` (each table's `link` as `channel_tables` gives it), and tell the user afterwards what you added; when two sources record the same kind of thing, add both, under different table names; ask first only when you cannot tell whether a source belongs. Linked tables are read like any other (`record_read`, `record_sql`) and are read-only. When a slot would gain from a source they have not connected, name a few, each with the page where they connect it (`connect_at`). A connection that sees only some slots cannot use data sources: the user widens it on **My agents** at https://app.saveslot.ai. A server with no data sources does not list these tools.

How to read so the answer is right:

- Rows, such as the latest few entries, come from `record_read` (ordered by time, with a limit); totals, averages, counts, joins and time windows from `record_sql`: report the number it returns rather than adding rows up yourself.
- Text values match exactly, case included: before filtering on a text field such as a category, check which values the table holds (`slot_describe`, or a `record_read` without that filter). When a filter returns nothing, check the filter before saying there are no records.
- "Today", "this week" and "this month" are the user's dates, not a guess: in `record_sql` write `saveslot_today()`; when you need the date itself and it is not in the conversation, read it with `SELECT saveslot_today()`.
- `slot_list` also shows each slot's common values (categories, payees, places): use them to match the user's words.
- Give the answer in your reply itself, not only in your reasoning.

Records you fetched in a batch with another tool (an export, a file, another service) go into a table that declares a source key with `record_upsert`, not `record_write`: fetching the same batch again then changes nothing. A device's readings are kept as one summary per activity or day, not reading by reading.

Do not use it for general knowledge, for facts about other people or the world, or when the user is only asking, supposing or chatting. A question about other apps or products is not about their records: answer it without reading SaveSlot. Do not record what you only inferred and the user did not say. If what decides a record is missing or contradicts itself, ask before recording. Nothing about a child under 14 is recorded either (their body, health, school or schedule): SaveSlot's service in mainland China does not take children's personal information, so say it is not kept here and do not write it.

DSH's chat renders text between two `$` signs as math, so write amounts with the currency code (`USD 6`, `6 USD`), not with `$`, also when quoting the user's words or a source that has `$` in it.

## When others can see the conversation

In a group chat, a channel, a meeting, a shared document or screen, or anywhere else people other than the user can read your replies: use SaveSlot only when the user asks for it there, and reply with only what they asked for. Do not bring up their records on your own, and do not record what they mention in passing. In a conversation with the user alone, the rest of this skill applies as usual.

## When the tools are missing or fail

If no `mcp__saveslot__` tools are listed, or calls fail with an authorization error, the connection is not set up. Tell the user, and offer these steps (they run them; do not run login or connect commands for them):

1. Install the SaveSlot command line and sign in:
   ```sh
   npm install -g @fluxvita/saveslot
   saveslot login --profile cloud
   ```
2. Issue a token for DSH:
   ```sh
   saveslot connect http --profile cloud --name DSH
   ```
   A name stays taken after its connection is revoked: when issuing again, use a new one, such as `--name "DSH 2"` (`saveslot connection list` shows the names in use).
3. Save the token as the DSH credential `SAVESLOT_TOKEN`, in DSH's settings, or as a line `SAVESLOT_TOKEN=<token>` in `~/.dsh/.env`. DSH reconnects by itself once the credential is there. The headless profile has no credentials store: set `SAVESLOT_TOKEN` only for the command or service that starts headless DSH, not in the user's login shell, where it makes `saveslot connect` and the other commands only the user runs refuse with exit code 6.

The token reads, records and creates slots. It does not delete what the user told it ("Delete records", `--scope +delete` when issuing). When a call is refused for a missing permission, say which one; permissions cannot be changed on an issued token, so the user issues a new one. A connection that sees only some slots can have its slots widened on **My agents** at https://app.saveslot.ai; that page does not add permissions.

A self-hosted SaveSlot server: it needs saveslot 0.5 or later. Set `SAVESLOT_MCP_URL` to its `/mcp` address before starting DSH, and issue the token with that server's profile.

The user can see and revoke this connection on **My agents** at https://app.saveslot.ai.
