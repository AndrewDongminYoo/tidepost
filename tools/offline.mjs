import { chromium } from 'playwright-core'
import path from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const filename = path.resolve(process.argv[2] || 'artifacts/Tidepost.html')
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({
  locale: 'ko-KR',
  viewport: { width: 1120, height: 720 },
  offline: true,
  acceptDownloads: true,
})
// Inject only the one HTML document. No access to the host filesystem or network.
const url = 'http://localhost:39090/Tidepost.html'
let loads = 0
await page.route('**/*', async (route) => {
  if (route.request().url() === url) {
    loads++
    return route.fulfill({ path: filename, contentType: 'text/html; charset=utf-8' })
  }
  return route.abort('internetdisconnected')
})
const issues = []
page.on('pageerror', (e) => {
  issues.push(e.message)
  console.error(e.message.slice(0, 100))
})
page.on('request', (r) => {
  if (r.url() !== url && /^https?:/.test(r.url())) issues.push(r.url().slice(0, 90))
})
page.setDefaultTimeout(45000)
try {
  await page.goto(url)
  await page.waitForSelector('html.loaded')
  const act = async (code) =>
    page
      .locator('button[data-do="' + code + '"]:visible')
      .first()
      .click()
  await page.screenshot({ path: 'artifacts/offline.png' })
  await act('course')
  await act('go')
  await page.waitForSelector('#mission button[data-do=deliver]')
  await act('deliver')
  await act('confirm-0')
  await page.waitForSelector('dialog.delivered')
  await act('close')
  await page.reload()
  await page.waitForSelector('html.loaded')
  assert.match(await page.locator('#mission').innerText(), /바람섬/)
  await act('photo')
  await act('snap')
  await act('stamp-0')
  const downloading = page.waitForEvent('download')
  await act('download')
  const file = await downloading
  await file.saveAs('artifacts/offline-card.png')
  assert((await fs.stat('artifacts/offline-card.png')).size > 66000)
  assert.deepEqual(issues, [])
  assert.equal(loads, 2)
  console.log('No external requests. Offline page, delivery, reload, saved stamp, and PNG export OK.')
} finally {
  await browser.close()
}
