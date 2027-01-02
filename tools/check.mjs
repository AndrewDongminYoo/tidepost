import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
const origin = process.env.URL || 'http://localhost:5173/'
const page = await browser.newPage({
  locale: 'ko-KR',
  viewport: { width: 1280, height: 800 },
  acceptDownloads: true,
})
page.setDefaultTimeout(45000)
const errors = []
page.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') {
    errors.push(m.text())
    console.error(m.text().slice(0, 220))
  }
})
const open = async () => {
  await page.goto(origin + '?test=1&mode=light')
  await page.waitForFunction(() => !!window.app?.log?.data)
}
const click = (action, scope = 'dialog') =>
  page
    .locator(scope + ' [data-do="' + action + '"]')
    .first()
    .click()
const screenshot = async (name) => {
  await page.waitForTimeout(460)
  await page.screenshot({ path: 'artifacts/' + name + '.png' })
}
const settle = async () =>
  page.evaluate(() => {
    for (let i = 0; i < 430 && boat.target; i++) boat.update(1 / 8)
    if (boat.target) throw Error('failed to arrive')
  })
const chapter = async (n) => page.waitForFunction((n) => window.log?.data?.chapter === n, n)
const modal = async (name) => page.waitForSelector('dialog.' + name + '[open]')
try {
  await open()
  await click('letter', '#mission')
  await modal('letter')
  await screenshot('letter')
  await click('course')
  await click('go', '#mission')
  await page.waitForFunction(() => boat.docked?.id === 0)
  await screenshot('docked')
  for (let i = 0; i < 8; i++) {
    await page.waitForFunction(() => document.querySelector('#mission button[data-do=deliver]'))
    await click('deliver', '#mission')
    await modal('welcome')
    await click('confirm-' + i)
    await chapter(i + 1)
    await modal('delivered')
    if (i === 0) await screenshot('delivered')
    console.log('Letter', i + 1, await page.evaluate(() => [boat.x, boat.z, boat.distance, log.saved]))
    if (i !== 7) {
      await click('course')
      await click('go', '#mission')
      await settle()
    }
  }
  await click('ending')
  await modal('ending')
  await screenshot('ending')
  await click('close')
  await open()
  await chapter(8)
  await click('journal', '#hud')
  await modal('journal')
  await screenshot('keepsakes')
  await click('tab-bottles')
  for (let i = 0; i < 7; i++) {
    await click('bottle-' + i)
    await click('go', '#mission')
    await page.evaluate(() => {
      for (let j = 0; j < 550 && boat.path.length && log.nearbyBottle === -1; j++) boat.update(0.12)
    })
    await page.waitForFunction(() => log.nearbyBottle !== -1 || app.dialogs.current === 'collect')
    if (!(await page.locator('dialog.collect').count())) await page.keyboard.press('KeyE')
    await modal('collect')
    await click('tab-bottles')
  }
  assert.equal(await page.evaluate(() => log.data.found.length), 7)
  await click('close')
  await page.keyboard.press('KeyM')
  await modal('map')
  await click('select-5')
  await screenshot('atlas-course')
  await click('close')
  await page.keyboard.press('KeyV')
  await page.keyboard.down('KeyW')
  await page.waitForTimeout(800)
  await page.keyboard.up('KeyW')
  await page.keyboard.press('Space')
  await click('options', '#hud')
  await modal('options')
  await click('time')
  await click('time-dusk')
  await click('air-rain')
  await click('close')
  await screenshot('weather')
  console.log('Progress', await page.evaluate(() => JSON.stringify(log.data)))
  assert.deepEqual(errors, [])
  console.log('Voyage checks passed')
} catch (e) {
  console.error(e)
  await screenshot('failure')
  process.exitCode = 1
} finally {
  await browser.close()
}
