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
    const page = await browser.newPage({ locale: 'ko-KR', viewport: { width: 1140, height: 740 } })
    page.setDefaultTimeout(90000)
    const errors = []
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message.slice(0, 120))
    })
    page.on('console', (m) => {
      if (m.type() === 'error') {
        errors.push(m.text())
        console.error(m.text().slice(-360))
      }
    })
    await page.goto(base + '?mode=' + mode + '&test&static')
    await page.waitForFunction(() => !!window.app?.log)
    for (const [id, title] of [
      [6, 'otters'],
      [7, 'coral'],
    ]) {
      const seen = await page.evaluate((id) => {
        const otter = id === 6
        log.data.chapter = 1
        log.data.time = 'noon'
        log.data.wind = 'calm'
        log.data.sailing = true
        app.clock = otter ? 5.8 : 6.5
        boat.x = otter ? -20 : 92
        boat.z = otter ? -35 : 35
        boat.yaw = otter ? -1.89 : -1.279
        const angle = app.clock * 0.043 + 2.14
        const x = otter ? boat.x + Math.sin(angle) * 5.423 + 0.614 : 92,
          z = otter ? boat.z + Math.cos(angle) * 5.423 - 0.53 : 28.798
        cam.photo = true
        Object.assign(cam, {
          x,
          z,
          azimuth: 0,
          scale: innerHeight / (otter ? 7.5 : 16.35),
          height: otter ? 0.18 : 0.35,
          pitch: 0.676,
        })
        app.hud.show(false)
        world.draw(log, cam, app.clock)
        app.effects.update(log, app.clock)
        return app.studio.find().ids
      }, id)
      assert(seen.includes(id))
      const name = 'artifacts/' + mode + '-' + title
      const shot = await page.screenshot({ path: name + '.png', timeout: 60000 })
      await sharp(shot)
        .resize(768)
        .jpeg({ quality: 94 })
        .toFile(name + '.jpg')
      console.log(mode, title, seen)
    }
    await page.close()
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
