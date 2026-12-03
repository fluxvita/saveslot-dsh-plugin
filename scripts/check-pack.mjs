// Checks what `npm publish` would put in the package: the files DSH needs, and nothing that is
// only for development.

import { execFileSync } from 'node:child_process'

const [result] = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json'], { encoding: 'utf8' }))
const files = new Set(result.files.map((f) => f.path))

const required = [
  'package.json',
  'index.js',
  'cordis.patch.yml',
  'icon.svg',
  'skill/saveslot.md',
  'skill/start-tracking.md',
  'skill/progress-review.md',
  'locale/en.json',
  'locale/zh.json',
  'docs/DETAIL.md',
  'docs/DETAIL.zh.md',
  'README.md',
  'README.zh.md',
  'LICENSE',
]
const problems = required.filter((f) => !files.has(f)).map((f) => `missing ${f}`)
for (const f of files) {
  if (/^(test|scripts|\.github)\//.test(f) || f.startsWith('node_modules/')) problems.push(`must not ship ${f}`)
}

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`npm package OK: ${result.entryCount} files, ${result.size} bytes.`)
