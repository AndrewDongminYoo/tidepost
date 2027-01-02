import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage({
    locale: 'ko-KR',
    viewport: { width: 1000, height: 600 },
    deviceScaleFactor: 1.5,
    acceptDownloads: true,
  })
  const errors = []
  page.setDefaultTimeout(90000)
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 170)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-200))
  })
  await page.goto((process.env.URL || 'http://localhost:4173/') + '?test&static&mode=full')
  await page.waitForFunction(() => window.app?.view)
  const sizes = await page.evaluate(() => {
    const dim = () => [world.el.width, world.el.height, world.el.getBoundingClientRect().width]
    const initial = dim()
    const from = world.project(boat)
    for (let k = 1; k <= 90; k++) app.view.observe(k * 72, true)
    app.draw(0)
    const interactive = dim()
    const to = world.project(boat)
    app.action('photo')
    app.action('snap')
    return { initial, interactive, capture: dim(), drift: Math.hypot(from.x - to.x, from.y - to.y) }
  })
  assert.deepEqual(sizes.initial, [1500, 900, 1000])
  assert.deepEqual(sizes.interactive, [880, 528, 1000])
  assert.deepEqual(sizes.capture, sizes.initial)
  assert(sizes.drift < 0.01)
  await page.waitForFunction(() => app.studio.ready)
  await page.locator('[data-do=layout-2]').click()
  await page.waitForFunction(() => app.studio.ready)
  const down = page.waitForEvent('download')
  await page.locator('[data-do=download]').click()
  const file = await down
  const path = 'artifacts/quality-photo.png'
  await file.saveAs(path)
  const meta = await sharp(path).metadata()
  assert.deepEqual([meta.width, meta.height], [1500, 900])
  const image = sharp(path)
  const { entropy } = await image.stats()
  assert(entropy > 3)
  await image.resize(780).jpeg({ quality: 94 }).toFile('artifacts/quality-photo.jpg')
  await page.keyboard.press('Escape')
  assert.equal(
    await page.evaluate(() => {
      app.draw(0.1)
      return world.el.width
    }),
    880,
  )
  assert.deepEqual(errors, [])
  console.log('Scaled drawing buffer with stable picking. Full resolution capture.', sizes)
} finally {
  await browser.close()
}
