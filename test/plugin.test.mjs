// The plugin as DSH loads it: the skill provider that index.js registers, the skill body, and the
// bundle patch that package.json points at.

import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { test } from 'node:test'

import * as plugin from '../index.js'

const root = new URL('../', import.meta.url)
const read = (path) => readFile(new URL(path, root), 'utf8')
const pkg = JSON.parse(await read('package.json'))

function registeredProvider() {
  let factory
  plugin.apply({ skills: { registerProvider: (f) => { factory = f } } })
  assert.equal(typeof factory, 'function', 'apply() registers a skill provider')
  return factory()
}

test('the plugin is a cordis plugin that injects the skills service', () => {
  assert.equal(plugin.name, 'saveslot-skill')
  assert.deepEqual(plugin.inject, ['skills'])
})

const SKILLS = ['saveslot', 'start-tracking', 'progress-review']

test('the provider lists the three skills, named and described by their front matter', async () => {
  const skills = await registeredProvider().list()
  assert.deepEqual(skills.map((s) => s.name), SKILLS)
  for (const skill of skills) {
    const { name, description } = plugin.frontMatter(await read(`skill/${skill.name}.md`))
    assert.equal(skill.name, name)
    assert.equal(skill.description, description)
    assert.ok(description.length > 100, `${name} has a description`)
    assert.equal(skill.provider, 'saveslot')
    assert.deepEqual(skill.invocation, { modelInvocable: true, userInvocable: true })
  }
})

test('the provider returns each skill body from its file in skill/', async () => {
  const provider = registeredProvider()
  for (const listed of await provider.list()) {
    const skill = await provider.get(listed)
    assert.equal(skill.name, listed.name)
    assert.equal(skill.content, await read(`skill/${listed.name}.md`))
    assert.match(skill.content, new RegExp(`^---\\nname: ${listed.name}\\n`))
  }
})

// The MCP tools of saveslot 0.5 (0.5.1 on api.saveslot.ai), as `tools/list` gives them to a
// connection with every permission. `deletion_apply` is listed only with "Delete records", and
// `channel_list`/`channel_tables` only where data sources are configured. `record_lookup` is held
// back in 0.5 and listed to no connection.
const TOOLS_0_5 = [
  'slot_list', 'slot_describe', 'slot_definition',
  'record_read', 'record_sql',
  'history_show', 'history_as_of', 'history_changes',
  'source_find', 'source_get',
  'pending_list', 'pending_show',
  'deletion_preview', 'deletion_apply',
  'record_write', 'record_undo', 'record_upsert',
  'pending_resolve',
  'slot_create', 'slot_change',
  'channel_list', 'channel_tables',
  'skill_read',
]
const DOCS = ['README.md', 'README.zh.md', 'docs/DETAIL.md', 'docs/DETAIL.zh.md']

/** The tool names a text spells out in backticks: `mcp__saveslot__x`, or a bare `group_action`. */
function toolNames(text) {
  const names = new Set()
  for (const m of text.matchAll(/`mcp__saveslot__(\w+)`/g)) names.add(m[1])
  const groups = 'slot|record|history|source|pending|deletion|channel|skill|artifact|saveslot'
  for (const m of text.matchAll(new RegExp(`\`((?:${groups})_\\w+)\``, 'g'))) names.add(m[1])
  return names
}

test('every tool the skills and docs name is a tool of saveslot 0.5', async () => {
  for (const file of [...SKILLS.map((n) => `skill/${n}.md`), ...DOCS]) {
    const body = await read(file)
    const names = toolNames(body)
    if (file.startsWith('skill/')) assert.ok(names.size > 0, `${file} names its tools`)
    for (const name of names) assert.ok(TOOLS_0_5.includes(name), `${file} names \`${name}\`, not a 0.5 tool`)
    // The 0.4 names are gone, `saveslot_*` with them; `saveslot_today()` is SQL, not a tool.
    assert.doesNotMatch(body.replaceAll('saveslot_today()', ''), /(?<!\w)saveslot_[a-z]/, file)
  }
})

