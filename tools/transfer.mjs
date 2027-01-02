import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
const base = process.env.URL || 'http://localhost:4173/'
const file = 'artifacts/save-test.json'
const issues = []
async function open() {
  const page = await browser.newPage({
    locale: 'ko-KR',
    viewport: { width: 820, height: 720 },
    acceptDownloads: true,
  })
  page.setDefaultTimeout(65000)
  page.on('pageerror', (e) => {
    issues.push(e.message)
    console.error(e.message.slice(0, 130))
  })
  await page.goto(base + '?mode=light&test&static')
  await page.waitForFunction(() => window.app?.log?.boat)
  return page
}
const click = async (page, key) =>
  page
    .locator('button[data-do="' + key + '"]:visible')
    .first()
    .click()
try {
  const a = await open()
  await a.evaluate(() => {
    log.data.chapter = 5
    log.data.sailing = true
    log.data.found = [1, 4]
    log.data.wind = 'calm'
    log.data.sound = false
    log.data.mark = { kind: 'field', id: 6 }
    boat.x = -20
    boat.z = -35
    app.clock = 4.3
    app.draw(4)
    app.action('photo')
    app.draw(0.3)
  })
  await click(a, 'snap')
  await a.waitForFunction(() => app.studio.ready)
  await click(a, 'escape')
  await click(a, 'options')
  await click(a, 'transfer')
  const event = a.waitForEvent('download')
  await click(a, 'backup')
  const downloaded = await event
  await downloaded.saveAs(file)
  const state = JSON.parse(await fs.readFile(file, 'utf8'))
  assert.equal(state.record.chapter, 5)
  assert(state.photos.some((p) => p.id === 6))
  await a.close()
  console.log('Saved record and', state.photos.length, 'photographs')
  const b = await open()
  await click(b, 'options')
  await click(b, 'transfer')
  const choose = async (input) => {
    const event = b.waitForEvent('filechooser')
    await click(b, 'restore')
    await (await event).setFiles(input)
  }
  await choose({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"format":"wrong"}'),
  })
  await b.getByText(/파도우체국에서 저장한 JSON/).waitFor()
  assert.equal(await b.evaluate(() => log.data.chapter), 0)
  await choose(file)
  await b.waitForSelector('dialog.incoming')
  await b.screenshot({ path: 'artifacts/incoming.png' })
  assert.equal(await b.evaluate(() => log.data.chapter), 0)
  await click(b, 'transfer')
  assert.equal(await b.evaluate(() => log.data.chapter), 0)
  await choose(file)
  await click(b, 'loadVoyage')
  const restored = await b.evaluate(() => [
    log.data.chapter,
    log.data.seen.includes(6),
    log.data.sound,
    log.data.wind,
    boat.x,
    boat.z,
    log.data.mark.id,
  ])
  assert.deepEqual(restored, [5, true, true, 'calm', -20, -35, 6])
  await b.reload()
  await b.waitForFunction(() => window.app?.log?.boat)
  await b.evaluate(() => app.action('tab-field'))
  assert(await b.locator('.sighting').nth(6).locator('img').count())
  assert.deepEqual(issues, [])
  console.log('Damaged file, preview, cancel, import, retained device options, photo after reload OK.')
} finally {
  await browser.close()
}
