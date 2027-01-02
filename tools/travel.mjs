import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import sharp from 'sharp'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({ locale: 'ko-KR', viewport: { width: 1440, height: 900 } })
const issues = []
const cmd = (id) =>
  page
    .locator('button[data-do="' + id + '"]:visible')
    .first()
    .click()
page.on('pageerror', (e) => issues.push(e.message))
page.setDefaultTimeout(45000)
try {
  await page.goto((process.env.URL || 'http://localhost:5173/') + '?test&mode=light&static')
  await page.waitForSelector('html.loaded')
  const simulate = () =>
    page.evaluate(() => {
      for (let i = 0; i < 8; i++) {
        const k = log.letter.island
        const p = log.destination.position
        if (i === 2 || i === 4 || i === 6) {
          if (!boat.sail(p, k)) throw Error('path failed')
          for (let j = 0; j < 800 && boat.target; j++)
            log.step(0.1, { turn: 0, brake: false, thrust: 0 })
        } else {
          for (let j = 0; j < 800; j++) {
            log.compass.sight(boat, p, app.clock)
            const a = log.compass.correction
            const brake = log.compass.distance < 3.91 || (Math.abs(a) > 0.65 && boat.speed > 3.1)
            log.step(0.1, {
              turn: Math.abs(a) > 0.204 ? Math.sign(a) : 0,
              thrust: +(Math.abs(a) < 0.551 && !brake),
              brake,
            })
            app.clock += 0.1
            if (boat.docked?.id === k) break
          }
        }
        if (!log.deliver(i)) throw Error('letter ' + i + ' undelivered')
      }
      log.data.found = [0, 1, 3, 5, 6]
      log.data.seen = [0, 1, 2, 3, 4, 5]
      log.data.sailing = true
      log.save()
      app.draw(1)
      return [log.data.trail.fixes.length, log.data.trail.hand, log.data.trail.pilot, boat.distance]
    })
  const [count, hand, pilot, total] = await simulate()
  assert.ok(Math.abs(hand + pilot - total) < 0.00001 && hand > 0 && pilot > 0 && count > 150)
  console.log('Fixes, manual, pilot, total', count, hand, pilot, total)
  await page.reload()
  await page.waitForSelector('html.loaded')
  assert.equal(await page.evaluate(() => log.data.trail.fixes.length), count)
  await page.keyboard.press('j')
  await cmd('travel')
  for (const color of ['day', 'night']) {
    if (color === 'night') await cmd('ink-night')
    await page.waitForSelector('button[data-do=printChart]:enabled')
    await page.waitForTimeout(360)
    await page.screenshot({ path: 'artifacts/folded-' + color + '.jpg', quality: 90 })
    const [file] = await Promise.all([page.waitForEvent('download'), cmd('printChart')])
    const path = 'artifacts/travel-' + color + '.png'
    await file.saveAs(path)
    const pic = sharp(path)
    const { width, height } = await pic.metadata()
    assert.equal(width, 1800)
    assert.equal(height, 2400)
    await pic
      .resize(780)
      .jpeg({ quality: 94 })
      .toFile('artifacts/travel-' + color + '.jpg')
  }
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog.journal')
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await cmd('travel')
    await page.waitForSelector('button[data-do=printChart]:enabled')
    await page.waitForTimeout(300)
    await page.screenshot({ path: 'artifacts/folded-' + width + '.jpg', quality: 91 })
    assert(await page.locator('.pages').evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
    await page.locator('dialog .back-journal').click()
    await page.waitForTimeout(300)
    assert(await page.locator('dialog').evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
  }
  assert.deepEqual(issues, [])
  console.log('Both printable charts, distances, touch widths and restoration checked')
} catch (e) {
  await page.screenshot({ path: 'artifacts/travel-fail.jpg' })
  console.error(String(e).slice(0, 470))
  process.exitCode = 1
} finally {
  await browser.close()
}
