import sharp from 'sharp'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({ locale: 'ko-KR', viewport: { width: 1136, height: 738 } })
page.setDefaultTimeout(40000)
const errors = []
page.on('pageerror', (err) => {
  console.error(err)
  errors.push(err.message)
})
try {
  const url = (process.env.URL || 'http://localhost:5173/') + '?test=1&mode=light&static=1'
  await page.goto(url)
  await page.waitForFunction(() => window.app?.log)
  const action = async (cmd) => page.evaluate((cmd) => app.action(cmd), cmd)
  const click = async (cmd) =>
    page
      .locator('button[data-do="' + cmd + '"]:visible')
      .first()
      .click()
  for (let i = 0; i < 8; i++) {
    await action('tab-field')
    await click('field-' + i)
    await click('spot-' + i)
    await action('go')
    const state = await page.evaluate((i) => {
      if (!boat.target) throw Error('no route for ' + i)
      for (let n = 0; n < 660 && boat.target; n++) boat.update(1 / 8)
      cam.update(log, 5, innerWidth, innerHeight)
      app.action('photo')
      app.draw(0)
      for (let n = 0; n < 86; n++) {
        app.clock = 5 + n * 0.361
        if (app.studio.find().ids.includes(i)) break
      }
      app.draw(0)
      return [i, app.clock, app.studio.find().ids]
    }, i)
    console.log('Wildlife shot', state)
    assert(state[2].includes(i))
    await click('snap')
    await page.waitForFunction(() => app.studio.ready)
    if (i === 0 || i === 7) {
      await click('retake')
      await page.evaluate(() => {
        app.clock += 1.27
        cam.magnify(1.23)
        app.draw(3)
      })
      await click('snap')
      await page.waitForFunction(() => app.studio.ready)
      const choice = page.locator('[data-do=pickShot-' + i + ']')
      const picture = async () =>
        page.evaluate((n) => localStorage.getItem('tidepost-encounter-' + n), i)
      const first = await picture()
      await choice.click()
      assert.equal(await choice.getAttribute('aria-pressed'), 'true')
      const second = await picture()
      assert.ok(first && second && first !== second, 'Stored picture should change when confirmed')
      await choice.click()
      assert.equal(await picture(), first, 'Restore last photo')
      if (i === 7) await choice.click()
    }
    await click('escape')
    const found = await page.evaluate(() => log.data.seen)
    assert(found.includes(i))
  }
  await page.reload()
  await page.waitForFunction(() => window.app?.log)
  await action('tab-field')
  await page.waitForSelector('.gallery')
  await page.waitForTimeout(750)
  console.log('Photos saved', await page.locator('.thumbnail img').count())
  assert.equal(await page.locator('.thumbnail img').count(), 8)
  await page.screenshot({ path: 'artifacts/gallery.png' })
  await click('album')
  await page.waitForSelector('dialog.album [data-do=printChart]:enabled')
  const file = page.waitForEvent('download')
  await click('printChart')
  await (await file).saveAs('artifacts/album.png')
  const sheet = sharp('artifacts/album.png')
  const meta = await sheet.metadata()
  assert.equal(meta.width, 1800)
  assert.equal(meta.height, 2400)
  await sheet.resize(780).jpeg({ quality: 92 }).toFile('artifacts/album.jpg')
  await page.setViewportSize({ width: 350, height: 724 })
  await page.waitForTimeout(320)
  await page.screenshot({ path: 'artifacts/album-mobile.png' })
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog.journal .gallery')
  assert.deepEqual(errors, [])
  console.log('Photo comparison, undo, album and mobile view passed')
} finally {
  await browser.close()
}
