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
    const errors = []
    const page = await browser.newPage({
      locale: 'ko-KR',
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    })
    page.setDefaultTimeout(80000)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(-190))
    })
    await page.goto(base + '?test&static&mode=' + mode)
    await page.waitForFunction(() => !!window.app?.log)
    const session = await page.context().newCDPSession(page)
    const events = (type, ...points) =>
      session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: points.map(([x, y], id) => ({ x, y, id })),
      })
    const state = () =>
      page.evaluate(() => [
        cam.shiftX,
        cam.shiftZ,
        cam.targetZoom,
        cam.targetAzimuth,
        app.controls.read().thrust,
        boat.x,
        boat.z,
      ])
    await page.evaluate(() => {
      app.action('course')
      app.hud.update(1)
    })
    assert(
      await page.locator('#steer-hint .touch-only').isVisible(),
      'The gesture stays on the screen after the first button',
    )
    assert.match(await page.locator('#steer-hint').getAttribute('aria-label'), /밀어서 조종/)
    await events('touchStart', [175, 301])
    await events('touchMove', [193, 362])
    assert((await state())[4] > 0.75)
    await events('touchEnd')
    await page.evaluate(() => app.action('photo'))
    const initial = await state()
    await events('touchStart', [200, 331])
    await events('touchMove', [231, 374])
    await events('touchEnd')
    const drag = await state()
    assert(drag[0] < 0 && drag[1] < 0)
    assert.equal(drag[2], initial[2])
    assert.equal(drag[3], initial[3])
    await events('touchStart', [150, 379], [221, 379])
    await events('touchMove', [125, 376], [261, 397])
    await events('touchMove', [160, 379], [282, 392])
    await events('touchEnd')
    const pinch = await state()
    assert(pinch[2] > 1.5)
    assert.equal(pinch[3] !== 0, mode === 'full')
    assert.deepEqual(pinch.slice(4), initial.slice(4))
    await page.evaluate(() => app.action('escape'))
    assert.deepEqual(await state(), initial)
    // A visit to the school after the fifth delivery. The same falling
    // petals should show through the postcard viewfinder on both renderers.
    await page.setViewportSize({ width: 1160, height: 780 })
    await page.evaluate(() => {
      Object.assign(log.data, { chapter: 5, sailing: true, wind: 'fresh' })
      Object.assign(boat, { x: -58.5, z: 64.95, yaw: -1.675 })
      Object.assign(cam, { targetAzimuth: 1.406, targetPitch: 0.516, targetZoom: 1.07 })
      app.clock = 31.791
      app.action('photo')
      app.draw(4)
    })
    assert.equal(await page.evaluate(() => cam.light), mode === 'light')
    const school = await page.screenshot()
    await sharp(school)
      .resize(840)
      .jpeg({ quality: 93 })
      .toFile('artifacts/school-' + mode + '.jpg')
    assert.deepEqual(errors, [])
    await page.close()
    console.log(mode, 'touch helm, pan, pinch, reset and school scene passed')
  }
} finally {
  await browser.close()
}
