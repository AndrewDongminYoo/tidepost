import { chromium } from 'playwright-core'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
const base = process.env.URL || 'http://localhost:4173/'
try {
  for (const mode of (process.env.MODES || 'light,full').split(',')) {
    const page = await browser.newPage({ locale: 'ko-KR', viewport: { width: 1280, height: 810 } })
    page.setDefaultTimeout(90000)
    const errors = []
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message.slice(0, 100))
    })
    page.on('console', (m) => {
      if (m.type() === 'error') {
        errors.push(m.text())
        console.error(m.text().slice(-360))
      }
    })
    await page.goto(base + '?mode=' + mode + '&test&static')
    await page.waitForFunction(() => !!window.app?.log)
    const sample = async (name, k, t = 12) => {
      const out = await page.evaluate(
        async ([k, t]) => {
          if (cam.light) await world.moonlight()
          log.data.chapter = 1
          log.data.time = k === 'noon' ? 'noon' : 'night'
          log.data.wind = k === 'noon' ? 'auto' : k
          app.clock = t + Number(k === 'fresh')
          app.draw(1)
          return [cam.light, log.sea.glitter, log.sea.bearing, log.sea.waves]
        },
        [k, t],
      )
      assert.equal(out[0], mode === 'light')
      assert.equal(out[1], k === 'calm' ? 1 : 0)
      console.log(mode, name, out)
      const filename = 'artifacts/sea-' + mode + '-' + name
      const shot = await page.screenshot({ path: filename + '.png', timeout: 65000 })
      await sharp(shot)
        .resize(865)
        .jpeg({ quality: 94 })
        .toFile(filename + '.jpg')
    }
    await sample('stars', 'calm')
    await sample('chop', 'fresh')
    await sample('sun', 'noon', 1.6)
    if (mode === 'light') {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.evaluate(() => app.action('time'))
      for (const act of ['time-night', 'wind-calm'])
        await page.locator('[data-do="' + act + '"]').click()
      await page.waitForTimeout(450)
      await page.screenshot({ path: 'artifacts/wind-mobile.png' })
      await page.locator('dialog button.primary[data-do=close]').click()
      await page.evaluate(() => app.draw(0.5))
      await page.waitForTimeout(300)
      await page.screenshot({ path: 'artifacts/stars-mobile.png' })
    }
    await page.close()
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
