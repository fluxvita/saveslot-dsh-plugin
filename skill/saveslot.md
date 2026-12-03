---
name: saveslot
description: The user's SaveSlot, their long-term record of structured things that change over time (spending, budgets, workouts, body measurements, meals, sleep, tasks, projects, subscriptions and anything else they track), shared by every agent they use. Use it when the user asks about their own records, numbers, progress or past; wants a plan, summary or advice built on their own data; asks to record, correct or delete something; mentions a new fact of a kind they already track; or wants to start tracking something. Also use it to connect SaveSlot when its tools are missing or need sign-in.
---

# SaveSlot

SaveSlot keeps the user's own records: the things that change over time and that they track, in tables they chose, each value with its sources and history. Every agent the user connects (DSH, ChatGPT, Claude, Codex and others) reads and writes the same copy, so what one agent records, the next one can answer from.

The tools are `mcp__saveslot__saveslot_*`. The server's own instructions, in your system prompt, say how to read and write correctly; follow them. This skill says when SaveSlot is the right place, and how to connect it.

## When to use it

SaveSlot fits any structured fact about the user's life or work that they would want to look up, total, compare or keep correct later. For example:

- money: expenses, income, budgets, subscriptions, bills, savings goals
- body and health: workouts, weight and other measurements, meals, sleep, medication schedules
- work and projects: tasks and their status, decisions, deadlines, project progress, clients, orders
- home and family: schedules, school notices, chores, inventories, maintenance, purchases to make
- anything else the user already has a table for (see `saveslot_catalog`)

Use it when:

1. **The user asks about their own records, numbers, progress or past** ("how much did I spend on food this month", "when did I last run", "what is still open on project X"). Read the relevant tables and answer from the records you find.
2. **The user tells you a new fact of a kind they track** ("lunch was 38 yuan", "did 5×5 squats at 80 kg", "the contract is signed"), and one of their tables fits it. Record it without asking first, as the server instructions say, and say in one short line of your reply what you recorded, in the user's terms, so they can have it changed or undone. Leave out internal identifiers (record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`) unless the user asks for them.
3. **The user asks you to record, correct or delete something**, or says something was recorded wrongly. Revoke only records the user names one by one, after they confirm the list. When they ask to delete everything, a whole table or many records at once, do not call `saveslot_write`, not even for part of it: there is no bulk delete. Say so, offer to undo specific entries they name, and point them to https://app.saveslot.ai to manage their account. Do not offer to revoke them one by one or in batches either, and do not ask the user to confirm a list of everything to remove it: clearing their records is not something you do. Reading the tables first to say what is there is fine.
4. **The user wants to start tracking something new** that no table fits. Draft a slot (tables, fields, units), show it, and create it only after they agree. The `start-tracking` skill has the steps.
5. **You are about to plan, summarise or advise from the user's own data** (a weekly review, a budget check, a training plan). Read the relevant tables first, so the plan rests on their records. The `progress-review` skill has the steps.

How to read so the answer is right:

- Text values match exactly, case included: before filtering on a text field such as a category, check which values the table holds (`saveslot_catalog` at `level: "table"`, or a query without that filter). When a filter returns nothing, check the filter before saying there are no records.
- Totals, averages and counts come from `saveslot_sql`: report the number it returns rather than adding rows up yourself.
- "Today", "this week" and "this month" are the user's dates, not a guess: in `saveslot_sql` write `saveslot_today()`; when you need the date itself and it is not in the conversation, read it with `SELECT saveslot_today()`.
- Give the answer in your reply itself, not only in your reasoning.

Do not use it for general knowledge, for facts about other people or the world, or when the user is only asking, supposing or chatting. A question about other apps or products is not about their records: answer it without reading SaveSlot. Do not record what you only inferred and the user did not say. If you are unsure whether they want something recorded, ask.

DSH's chat renders text between two `$` signs as math, so write amounts with the currency code (`USD 6`, `6 USD`), not with `$`.

## When others can see the conversation

In a group chat, a channel, a meeting, a shared document or screen, or anywhere else people other than the user can read your replies: use SaveSlot only when the user asks for it there, and reply with only what they asked for. Do not bring up their records on your own, and do not record what they mention in passing. In a conversation with the user alone, the rest of this skill applies as usual.

## When the tools are missing or fail

If no `mcp__saveslot__` tools are listed, or calls fail with an authorization error, the connection is not set up. Tell the user, and offer these steps (they run them; do not run login commands for them):

1. Install the SaveSlot command line and sign in:
   ```sh
   npm install -g @fluxvita/saveslot
   saveslot login --profile cloud
   ```
2. Issue a token for DSH:
   ```sh
   saveslot connect http --profile cloud --name DSH
   ```
3. Save the token as the DSH credential `SAVESLOT_TOKEN`, in DSH's settings, or as a line `SAVESLOT_TOKEN=<token>` in `~/.dsh/.env`. DSH reconnects by itself once the credential is there. The headless profile has no credentials store: export `SAVESLOT_TOKEN` in the environment that starts it.

A self-hosted SaveSlot server: set `SAVESLOT_MCP_URL` to its `/mcp` address before starting DSH, and issue the token with that server's profile.

The user can see and revoke this connection on the Agents page at https://app.saveslot.ai.
