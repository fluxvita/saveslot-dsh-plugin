// Installs this directory into a throwaway DSH profile with the real `dsh plugin add`, then checks
// that the composed profile has the two rows the bundle patch adds. Needs no network beyond the
// install and no token.

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const dsh = join(root, 'node_modules', '.bin', 'dsh')
const home = mkdtempSync(join(tmpdir(), 'saveslot-dsh-'))
const env = { ...process.env, DSH_HOME: home }

try {
  execFileSync(dsh, ['plugin', '--profile', 'headless', 'add', root], { env, stdio: 'inherit' })
  const config = execFileSync(dsh, ['--profile', 'headless', '--dump-config'], { env, encoding: 'utf8' })
  const expected = [
    `# == ${pkg.name}`,
    '- id: saveslot-mcp',
    "  name: '@deepseek-ai/dsh-mcp-client'",
    '- id: saveslot-skill',
    `  name: '${pkg.name}'`,
  ]
  const missing = expected.filter((line) => !config.includes(line))
  if (missing.length > 0) {
    console.error(`The composed profile lacks:\n${missing.join('\n')}`)
    process.exit(1)
  }
  console.log('DSH smoke OK: the profile mounts the SaveSlot MCP server and skill.')
} finally {
  rmSync(home, { recursive: true, force: true })
}
