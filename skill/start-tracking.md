---
name: start-tracking
description: Start keeping a new kind of record in the user's SaveSlot, such as expenses, workouts, weight, medication, reading, job applications or a project's tasks. Use when the user wants to start tracking, logging or keeping a record of something that none of their SaveSlot tables holds yet, asks whether SaveSlot can keep such a record, or their SaveSlot is empty and they ask how to begin.
---

# Start tracking something new

Sets up a place in SaveSlot for a new kind of record the user asked to keep, so every agent they use can record and answer from it.

## Tools

- `mcp__saveslot__slot_list`: the slots and tables the user already has.
- `mcp__saveslot__skill_read`: SaveSlot's guides to keeping a kind of record; with an `id`, one guide.
- `mcp__saveslot__slot_create`: create the new slot.
- `mcp__saveslot__slot_change`: add a table to a slot the user already has.
- `mcp__saveslot__channel_list`, `mcp__saveslot__channel_tables`: the apps and devices the user connected, and the tables they offer (only on a server with data sources).
- `mcp__saveslot__record_write`: record the first entries the user gave, after the slot exists.

If these tools are missing, the connection is not set up: the `saveslot` skill says how to connect.

## Steps

1. **Look first.** Read the user's slots with `slot_list`. If an existing table already fits, say which one, and record there; nothing new is needed. If a slot of theirs fits but none of its tables does, add the table with `slot_change` and record there.
2. **Settle that they asked for it.** Create a slot when the user asks for one or to keep records of something no slot fits, not on a mention, a question or a supposition. If you are unsure they asked, ask. If they only ask whether SaveSlot can keep such a record, say yes and what it would hold, and create it once they want it.
3. **Find a guide.** List SaveSlot's guides with `skill_read` and read the one that fits (`skill_read` with its `id`); create what it describes. Only when none fits, draft the smallest slot yourself: one slot with the fewest tables that hold what the user described, each field's type and unit (kg, min, the currency they used), a one-sentence description of what it records and not, and the time zone (ask if you do not know it; do not guess). Name things in the user's words.
4. **Create it** with `slot_create`. It takes effect at once. Show a plan before creating only when the user asks to see one.
5. **Bring in a connected source.** If `channel_list` is listed and one of the sources the user connected holds this kind of record, add its tables to the new slot as the `saveslot` skill says for data sources, and say so.
6. **Record what they already said.** If the user gave entries while asking ("I spent 38 on lunch, start tracking my food spending"), record them with `record_write` now that the slot exists.
7. **Say what was created**: the slot's name, its tables, fields and units, so they can ask for changes, and the entries you recorded.

When the connection cannot create slots (the tool is missing or refuses for a missing permission), tell the user: creating a slot needs a connection that can see every slot and has the permission to create slots; they can widen the slots this connection sees on **My agents** at https://app.saveslot.ai, or issue a new token.

## Output

After creating: the slot's name, its tables with their fields and units in a short list, what you recorded, and an example of how to record in it ("tell me 'ran 5 km in 28 minutes'"). Changes they ask for after that go through `slot_change`.

## Examples

- "I want to start tracking my runs."
- "Help me keep a log of what I spend on my car."
- "Can SaveSlot track my blood pressure readings?"
- "My SaveSlot is empty. Where do I start?"

## Not for

- Facts that fit a table the user has: record them as the `saveslot` skill says.
- Questions about records the user has: the `saveslot` skill, or `progress-review` for a review or plan.
