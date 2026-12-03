/**
 * The bundled skills: `saveslot` (when the model should read and write the user's SaveSlot, and how
 * to connect it), `start-tracking` (set up a new kind of record) and `progress-review` (a review or
 * plan built on the records). Each is one file in skill/, its name and description in its front
 * matter. The MCP server itself is the `saveslot-mcp` row of cordis.patch.yml.
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { BUNDLED_SKILL_RANK } from '@deepseek-ai/dsh-skill'

const PROVIDER_NAME = 'saveslot'
const SKILL_DIR = new URL('./skill/', import.meta.url)
const SKILL_NAMES = ['saveslot', 'start-tracking', 'progress-review']
const RESOURCE_BASE = { kind: 'directory', path: fileURLToPath(SKILL_DIR) }
const INVOCATION = { modelInvocable: true, userInvocable: true }

/** The `name` and `description` lines of a skill file's front matter. */
export function frontMatter(content) {
  const block = /^---\n([\s\S]*?)\n---\n/.exec(content)
  if (!block) throw new Error('A skill file starts with a front matter block.')
  const fields = {}
  for (const line of block[1].split('\n')) {
    const match = /^(\w+): (.+)$/.exec(line)
    if (match) fields[match[1]] = match[2]
  }
  return { name: fields.name, description: fields.description }
}

async function candidate(fileName) {
  const locator = new URL(`${fileName}.md`, SKILL_DIR)
  const { name, description } = frontMatter(await readFile(locator, 'utf8'))
  return {
    name,
    description,
    invocation: INVOCATION,
    provider: PROVIDER_NAME,
    source: 'bundled',
    resourceBase: RESOURCE_BASE,
    rank: BUNDLED_SKILL_RANK,
    locator,
  }
}

const provider = {
  name: PROVIDER_NAME,
  list: () => Promise.all(SKILL_NAMES.map(candidate)),
  async get(selected) {
    const content = await readFile(selected.locator, 'utf8')
    const { name, description } = frontMatter(content)
    return {
      name,
      description,
      invocation: INVOCATION,
      provider: PROVIDER_NAME,
      source: 'bundled',
      resourceBase: RESOURCE_BASE,
      content,
    }
  },
}

export const name = 'saveslot-skill'
export const inject = ['skills']

export function apply(ctx) {
  ctx.skills.registerProvider(() => provider)
}
