import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
const base = process.env.URL || 'http://localhost:4173/'
try {
  const page = await browser.newPage({
    locale: 'ko-KR',
    viewport: { width: 1300, height: 870 },
    hasTouch: true,
    acceptDownloads: true,
  })
  page.setDefaultTimeout(60000)
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message.slice(0, 120))
  })
  await page.goto(base + '?mode=light&test&static')
  await page.waitForFunction(() => !!window.app?.log)
  const click = async (name) =>
    page
      .locator('button[data-do="' + name + '"]:visible')
      .first()
      .click()
  const snap = async (name, width) => {
    await page.waitForTimeout(300)
    await sharp(await page.screenshot())
      .resize(width)
      .jpeg({ quality: 92 })
      .toFile('artifacts/end-' + name + '.jpg')
  }
  await page.evaluate(() => {
    app.action('ending')
    if (app.dialogs.current) throw Error('ending accessible early')
    log.data.chapter = 8
    log.data.sailing = true
    log.data.time = 'night'
    app.draw(1)
    app.action('journal')
  })
  await click('ending')
  await page.waitForFunction(() => document.querySelector('.supper-photo img')?.naturalWidth > 0)
  await snap('party', 890)
  for (let i = 0; i < 7; i++) {
    await page.locator('.guest').nth(i).click()
    assert.equal(await page.locator('.guest').nth(i).getAttribute('aria-pressed'), 'true')
  }
  await page.setViewportSize({ width: 360, height: 724 })
  await page.locator('.guest').nth(3).tap()
  await snap('otter', 360)
  await page.getByLabel('다음 이야기', { exact: true }).click()
  await click('souvenir')
  await page.waitForFunction(() => app.studio.ready)
  assert.match(await page.locator('textarea').inputValue(), /아이들/)
  const down = page.waitForEvent('download')
  await click('download')
  const d = await down
  await d.saveAs('artifacts/party.png')
  const pic = sharp('artifacts/party.png')
  const meta = await pic.metadata()
  assert.equal(meta.width, 1800)
  assert.equal(meta.height, 1200)
  await pic.resize(820).jpeg({ quality: 95 }).toFile('artifacts/end-postcard.jpg')
  await click('escape')
  await page.evaluate(() => app.action('photo'))
  await click('snap')
  await page.waitForFunction(() => app.studio.ready)
  assert.doesNotMatch(await page.locator('textarea').inputValue(), /아이들/)
  assert.deepEqual(errors, [])
  console.log('Finale unlock, seven stories, guest postcard and restored draft passed.')
} finally {
  await browser.close()
}
