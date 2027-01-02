import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({ locale: 'ko-KR', viewport: { width: 900, height: 650 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('response', (r) => {
  if (r.url().includes('.mp3')) console.log(r.status(), r.url().split('/').at(-1))
})
const states = () =>
  page.evaluate(() => [
    app.audio.active,
    app.audio.playing,
    document.hidden,
    ...[
      app.audio.harbor,
      app.audio.bay,
      ...app.audio.songs,
      app.audio.whistle,
      app.audio.whale,
      app.audio.rain,
    ].map((a) => [a.currentTime, a.paused, a.readyState, a.error?.message]),
  ])
try {
  await page.goto((process.env.URL || 'http://localhost:5173/') + '?test&mode=light&static')
  await page.waitForSelector('html.loaded')
  await page.keyboard.press('KeyH')
  await page.waitForFunction(() =>
    [app.audio.bay, app.audio.harbor, app.audio.songs[0], app.audio.whistle].every(
      (c) => !c.paused && c.readyState >= 2,
    ),
  )
  const levels = await page.evaluate(() => {
    const a = app.audio
    for (let i = 0; i < 36; i++) a.update(0.1, 0, false, 0.5)
    const day = a.songs[0].volume
    log.data.time = 'night'
    log.data.air = 'rain'
    a.update(0.1, 0, false, 0.7)
    const soft = a.songs[0].volume
    for (let i = 0; i < 116; i++) a.update(0.1, 3, false, 0.4)
    return { day, soft, dusk: a.songs[0].volume, night: a.songs[1].volume, rain: a.rain.volume }
  })
  assert(levels.day > 0.3 && levels.day > levels.soft && levels.soft > 0)
  assert(levels.dusk === 0 && levels.night > 0.33 && levels.rain > 0.2)
  await page.waitForFunction(
    () =>
      app.audio.songs[0].paused &&
      [app.audio.rain, app.audio.songs[1]].every((c) => c.readyState >= 2 && !c.paused),
  )
  await page.evaluate(() => {
    Object.assign(boat, { x: 31, z: 61 })
    app.clock = 10
    app.draw(1)
    app.action('horn')
    app.clock += 1.67
    app.frame(performance.now())
  })
  await page.waitForFunction(() => !app.audio.whale.paused && app.audio.whale.currentTime > 0.08)
  const quiet = await page.evaluate(() => {
    const a = app.audio
    const t = a.whale.currentTime
    app.action('horn')
    a.answer()
    if (t > a.whale.currentTime) throw Error('whale voice restarted')
    for (let i = 0; i < 16; i++) a.update(0.1, 0, false, 0.7)
    return a.songs[1].volume
  })
  assert(quiet < 0.2)
  const passed = await page.evaluate(() => {
    const a = app.audio
    a.suspend(true)
    if (![a.whistle, a.whale, ...a.songs, a.rain, a.harbor, a.bay].every((c) => c.paused)) return false
    a.suspend(false)
    if (a.songs[1].paused || a.rain.paused) return false
    log.data.air = 'clear'
    for (let i = 0; i < 26; i++) a.update(0.1, 0, false, 0.6)
    if (!a.rain.paused || a.rain.volume !== 0) return false
    app.action('music')
    if (!a.songs.every((c) => c.paused) || a.bay.paused) return false
    app.action('sound')
    return [a.whistle, a.whale, ...a.songs, a.rain, a.harbor, a.bay].every((c) => c.paused)
  })
  assert(passed)
  assert.deepEqual(errors, [])
  console.log('Audio playback, weather, whale, visibility and toggles passed', levels, quiet)
} catch (e) {
  console.log(errors, await states())
  console.error(String(e.stack).slice(0, 430))
  process.exitCode = 1
} finally {
  await browser.close()
}
