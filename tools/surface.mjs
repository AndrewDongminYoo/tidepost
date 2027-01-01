import { chromium } from 'playwright-core'
import sharp from 'sharp'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox'],
})
try {
  const page = await browser.newPage()
  await page.goto((process.env.URL || 'http://localhost:5173/') + 'tools/render.html')
  const data = await page.evaluate(async () => (await import('/tools/bake.ts')).seaTexture())
  const input = sharp(Buffer.from(data.split(',')[1], 'base64')).removeAlpha()
  const {
    data: rgb,
    info: { width, height },
  } = await input.raw().toBuffer({ resolveWithObject: true })
  const w = width - 264,
    h = height - 160
  const pixels = Buffer.alloc(w * h * 3)
  function sample(x, y, k) {
    return rgb[(y * width + x) * 3 + k]
  }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = Math.min(x / 264, 1),
        dy = Math.min(y / 160, 1)
      for (let k = 0; k < 3; k++) {
        const line = (Y) => sample(x, Y, k) * dx + (dx === 1 ? 0 : sample(x + w, Y, k) * (1 - dx))
        pixels[(y * w + x) * 3 + k] = Math.round(line(y) * dy + (dy === 1 ? 0 : line(y + h) * (1 - dy)))
      }
    }
  await sharp(pixels, { raw: { width: w, height: h, channels: 3 } })
    .webp({ quality: 92 })
    .toFile('public/sprites/sea.webp')
} finally {
  await browser.close()
}
