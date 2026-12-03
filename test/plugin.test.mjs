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

test('the provider lists exactly one skill, saveslot', async () => {
  const skills = await registeredProvider().list()
  assert.equal(skills.length, 1)
  assert.equal(skills[0].name, 'saveslot')
  assert.equal(skills[0].provider, 'saveslot')
  assert.deepEqual(skills[0].invocation, { modelInvocable: true, userInvocable: true })
})

test('the provider returns the skill body from skill/saveslot.md', async () => {
  const skill = await registeredProvider().get()
  assert.equal(skill.content, await read('skill/saveslot.md'))
  assert.match(skill.content, /^---\nname: saveslot\n/)
})

test('the skill states when to use SaveSlot without pressing the model', async () => {
  // The skill says when SaveSlot fits and when it does not. It does not press the model to call
  // it ("always", "must", "prefer", "before you answer"), and it does not record guesses.
  const body = (await read('skill/saveslot.md')) + (await read('index.js'))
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

test('the install commands name this package', async () => {
  for (const file of ['README.md', 'README.zh.md', 'docs/DETAIL.md', 'docs/DETAIL.zh.md']) {
    assert.match(await read(file), new RegExp(`plugin --profile \\w+ add ${pkg.name}`), file)
  }
})
