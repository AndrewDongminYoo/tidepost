import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

test('the shipped font subsets cover the Korean copy in each scene', () => {
  const syllables = readFileSync('src/assets/type/syllables.txt', 'utf8')
  const paths = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((p) => /\.(ts|css)$/.test(p))
    .map((p) => join('src', p))
  const source = paths
    .concat('index.html', 'tools/shots.js')
    .map((p) => readFileSync(p, 'utf8'))
    .join('')
  const missing = [...new Set(source.match(/[가-힣]/g))].filter((c) => !syllables.includes(c))
  assert.deepEqual(
    missing,
    [],
    'Run python3 tools/subset_fonts.py for new syllables: ' + missing.join(''),
  )
})
