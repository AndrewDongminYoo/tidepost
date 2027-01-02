import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({ locale: 'ko-KR', viewport: { width: 1440, height: 900 } })
const origin = process.env.URL || 'http://localhost:5173/'
const errs = []
page.setDefaultTimeout(60000)
page.on('pageerror', (e) => {
  errs.push(e.message)
  console.error(e.message.slice(0, 100))
})
const cmd = async (id) =>
  page
    .locator('button[data-do="' + id + '"]:visible')
    .first()
    .click()
const demo = async (script) => page.evaluate(script)
const snap = async (f, w = 840) => {
  await page.waitForTimeout(300)
  const shot = await page.screenshot({ path: 'artifacts/' + f + '.png' })
  await sharp(shot)
    .resize(w)
    .jpeg({ quality: 91 })
    .toFile('artifacts/' + f + '.jpg')
}
try {
  await page.goto(origin + '?mode=light&test&static')
  await page.waitForSelector('html.loaded')
  await snap('start-course')
  await cmd('course')
  await demo(() => {
    app.clock += 4
    app.draw(1)
  })
  assert(await demo(() => !boat.target && log.mark.id === 0))
  await snap('set-course')
  await page.keyboard.down('ArrowUp')
  await demo(() => {
    for (let n = 0; n < 15; n++) {
      boat.update(0.1, app.controls.read())
      app.clock += 0.1
    }
  })
  await page.keyboard.up('ArrowUp')
  await page.keyboard.down('Space')
  await demo(() => {
    for (let n = 0; n < 8; n++) {
      boat.update(0.1, app.controls.read())
      app.clock += 0.1
    }
    app.draw(1)
  })
  await page.keyboard.up('Space')
  assert.equal(await demo(() => boat.docked?.id), 0)
  await cmd('deliver')
  await cmd('confirm-0')
  await cmd('course')
  await demo(() => {
    app.clock += 4
    app.draw(1)
  })
  await snap('before-trip')
  await cmd('go')
  assert(await demo(() => boat.targetIsland === 1))
  await page.keyboard.down('ArrowLeft')
  await demo(() => {
    boat.update(0.11, app.controls.read())
    app.clock += 1
    app.draw(1)
  })
  await page.keyboard.up('ArrowLeft')
  assert(await demo(() => !boat.target && log.mark.id === 1))
  await page.keyboard.press('KeyH')
  await cmd('map')
  await cmd('select-2')
  await snap('choose-port')
  await cmd('port-2')
  await demo(() => {
    app.clock += 4
    app.draw(1)
  })
  assert(await demo(() => !boat.target && log.mark.id === 2))
  await page.setViewportSize({ width: 390, height: 844 })
  await demo(() => app.draw(1))
  await snap('mob-trip', 390)
  await cmd('map')
  await snap('mob-chart', 390)
  await cmd('close')
  assert.deepEqual(errs, [])
  console.log('Arrow keys to harbor, compass default, helm override, map and mobile passed')
} catch (e) {
  await snap('course-fail')
  console.error(String(e).slice(0, 320))
  process.exitCode = 1
} finally {
  await browser.close()
}
