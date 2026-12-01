/**
 * The bundled `saveslot` skill: when the model should read and write the user's SaveSlot,
 * and how to connect it. The MCP server itself is the `saveslot-mcp` row of cordis.patch.yml.
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { BUNDLED_SKILL_RANK } from '@deepseek-ai/dsh-skill'

const PROVIDER_NAME = 'saveslot'
const BODY_URL = new URL('./skill/saveslot.md', import.meta.url)
const RESOURCE_BASE = { kind: 'directory', path: fileURLToPath(new URL('./skill/', import.meta.url)) }

const CANDIDATE = {
  name: 'saveslot',
  description:
    "The user's SaveSlot: their long-term record of things that change over time and that they track " +
    '(spending, budgets, workouts, body measurements, meals, sleep, habits, projects, tasks, plans, ' +
    'subscriptions, inventories and other structured data), shared by every agent they use, each value ' +
    'with its sources and history. Use it when the user asks about their own records, numbers, progress ' +
    'or past; tells you a new fact of a kind they track (an expense, a workout, a weight, a task done); ' +
    'asks you to record, correct or delete something; or wants to start tracking something. Also use it ' +
    'to set up the connection when the mcp__saveslot__ tools are missing or fail to authenticate.',
  invocation: { modelInvocable: true, userInvocable: true },
  provider: PROVIDER_NAME,
  source: 'bundled',
  resourceBase: RESOURCE_BASE,
  rank: BUNDLED_SKILL_RANK,
  locator: BODY_URL,
}

const provider = {
  name: PROVIDER_NAME,
  list: () => Promise.resolve([CANDIDATE]),
  async get() {
    return {
      name: CANDIDATE.name,
      description: CANDIDATE.description,
      invocation: CANDIDATE.invocation,
      provider: CANDIDATE.provider,
      source: CANDIDATE.source,
      resourceBase: RESOURCE_BASE,
      content: await readFile(BODY_URL, 'utf8'),
    }
  },
}

export const name = 'saveslot-skill'
export const inject = ['skills']

export function apply(ctx) {
  ctx.skills.registerProvider(() => provider)
}
