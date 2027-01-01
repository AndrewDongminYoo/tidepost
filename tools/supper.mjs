import { chromium } from 'playwright-core'
import fs from 'node:fs/promises'
import sharp from 'sharp'
await fs.mkdir('artifacts', { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage()
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(-1600))
  })
  page.on('pageerror', (e) => console.error(e.message.slice(0, 180)))
  await page.goto((process.env.URL || 'http://localhost:5173/') + 'tools/render.html')
  const { png, hotspots } = await page.evaluate(
    async (width) => {
      const scene = await import('/tools/supper.ts')
      return scene.supper(width)
    },
    Number(process.env.WIDTH || 3300),
  )
  const base = Buffer.from(png.slice(png.indexOf(',') + 1), 'base64')
  await fs.mkdir('artifacts', { recursive: true })
  await fs.writeFile('artifacts/supper.png', base)
  await sharp(base).resize(910).jpeg({ quality: 91 }).toFile('artifacts/supper.jpg')
  await fs.writeFile('artifacts/supper.json', JSON.stringify(hotspots, null, 2))
  if (process.argv.includes('--publish')) {
    await sharp(base).resize(2200).webp({ quality: 94, effort: 5 }).toFile('public/sprites/supper.webp')
    await fs.writeFile('src/ui/seats.json', JSON.stringify(hotspots, null, 2))
  }
  console.log('Table assembled.')
} finally {
  await browser.close()
}
