import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
const origin = process.env.URL || 'http://localhost:5173/'
const errors = []
async function visit(options, query = '') {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  page.setDefaultTimeout(45000)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(origin + '?test&mode=light' + query)
  await page.waitForSelector('html.loaded')
  return page
}
const language = (page) => page.evaluate(() => document.documentElement.lang)
// Text, labels and hints: nothing on the screen may fall back to Korean.
const korean = (page) =>
  page.evaluate(() => {
    const shown = [document.title]
    for (const el of document.querySelectorAll('body *')) {
      if (el.matches('[data-do="lang-ko"]') || el.closest('script,style,pre')) continue
      if (el.matches('legend') && el.textContent.startsWith('Language')) continue
      for (const name of ['aria-label', 'title', 'alt', 'placeholder', 'data-hint', 'value'])
        shown.push(el.getAttribute(name) ?? '')
      for (const node of el.childNodes) if (node.nodeType === 3) shown.push(node.data)
    }
    return shown.filter((s) => /[가-힣]/.test(s))
  })
try {
  const home = await visit({ locale: 'ko-KR' })
  assert.equal(await language(home), 'ko')
  assert.match(await home.locator('#mission').innerText(), /등불섬/)
  await home.context().close()
  const asked = await visit({ locale: 'ko-KR' }, '&lang=en')
  assert.equal(await language(asked), 'en')
  await asked.context().close()

  const page = await visit({ locale: 'en-US', viewport: { width: 1280, height: 800 } })
  assert.equal(await language(page), 'en')
  const check = async (where) => assert.deepEqual(await korean(page), [], where)
  const act = (code) =>
    page
      .locator('[data-do="' + code + '"]:visible')
      .first()
      .click()
  const open = (panel) => page.evaluate((panel) => window.app.dialogs.open(panel), panel)
  const toast = (text) => page.locator('#toasts', { hasText: text }).waitFor()
  await check('first view')
  await act('course')
  await toast('Compass set: Lantern Isle')
  for (let i = 0; i < 8; i++) {
    await page.evaluate(() => {
      const { boat, letter } = window.app.log
      window.app.action('pilot-' + letter.island)
      for (let i = 0; i < 900 && boat.target; i++) boat.update(1 / 8)
    })
    await page.waitForSelector('#mission button[data-do=deliver]')
    await check('pier ' + i)
    await act('deliver')
    await check('letter ' + i)
    await act('confirm-' + i)
    await page.waitForSelector('dialog.delivered')
    await check('reply ' + i)
    await act('close')
  }
  await page.evaluate(() => {
    window.app.log.data.found = [0, 1, 2, 3, 4, 5, 6]
    window.app.log.data.seen = [0, 2, 5]
  })
  for (const panel of ['about', 'album', 'collect', 'credits', 'ending', 'field', 'help', 'journal'])
    await open(panel).then(() => check(panel))
  for (const panel of ['map', 'options', 'restart', 'stars', 'time', 'transfer', 'travel', 'visit'])
    await open(panel).then(() => check(panel))
  for (const tab of ['bottles', 'field', 'mail', 'stamps']) {
    await open('journal')
    await act('tab-' + tab)
    await check('logbook ' + tab)
  }
  await act('close')
  await page.evaluate(() => window.app.action('photo'))
  await check('camera')
  await act('snap')
  await page.waitForSelector('.save-print:not([disabled])')
  await check('postcard')
  await act('escape')

  // A change of language must keep the voyage.
  const before = await page.evaluate(() => window.app.log.data.chapter)
  assert.equal(before, 8)
  await open('options')
  await act('lang-ko')
  await page.waitForFunction(() => document.documentElement.lang === 'ko' && window.app?.log?.data)
  assert.equal(await page.evaluate(() => window.app.log.data.chapter), 8)
  assert.equal(new URL(page.url()).searchParams.get('mode'), 'light')
  await page.reload()
  await page.waitForSelector('html.loaded')
  assert.equal(await language(page), 'ko')
  await open('options')
  await act('lang-en')
  await page.waitForFunction(() => document.documentElement.lang === 'en' && window.app?.log?.data)
  assert.equal(await page.evaluate(() => window.app.log.data.chapter), 8)
  await check('after the switch')
  assert.deepEqual(errors, [])
  console.log('English voyage, every panel, the postcard and the language switch OK.')
} finally {
  await browser.close()
}