// Coverage: every tool of saveslot 0.5 is taught by a skill, so no feature the server has is left
// out of the plugin. A tool the skills leave out on purpose is listed here with the reason; the
// list is empty while the skills name all of them.
const NOT_IN_SKILLS = {}

test('every tool of saveslot 0.5 is named in a skill, or listed with the reason it is not', async () => {
  const named = new Set()
  for (const n of SKILLS) for (const name of toolNames(await read(`skill/${n}.md`))) named.add(name)
  for (const tool of TOOLS_0_5) {
    if (tool in NOT_IN_SKILLS) {
      assert.ok(!named.has(tool), `${tool} is named in a skill, so it is not to be listed as left out`)
      assert.ok(NOT_IN_SKILLS[tool].length > 20, `${tool} is left out with a reason`)
    } else {
      assert.ok(named.has(tool), `no skill names \`${tool}\`: teach it, or list it in NOT_IN_SKILLS with the reason`)
    }
  }
  for (const tool of Object.keys(NOT_IN_SKILLS)) assert.ok(TOOLS_0_5.includes(tool), `${tool} is a 0.5 tool`)
})

test('the saveslot skill says when to use history, sources, pending items and data sources', async () => {
  const body = await read('skill/saveslot.md')
  assert.match(body, /`slot_definition`, change it, and hand it to `slot_change`/)
  assert.match(body, /list the open items with `pending_list`/)
  assert.match(body, /who changed it or what it was before \(`history_show`\)/)
  assert.match(body, /`source_find` to search their words and files, `source_get` for one in full/)
  assert.match(body, /with `record_upsert`, not `record_write`/)
  // Data sources follow the server's "Connected sources" paragraph: a fitting connected source's
  // tables go into the slot in one draft, the user told afterwards; unconnected ones are named
  // with the page where they connect.
  assert.match(body, /add all of its tables to that slot as linked tables in one `slot_change`/)
  assert.match(body, /tell the user afterwards what you added/)
  assert.match(body, /\(`connect_at`\)/)
  for (const file of DOCS) assert.match(await read(file), /data sources|数据来源/, file)
})

test('the saveslot skill points to the two others; progress-review only reads', async () => {
  const main = await read('skill/saveslot.md')
  assert.match(main, /The `start-tracking` skill has the steps/)
  assert.match(main, /The `progress-review` skill has the steps/)
  const tracking = await read('skill/start-tracking.md')
  assert.match(tracking, /Create a slot when the user asks for one/)
  assert.match(tracking, /`skill_read`/)
  assert.match(tracking, /If you are unsure they asked, ask/)
  const review = await read('skill/progress-review.md')
  assert.match(review, /It only reads: nothing is recorded or changed/)
  const writes = TOOLS_0_5.filter((t) => !/^(slot_list|slot_describe|slot_definition|record_read|record_sql|history_\w+|source_\w+|pending_list|pending_show|deletion_preview|channel_\w+|skill_read)$/.test(t))
  for (const name of toolNames(review)) assert.ok(!writes.includes(name), `progress-review names ${name}`)
})

test('the skill states when to use SaveSlot without pressing the model', async () => {
  // The skill says when SaveSlot fits and when it does not. It does not press the model to call
  // it ("always", "must", "prefer", "before you answer"), and it does not record guesses.
  const body = (await Promise.all(SKILLS.map((n) => read(`skill/${n}.md`)))).join('\n') + (await read('index.js'))
  for (const word of ['always', 'must', 'prefer', 'before you answer']) {
    assert.doesNotMatch(body, new RegExp(`\\b${word}\\b`, 'i'), `the skill says "${word}"`)
  }
  assert.match(body, /only asking, supposing or chatting/)
  assert.match(body, /only inferred and the user did not say/)
})

