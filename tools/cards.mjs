import { chromium } from 'playwright-core'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
try {
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
  ]) {
    const page = await browser.newPage({
      locale: 'ko-KR',
      viewport: { width: w, height: h },
      acceptDownloads: true,
      hasTouch: w < 500,
    })
    const errors = []
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e)
    })
    await page.goto((process.env.URL || 'http://localhost:5173/') + '?test=1&mode=light')
    await page.waitForFunction(() => !!window.app?.log)
    await page.evaluate(() => {
      log.data.chapter = 2
    })
    const click = (action) =>
      page
        .locator('[data-do="' + action + '"]:visible')
        .first()
        .click({ timeout: 45000 })
    await click('photo')
    await click('snap')
    await page.locator('textarea').fill('이 바다가 그리워질 때쯤 다시 만나자.')
    await page.locator('input[maxlength]').fill('파도우체국에서')
    await click('stamp-0')
    await page.waitForTimeout(550)
    await page.screenshot({ path: 'artifacts/studio-' + w + '.png' })
    for (const [i, name] of ['wide', 'instant', 'photo'].entries()) {
      await click('layout-' + i)
      const wait = page.waitForEvent('download', { timeout: 45000 })
      await click('download')
      const file = await wait
      const path = 'artifacts/card-' + w + '-' + name + '.png'
      await file.saveAs(path)
      const pic = sharp(path)
      const meta = await pic.metadata()
      console.log(name, meta.width, meta.height)
      assert.equal(meta.width, [1800, 1200, w][i])
      assert.equal(meta.height, [1200, 1532, h][i])
      await pic.resize(700).png().toFile(path.replace('.png', '-sm.png'))
    }
    await click('retake')
    await click('escape')
    await page.waitForSelector('#hud:visible')
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
}
