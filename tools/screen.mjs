import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
const origin = process.env.URL || 'http://localhost:5173/'
const issues = []
async function load(type) {
  const page = await browser.newPage({ locale: 'ko-KR', viewport: { width: 860, height: 563 } })
  page.setDefaultTimeout(100000)
  page.on('pageerror', (e) => issues.push(e.message))
  if (type !== 'loss')
    await page.addInitScript((mode) => {
      const create = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        if (kind === 'webgl2' && (mode === 'unavailable' || this.id === 'sea')) return null
        return create.call(this, kind, ...args)
      }
    }, type)
  await page.goto(origin + '?test&mode=full&static')
  await page.waitForSelector('html.loaded')
  await page.waitForFunction(() => window.app?.log?.boat)
  return page
}
try {
  for (const reason of ['loss', 'unavailable', 'init']) {
    const page = await load(reason)
    if (reason === 'loss') {
      const before = await page.evaluate(() => {
        if (cam.light) throw Error('No GPU scene to lose')
        log.data.sailing = true
        log.data.chapter = 4
        log.step(0.36, { turn: 0, thrust: 1, brake: false })
        app.action('spot-6')
        const ext = world.renderer.getContext().getExtension('WEBGL_lose_context')
        ext.loseContext()
        return [boat.x, boat.z, boat.distance, log.data.trail.hand]
      })
      await page.waitForFunction(() => cam.light && !app.view.unavailable)
      assert.deepEqual(
        await page.evaluate(() => [boat.x, boat.z, boat.distance, log.data.trail.hand]),
        before,
      )
      assert.equal(await page.evaluate(() => log.destination?.name), '해달')
      assert.equal(await page.evaluate(() => log.data.chapter), 4)
      assert(await page.evaluate(() => JSON.parse(localStorage.getItem('tidepost-v1')).chapter === 4))
    }
    assert.equal(await page.evaluate(() => cam.light), true)
    assert.equal(await page.locator('#waterway #sea').count(), 1)
    assert.equal(await page.locator('#waterway #spray').count(), 1)
    const pos = await page.evaluate(() => boat.x)
    await page.keyboard.down('ArrowUp')
    await page.evaluate(() => {
      log.step(0.17, app.controls.read())
      app.draw(1)
    })
    await page.keyboard.up('ArrowUp')
    assert.notEqual(await page.evaluate(() => boat.x), pos)
    await page.mouse.move(422, 237)
    await page.mouse.down()
    await page.mouse.move(449, 161, { steps: 3 })
    assert(await page.evaluate(() => app.controls.read().thrust > 0))
    await page.mouse.up()
    await page.keyboard.press('p')
    await page.keyboard.press('Space')
    await page.waitForSelector('.editor')
    await page.waitForFunction(() => app.studio.ready)
    console.log(reason, 'passed with keyboard, drag and photo')
    await page.close()
  }
  assert.deepEqual(issues, [])
} catch (e) {
  console.error(String(e.stack).slice(0, 520))
  process.exitCode = 1
} finally {
  await browser.close()
}
