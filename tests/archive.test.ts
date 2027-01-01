import { test } from 'node:test'
import assert from 'node:assert/strict'
import { packLogbook, readLogbook, pictureUrl } from '../src/game/archive'
import { initial } from '../src/game/log'
import { ISLANDS } from '../src/game/chart'

test('portable records retain island, collectibles and hand steering goals', () => {
  const save = initial()
  save.chapter = 6
  save.seen = [0, 3, 6]
  save.found = [3, 4]
  save.mark = { kind: 'field', id: 6 }
  const archive = packLogbook(save, () => null)
  const decoded = readLogbook(JSON.stringify(archive))
  assert.deepEqual(decoded.record, save)
  assert.equal(decoded.photos.length, 0)
})
test('incorrect files, damaged positions, invalid markers and foreign photo URLs are rejected', () => {
  const a = packLogbook(initial(), () => null)
  const invalid = (obj: unknown) => assert.throws(() => readLogbook(JSON.stringify(obj)))
  invalid(null)
  invalid({ version: 1, record: a.record })
  for (const change of [
    { chapter: 9 },
    { pos: { ...ISLANDS[0], yaw: 1 } },
    { found: [5, 5] },
    { seen: [99] },
    { mark: { kind: 'port', id: 12 } },
    { mark: { kind: 'point', pos: null } },
  ]) {
    invalid({ ...a, record: { ...a.record, ...change } })
  }
  for (const jpeg of [
    'https://example.org/img',
    'data:image/svg+xml,<svg>',
    'data:image/jpeg;base64,zz;z',
    'data:image/jpeg;base64,/9j/"',
    'data:image/jpeg;base64,/9j/' + 'Y'.repeat(512000),
  ]) {
    assert.equal(pictureUrl(jpeg), false)
    invalid({ ...a, record: { ...a.record, seen: [1] }, photos: [{ id: 1, jpeg }] })
  }
})
