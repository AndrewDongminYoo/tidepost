import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chooseLang } from '../src/text'
import { en } from '../src/text/en'
import { ko } from '../src/text/ko'

function compare(a: unknown, b: unknown, path: string) {
  assert.equal(typeof b, typeof a, path)
  if (typeof a === 'string') {
    assert.ok((b as string).trim(), path + ' is empty')
    if (!/^text\.dialogs\.(language|languages\.ko)$/.test(path))
      assert.doesNotMatch(b as string, /[가-힣]/, path)
  } else if (typeof a === 'function') {
    const args = Array.from({ length: a.length }, (_, i) => String(71 + i))
    const line = (b as (...args: string[]) => string)(...args)
    for (const arg of args) assert.ok(line.includes(arg), path + ' drops a value')
    assert.doesNotMatch(line, /[가-힣]/, path)
  } else if (a && typeof a === 'object') {
    assert.deepEqual(Object.keys(b as object).sort(), Object.keys(a).sort(), path)
    for (const key of Object.keys(a))
      compare(a[key as keyof typeof a], (b as Record<string, unknown>)[key], path + '.' + key)
  }
}
test('the English edition has every Korean entry and no Korean letters', () => {
  compare(ko, en, 'text')
})
test('the address wins over the saved language, and the browser decides a first visit', () => {
  assert.equal(chooseLang('en', 'ko', 'ko-KR'), 'en')
  assert.equal(chooseLang('fr', 'ko', 'en-US'), 'ko')
  assert.equal(chooseLang(null, 'en', 'ko-KR'), 'en')
  assert.equal(chooseLang(null, null, 'ko-KR'), 'ko')
  assert.equal(chooseLang(null, null, 'ko'), 'ko')
  assert.equal(chooseLang(null, 'broken', 'kok-IN'), 'en')
  assert.equal(chooseLang(null, null, 'ja-JP'), 'en')
})
