import { chromium } from 'playwright-core'
import fs from 'node:fs/promises'
import { performance } from 'node:perf_hooks'
import { createServer } from 'node:http'
import path from 'node:path'

const root = path.resolve(process.env.BUNDLE || 'dist')
const out = process.env.FRAMES || 'artifacts/film2'
const width = Number(process.env.WIDTH || 2816),
  height = Math.floor((width * 9) / 16)
const fps = Number(process.env.FPS || 24)
const n = Number(process.env.LAST || 60 * fps),
  first = Number(process.env.FIRST || 0)
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
}
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const file = path.join(root, url.pathname === '/' ? 'index.html' : url.pathname.slice(1))
  if (!file.startsWith(root + '/')) {
    res.writeHead(403).end()
    return
  }
  try {
    const content = await fs.readFile(file)
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' })
    res.end(content)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: [
    '--enable-unsafe-swiftshader',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
})
try {
  const page = await browser.newPage({ locale: 'ko-KR', viewport: { width, height } })
  page.setDefaultTimeout(180000)
  page.on('pageerror', (e) => console.error(e))
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  await page.goto('http://127.0.0.1:' + server.address().port + '/?test=1&mode=full&static=1')
  await page.waitForFunction(() => !!window.app?.view)
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.ready,
      document.fonts.load('400 120px Heading', '파도우체국'),
      document.fonts.load('400 60px Pen', '모두에게'),
    ])
    app.hud.show(false)
    const canvas = document.createElement('canvas')
    canvas.width = innerWidth
    canvas.height = innerHeight
    const ctx = canvas.getContext('2d', { alpha: false })
    window.canvas = canvas
    window.ctx = ctx
  })
  await page.addScriptTag({ path: process.env.SHOTS || 'tools/shots.js' })
  console.log('Start', width, height, fps, 'fps', first, n, new Date().toISOString())
  let count = 0,
    ms = 0
  const step = Number(process.env.STEP || 1)
  const names = await fs.readdir(out)
  const ready = new Set(names)
  const indices = process.env.FRAME_LIST
    ? process.env.FRAME_LIST.split(',').map(Number)
    : Array.from({ length: Math.ceil((n - first) / step) }, (_, i) => first + i * step)
  for (const i of indices) {
    const id = String(i).padStart(5, '0') + '.jpg'
    if (ready.has(id) && !process.env.REDO) continue
    const start = performance.now()
    const data = await page.evaluate(
      ([i, fps]) => {
        window.take(i / fps, 1 / fps)
        return window.canvas.toDataURL('image/jpeg', 0.965)
      },
      [i, fps],
    )
    if (!data.startsWith('data:image/jpeg') || data.length < 5000) throw Error('Empty frame ' + i)
    await fs.writeFile(
      out + '/' + id + '.part',
      Buffer.from(data.slice(data.indexOf(',') + 1), 'base64'),
    )
    await fs.rename(out + '/' + id + '.part', out + '/' + id)
    const sec = (performance.now() - start) / 1000
    ms += sec
    count++
    console.log(id, sec.toFixed(2), 'avg', (ms / count).toFixed(2), 's', new Date().toISOString())
  }
} finally {
  await browser.close()
  server.close()
}