test('the skill keeps the rules the cross-platform runs showed are needed', async () => {
  // Each line answers a failure seen in a host: no offer to clear records one by one, no internal
  // identifiers in replies, case-exact filters checked, totals from SQL, dates from the server,
  // the answer in the reply rather than only in the reasoning.
  const body = await read('skill/saveslot.md')
  assert.match(body, /Do not offer to revoke them one by one or in batches either/)
  assert.match(body, /record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`/)
  assert.match(body, /Text values match exactly, case included/)
  assert.match(body, /report the number it returns rather than adding rows up yourself/)
  assert.match(body, /saveslot_today\(\)/)
  assert.match(body, /Give the answer in your reply itself/)
  // A fact the user mentions is recorded without asking first; shared conversations only on request.
  assert.match(body, /Record it without asking first/)
  assert.match(body, /use SaveSlot only when the user asks for it there/)
  // Revoking takes the user's own naming (R5); deleting comes in three kinds.
  assert.match(body, /an OK to a list you showed them is not/)
  assert.match(body, /`record_undo`/)
  assert.match(body, /`deletion_preview` \(it only reads\)/)
  assert.match(body, /only once they agree to that range, `deletion_apply`/)
})

test('the skill records nothing about a child under 14, and no example is about children', async () => {
  assert.match(await read('skill/saveslot.md'), /Nothing about a child under 14 is recorded either/)
  for (const file of [...SKILLS.map((n) => `skill/${n}.md`), ...DOCS]) {
    const body = (await read(file)).replace(/Nothing about a child under 14 is recorded either[^\n]*/, '')
    assert.doesNotMatch(body, /\b(kids?|child|children|school)\b|孩子|儿童|小孩|学校/i, file)
  }
})

test('the docs say a self-hosted server needs saveslot 0.5, and keep the token out of the login shell', async () => {
  for (const file of ['skill/saveslot.md', ...DOCS]) {
    assert.match(await read(file), /saveslot 0\.5 (or later|或更新)/, file)
  }
  for (const file of DOCS) {
    const body = await read(file)
    assert.doesNotMatch(body, /export `?SAVESLOT_TOKEN/, file)
    assert.match(body, /SAVESLOT_TOKEN="\$\(cat [^)]+\)" dsh headless/, file)
    assert.match(body, /\*\*My agents\*\*/, file)
    assert.doesNotMatch(body, /Agents page|Agent 页面/, file)
  }
})

test('the bundle patch mounts this package and the SaveSlot MCP server', async () => {
  const patch = await read(pkg.dsh.bundle.patch)
  assert.match(patch, /- id: saveslot-mcp\n\s+name: '@deepseek-ai\/dsh-mcp-client'/)
  assert.match(patch, new RegExp(`- id: saveslot-skill\\n\\s+name: '${pkg.name}'`))
  assert.match(patch, /process\.env\.SAVESLOT_MCP_URL \|\| 'https:\/\/api\.saveslot\.ai\/mcp'/)
  assert.doesNotMatch(patch, /Bearer [A-Za-z0-9_-]{12,}/, 'no token in the patch')
})

test('every file package.json points at exists', async () => {
  const paths = [
    pkg.main,
    pkg.icon,
    pkg.dsh.bundle.patch,
    ...Object.values(pkg.exports).filter((p) => !p.includes('*')),
  ]
  for (const path of paths) await access(new URL(path, root))
})

test('the locale files are valid and point at existing detail pages', async () => {
  for (const lang of ['en', 'zh']) {
    const { meta } = JSON.parse(await read(`locale/${lang}.json`))
    assert.equal(meta.title, 'SaveSlot')
    assert.ok(meta.description.length > 0)
    await access(new URL(meta.detail, root))
  }
})

test('the install commands name this repository, the one package.json points at', async () => {
  // Installed from GitHub: DSH's pnpm takes the repository as a git dependency.
  const repo = pkg.repository.url.match(/github\.com\/([\w-]+\/[\w-]+)\.git$/)[1]
  for (const file of ['README.md', 'README.zh.md', 'docs/DETAIL.md', 'docs/DETAIL.zh.md']) {
    assert.match(await read(file), new RegExp(`plugin --profile \\w+ add github:${repo}\\n`), file)
  }
})
