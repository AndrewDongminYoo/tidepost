import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({
  locale: 'ko-KR',
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: 'reduce',
})
const errors = []
page.setDefaultTimeout(75000)
page.on('pageerror', (e) => errors.push(e.message))
const read = () => page.evaluate(() => [log.data.mark?.kind, log.destination?.name, !!boat.target])
const go = async (s) =>
  page.evaluate((s) => {
    app.action(s)
    app.clock += 1
    app.draw(0.71)
  }, s)
const tap = async (s, prefix = 'dialog') =>
  page
    .locator(prefix + ' [data-do="' + s + '"]:visible')
    .first()
    .tap()
try {
  await page.goto((process.env.URL || 'http://localhost:5173/') + '?test&static&mode=light')
  await page.waitForSelector('html.loaded')
  await go('spot-6')
  assert.deepEqual(await read(), ['field', '해달', false])
  assert.equal(await page.locator('.toast').evaluate((el) => getComputedStyle(el).opacity), '1')
  await tap('map', '#helm')
  assert.equal(await page.locator('.chart-place h3').innerText(), '해달')
  await page.screenshot({ path: 'artifacts/field-pin.jpg' })
  await tap('unmark')
  assert.deepEqual(await read(), [undefined, '등불섬', false])
  await go('spot-0')
  await go('map')
  assert.equal(await page.locator('.chart-place h3').innerText(), '괭이갈매기')
  await tap('go')
  await go('map')
  assert.equal(await page.locator('.chart-actions .primary').innerText(), '항해 멈추기')
  await tap('stop')
  assert.deepEqual(await read(), ['field', '괭이갈매기', false])
  await page.keyboard.press('Escape')
  assert.deepEqual(await read(), [undefined, '등불섬', false])
  await go('bottle-2')
  await go('map')
  assert.equal(await page.locator('.chart-place h3').innerText(), '유리병 편지')
  await tap('select-4')
  await tap('port-4')
  assert.deepEqual(await read(), ['port', '꽃비섬', false])
  await page.setViewportSize({ width: 320, height: 608 })
  await go('spot-5')
  await go('map')
  await page.waitForTimeout(180)
  await page.screenshot({ path: 'artifacts/field-pin-small.jpg' })
  assert(await page.locator('dialog').evaluate((d) => d.scrollWidth === d.clientWidth))
  await tap('unmark')
  // An accidental detour at the dock must never obscure the recipient's action.
  await page.evaluate(() => {
    boat.sail(log.destination.position)
    while (boat.target) log.step(0.12, { turn: 0, thrust: 0, brake: false })
    app.action('spot-5')
    app.clock = 18
    app.draw(2)
  })
  assert.equal(await page.locator('#steer-hint').isVisible(), false)
  await tap('deliver', '#bottom')
  assert(await page.locator('dialog.welcome').isVisible())
  await tap('confirm-0')
  assert.equal(await page.evaluate(() => log.data.chapter), 1)
  assert.deepEqual(errors, [])
  console.log(
    'Correct atlas targets, unmark and resume by touch/keyboard, delivery at detour, reduced motion passed',
  )
} catch (e) {
  await page.screenshot({ path: 'artifacts/marks-fail.jpg' })
  console.error(String(e.stack).slice(0, 440))
  process.exitCode = 1
} finally {
  await browser.close()
}
