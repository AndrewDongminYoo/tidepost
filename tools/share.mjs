// Draw the link preview from the 3D scene. Serve the build first and set URL.
import { chromium } from 'playwright-core'
import sharp from 'sharp'
const width = 1200,
  height = 630
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage({
    locale: 'ko-KR',
    viewport: { width, height },
    deviceScaleFactor: 2,
  })
  page.setDefaultTimeout(180000)
  page.on('pageerror', (e) => console.error(e.message))
  await page.goto((process.env.URL || 'http://localhost:4173/') + '?test&static&mode=full')
  await page.waitForSelector('html.loaded')
  const data = await page.evaluate(
    async ([w, h]) => {
      const { app, boat, cam, log, world } = window
      await Promise.all([
        document.fonts.load('400 100px Heading', '파도우체국'),
        document.fonts.load('400 50px HeadingLatin', 'Tidepost'),
      ])
      Object.assign(log.data, { time: 'auto', seconds: 9, chapter: 1, sailing: true, air: 'clear' })
      Object.assign(boat, { x: 9.6, z: 2.4, yaw: -2.2, speed: 0 })
      Object.assign(cam, { x: 2.3, z: -5.9, height: 2.9, azimuth: 0.7, pitch: 0.48, photo: true })
      cam.scale = h / 27.5
      world.draw(log, cam, 4)
      app.effects.update(log, 4)
      const canvas = document.createElement('canvas')
      canvas.width = w * 2
      canvas.height = h * 2
      const c = canvas.getContext('2d')
      c.scale(2, 2)
      c.drawImage(world.el, 0, 0, w, h)
      c.drawImage(app.effects.layer, 0, 0, w, h)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = '#fff9e5'
      c.shadowColor = '#0b3a52b3'
      c.shadowBlur = 36
      c.shadowOffsetY = 8
      c.font = '400 108px Heading'
      c.fillText('파도우체국', 956, 128)
      c.font = '400 62px HeadingLatin'
      c.fillText('Tidepost', 956, 214)
      return canvas.toDataURL('image/png')
    },
    [width, height],
  )
  await sharp(Buffer.from(data.slice(data.indexOf(',') + 1), 'base64'))
    .resize(width, height)
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile('public/share.jpg')
  console.log('Link preview drawn.')
} finally {
  await browser.close()
}
