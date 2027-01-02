import { chromium } from 'playwright-core'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
try {
  const [name = 'first', w = '1440', h = '900', script, delay] = process.argv.slice(2)
  const page = await browser.newPage({
    locale: 'ko-KR',
    viewport: { width: Number(w), height: Number(h) },
  })
  page.on('pageerror', (e) => console.error('Page error', e))
  page.on('console', (m) => {
    if (m.type() !== 'debug') console.info(m.text().slice(0, 3000))
  })
  await page.goto(process.env.URL || 'http://localhost:5173/?static=1')
  await page.waitForFunction(() => window.world, undefined, { timeout: 45000 })
  if (script) console.log(await page.evaluate(script))
  await page.waitForTimeout(Number(delay || 560))
  await page.screenshot({ path: 'artifacts/' + name + '.png', timeout: 45000 })
} finally {
  await browser.close()
}
