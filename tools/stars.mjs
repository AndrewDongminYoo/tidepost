import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
const base = process.env.URL || 'http://localhost:4173/'
try {
  for (const mode of (process.env.MODES || 'light,full').split(',')) {
    const page = await browser.newPage({
      locale: 'ko-KR',
      viewport: { width: 1230, height: 820 },
      hasTouch: true,
      acceptDownloads: true,
    })
    page.setDefaultTimeout(75000)
    const errors = []
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message.slice(0, 160))
    })
    page.on('console', (m) => {
      if (m.type() === 'error') {
        errors.push(m.text())
        console.error(m.text().slice(-280))
      }
    })
    const click = (name) =>
      page
        .locator('dialog button[data-do="' + name + '"]:visible')
        .first()
        .click()
    const snap = async (name, width = 830) => {
      await page.waitForTimeout(315)
      await sharp(await page.screenshot())
        .resize(width)
        .jpeg({ quality: 95 })
        .toFile('artifacts/stars-' + mode + '-' + name + '.jpg')
    }
    await page.goto(base + '?test&static&mode=' + mode)
    await page.waitForFunction(() => !!window.app?.log)
    assert.equal(
      await page.evaluate(async () => {
        app.action('stars')
        if (app.dialogs.current) throw Error('Premature access')
        if (cam.light) await world.moonlight()
        Object.assign(log.data, { chapter: 8, sailing: true, time: 'noon', wind: 'fresh', air: 'snow' })
        app.action('journal')
        return cam.light
      }),
      mode === 'light',
    )
    await click('stars')
    await snap('letter')
    await click('followStars')
    await page.evaluate(() => {
      Object.assign(boat, { x: -4, z: 13, yaw: -0.6 })
      app.clock = 23.5
      app.draw(3)
    })
    await snap('beacon')
    await page.keyboard.press('m')
    assert.equal(await page.locator('dialog .chart-auto').count(), 0)
    await page.keyboard.press('Escape')
    // Use steering alone to reach each successive light.
    const sail = async (n) =>
      page.evaluate((n) => {
        for (let i = 0; i < 890; i++) {
          const guide = log.compass
          guide.sight(boat, log.destination.position, app.clock)
          const abs = Math.abs(guide.correction),
            brake = abs > 0.65 && boat.speed > 3.1
          log.step(0.1, {
            thrust: +(!brake && abs < 0.55),
            turn: abs > 0.204 ? Math.sign(guide.correction) : 0,
            brake,
          })
          app.clock += 0.1
          if (boat.target) throw Error('Automatic pilot engaged')
          app.checkArrival()
          if (log.data.stars === n && (n !== 6 || log.callStar)) break
        }
        app.draw(3)
        return [log.data.stars, log.callStar, log.air, log.hours, log.wind]
      }, n)
    assert.deepEqual(await sail(3), [3, false, 'clear', 22, 'calm'])
    await page.keyboard.press('Escape')
    assert.deepEqual(
      await page.evaluate(() => [log.data.stars, log.onWatch, log.air, log.wind, log.hours]),
      [3, false, 'snow', 'fresh', 12],
    )
    await page.keyboard.press('j')
    await click('stars')
    await click('followStars')
    await page.reload()
    await page.waitForFunction(() => !!window.app?.log)
    if (mode === 'light') await page.evaluate(() => world.moonlight())
    assert.deepEqual(await sail(6), [6, true, 'clear', 22, 'calm'])
    await page.evaluate(() =>
      document.querySelectorAll('[role=status]').forEach((e) => {
        if (e.classList.contains('toast')) e.remove()
      }),
    )
    await snap('last')
    await page.keyboard.press('h')
    await page.keyboard.press('h')
    assert.equal(await page.evaluate(() => log.tailStar), false)
    assert.deepEqual(
      await page.evaluate(() => {
        app.clock += 1.56
        app.frame(performance.now())
        app.clock += 1.88
        app.frame(performance.now())
        return [log.tailStar, !!app.dialogs.current, log.hours, log.wind, cam.light]
      }),
      [true, false, 22, 'calm', mode === 'light'],
    )
    await snap('answer', 1050)
    await page.evaluate(() => {
      app.clock += 4
      app.frame(performance.now())
    })
    await page.waitForSelector('dialog.stars[open]')
    if (mode === 'light') {
      await page.setViewportSize({ width: 360, height: 728 })
      await snap('reward', 360)
      await page.setViewportSize({ width: 1230, height: 820 })
    }
    await click('starPhoto')
    await page.evaluate(() => app.draw(2))
    await page.locator('button[data-do=snap]:visible').click()
    await page.waitForFunction(() => app.studio.ready)
    assert.equal(await page.locator('button[data-do=stamp-8]').getAttribute('aria-pressed'), 'true')
    const file = page.waitForEvent('download')
    await page.locator('button[data-do=download]:visible').click()
    const d = await file
    const filename = 'artifacts/stars-' + mode + '-card'
    await d.saveAs(filename + '.png')
    assert.equal((await sharp(filename + '.png').metadata()).width, 1800)
    await sharp(filename + '.png')
      .resize(930)
      .jpeg({ quality: 95 })
      .toFile(filename + '.jpg')
    await page.keyboard.press('Escape')
    assert.deepEqual(await page.evaluate(() => [log.data.stars, log.hours, log.air, log.wind]), [
      7,
      12,
      'snow',
      'fresh',
    ])
    assert.deepEqual(errors, [])
    console.log(mode, 'seven lights, pause, resume, H, stamp, card and weather passed')
    await page.close()
  }
} finally {
  await browser.close()
}
