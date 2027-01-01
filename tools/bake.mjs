import { chromium } from 'playwright-core'
import fs from 'node:fs/promises'
import sharp from 'sharp'
await fs.mkdir('artifacts', { recursive: true })
const folder = 'public/sprites'
await fs.mkdir(folder, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e))
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(-800))
  })
  await page.goto((process.env.URL || 'http://localhost:5173/') + 'tools/render.html')
  await page.evaluate(async () => {
    window.bake = await import('/tools/bake.ts')
  })
  const manifests = {}
  for (const [type, n] of [
    ['island', 7],
    ['rock', 5],
    ['boat', 48],
  ]) {
    if (process.env.ONLY && type !== process.env.ONLY) continue
    const parts = []
    for (let i = 0; i < n; i++) {
      const base = type + '-' + i
      const file = 'artifacts/' + base + '.png'
      try {
        await fs.access(file)
        if (process.argv.includes('--force') || process.argv.includes('--' + type)) throw Error()
      } catch {
        const result = await page.evaluate(([type, i]) => window.bake.sprite(type, i), [type, i])
        const { png, ...meta } = result
        await fs.writeFile(file, Buffer.from(png.slice(png.indexOf(',') + 1), 'base64'))
        await fs.writeFile('artifacts/' + base + '.json', JSON.stringify(meta))
      }
      const meta = JSON.parse(await fs.readFile('artifacts/' + base + '.json'))
      manifests[type] ??= []
      manifests[type].push(meta)
      if (type !== 'boat') {
        await sharp(file)
          .webp({ quality: 91, alphaQuality: 90 })
          .toFile(folder + '/' + base + '.webp')
      } else parts.push({ input: file, left: (i % 8) * 320, top: Math.floor(i / 8) * 320 })
      console.log(base, 'baked', new Date().toISOString())
    }
    if (type === 'boat')
      await sharp({ create: { width: 2560, height: 1920, channels: 4, background: '#00000000' } })
        .composite(parts)
        .webp({ quality: 94, alphaQuality: 94 })
        .toFile(folder + '/boat.webp')
  }
  if (manifests.boat) manifests.boat.length = 1
  if (process.env.ONLY) {
    const existing = JSON.parse(await fs.readFile('src/sea/sprites.json'))
    for (const [name, data] of Object.entries(existing)) manifests[name] ??= data
  }
  await fs.writeFile(
    'src/sea/sprites.json',
    JSON.stringify({ island: manifests.island, rock: manifests.rock, boat: manifests.boat }, null, 2),
  )
} finally {
  await browser.close()
}
