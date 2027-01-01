import { chromium } from 'playwright-core'
import fs from 'node:fs/promises'
import sharp from 'sharp'
import { createServer } from 'vite'

const path = 'artifacts/relight'
await fs.mkdir(path, { recursive: true })
const vite = await createServer({
  server: { host: '127.0.0.1', port: 5179, hmr: false, watch: null, strictPort: true },
  optimizeDeps: { include: ['three'] },
  logLevel: 'error',
})
await vite.listen()
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200))
  })
  await page.goto('http://127.0.0.1:5179/tools/render.html')
  await page.evaluate(async () => {
    window.bake = await import('/tools/bake.ts')
  })
  for (const [type, n, hour] of [
    ['island', 7, 22],
    ['mill', 1, 10],
    ['boat', 48, 10],
    ['boat', 48, 22],
  ]) {
    const parts = []
    const stem = (hour === 22 ? 'night-' : '') + type
    for (let i = 0; i < n; i++) {
      const file = path + '/' + stem + '-' + i + '.png'
      try {
        await fs.access(file)
        if (process.argv.includes('--force')) throw Error()
      } catch {
        const png = await page.evaluate(
          ([type, i, hour]) =>
            window.bake.sprite(type === 'mill' ? 'island' : type, type === 'mill' ? 1 : i, hour, true)
              .png,
          [type, i, hour],
        )
        if (errors.length) throw Error(errors.join(' ').slice(0, 420))
        await fs.writeFile(file, Buffer.from(png.split(',')[1], 'base64'))
      }
      if (type === 'boat') parts.push({ input: file, left: (i % 8) * 320, top: Math.floor(i / 8) * 320 })
      else
        await sharp(file)
          .webp({ quality: 90, alphaQuality: 90 })
          .toFile(path + '/' + stem + '-' + i + '.webp')
      console.log(stem, i, new Date().toISOString())
    }
    if (type === 'boat')
      await sharp({ create: { width: 2560, height: 1920, channels: 4, background: '#00000000' } })
        .composite(parts)
        .webp({ quality: 94, alphaQuality: 94 })
        .toFile(path + '/' + stem + '.webp')
  }
  if (process.argv.includes('--publish')) {
    for (const file of await fs.readdir(path))
      if (file.endsWith('.webp')) await fs.copyFile(path + '/' + file, 'public/sprites/' + file)
  }
} finally {
  await browser.close()
  await vite.close()
}
