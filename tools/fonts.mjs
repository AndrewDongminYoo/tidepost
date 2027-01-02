import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({ locale: 'ko-KR', viewport: { width: 1440, height: 900 } })
page.setDefaultTimeout(60000)
const fontLoads = []
try {
  let unlock
  const hold = new Promise((resolve) => (unlock = resolve))
  await page.route('**/*.woff2', async (r) => {
    const filename = r.request().url().split('/').at(-1)
    fontLoads.push(filename)
    if (filename.startsWith('Port') || filename.startsWith('Letter')) await hold
    return r.continue()
  })
  await page.addInitScript(() => {
    const first = new MutationObserver(() => {
      if (!document.documentElement.classList.contains('loaded')) return
      const ui = document.querySelector('.brand')
      window.onReveal = {
        logo: !!ui,
        fonts: Array.from(document.fonts).map((f) => [f.family, f.status]),
      }
      first.disconnect()
    })
    first.observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] })
  })
  await page.goto((process.env.URL || 'http://localhost:4173/') + '?mode=light&test&static', {
    waitUntil: 'domcontentloaded',
  })
  await page.waitForTimeout(1650)
  assert.equal(await page.locator('#departure').isVisible(), true)
  assert.equal(await page.locator('#app').isVisible(), false)
  unlock()
  await page.waitForSelector('html.loaded')
  const result = await page.evaluate(() => window.onReveal)
  assert.equal(result.logo, true)
  for (const face of ['Port', 'Digits', 'Heading', 'Book', 'Pen'])
    assert(
      result.fonts.some(([n, v]) => n === face && v === 'loaded'),
      face,
    )
  await page.evaluate(() => document.fonts.ready)
  assert.equal(fontLoads.length, 6)
  assert.equal(new Set(fontLoads).size, 6)
  assert.equal(result.fonts.filter(([n, v]) => n === 'Pen' && v === 'loaded').length, 2)
  const stats = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter((x) => x.name.endsWith('.woff2'))
      .map((e) => e.decodedBodySize),
  )
  assert(stats.reduce((a, b) => a + b, 0) < 450000, 'Korean and Latin fonts exceed loading budget')
  assert(!fontLoads.some((n) => n.startsWith('gamja-flower-korean')))
  await page.evaluate(() => app.action('photo'))
  await page.evaluate(() => document.fonts.ready)
  assert.equal(fontLoads.length, 7)
  assert.equal(
    await page.evaluate(() => document.fonts.check('400 42px Postcard', '귤꿀떡과 쫀득쫀득한 찹쌀')),
    true,
  )
  console.log(
    'First reveal in all 6 faces. Initial font bytes:',
    stats.reduce((a, b) => a + b, 0),
    'Full postcard handwriting loaded on demand.',
  )
} finally {
  await browser.close()
}
