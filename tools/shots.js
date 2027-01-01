;(() => {
  const { app, cam, boat, log, world, canvas, ctx: c } = window
  const w = canvas.width,
    h = canvas.height
  const sin = Math.sin,
    cos = Math.cos,
    pi = Math.PI
  const mix = (a, b, k) => a + (b - a) * k
  const limit = (x) => Math.max(0, Math.min(1, x))
  const fade = (x) => limit(x) ** 2 * (3 - 2 * limit(x))
  const lerp = (a, b, t) => a.map((x, i) => mix(x, b[i], t))
  let previous = -1
  const lights = (hour, t, chapter = 1) => {
    log.data.time = 'auto'
    log.data.seconds = ((hour - 10.08333 + 24) % 24) / 0.046
    log.data.chapter = chapter
    log.data.sailing = true
    log.data.air = 'clear'
    log.data.wind = hour >= 20 ? 'calm' : 'auto'
    app.clock = t
  }
  function lens(focus, angle, pitch, size) {
    Object.assign(cam, {
      x: focus[0],
      height: focus[1],
      z: focus[2],
      azimuth: angle,
      pitch,
      scale: h / size,
      photo: true,
    })
  }
  function vessel(pos, yaw, speed = 0) {
    Object.assign(boat, { x: pos[0], z: pos[1], yaw, speed })
  }
  function type(text, x, y, size, face = 'Heading', alpha = 1, align = 'center') {
    c.save()
    c.globalAlpha = limit(alpha)
    c.font = '400 ' + size * h + 'px ' + face + ',Port,sans-serif'
    c.fillStyle = '#fff9df'
    c.shadowColor = 'rgba(7,35,53,.49)'
    c.shadowBlur = h * 0.01
    c.shadowOffsetY = h * 0.003
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillText(text, x * w, y * h)
    c.restore()
  }
  function words(s, y = 0.86, t = 0.5) {
    const alpha = Math.min(fade(t * 5), fade((1 - t) * 5))
    const shade = c.createLinearGradient(0, h * 0.6, 0, h)
    shade.addColorStop(0, 'rgba(8,32,45,0)')
    shade.addColorStop(1, 'rgba(8,32,45,.52)')
    c.save()
    c.globalAlpha = alpha
    c.fillStyle = shade
    c.fillRect(0, h * 0.6, w, h * 0.4)
    c.restore()
    type(s, 0.5, y, 0.054, 'Pen', alpha)
  }
  window.take = (time, step) => {
    const shotEnds = [7, 13, 19, 24, 32, 38, 44, 50, 55, 60]
    let shot = shotEnds.findIndex((n) => time < n)
    if (shot === -1) shot = shotEnds.length - 1
    const start = shot === 0 ? 0 : shotEnds[shot - 1]
    const secs = time - start
    const end = shotEnds[shot]
    const u = secs / (end - start)
    const a = fade(u) * 0.24 + u * 0.76
    let t = time
    if (previous !== shot) {
      world.wake?.reset()
      app.effects.steam = []
      app.effects.lastSmoke = -10
    }
    previous = shot
    switch (shot) {
      case 0:
        lights(10.2, t, 0)
        vessel([10 - 6.16 * a, 9.616 - 3.524 * a], -2.076, 0.881)
        lens([-0.428, 2.92, -2.531], 0.194 - a * 0.288, 0.674 - 0.115 * a, 30.2 - 3.62 * a)
        break
      case 1:
        lights(11.24, t)
        vessel([9 + 23.19 * a, 11.15 - 19.88 * a], 2.279, 5.91)
        lens(
          [boat.x + 2.237, 1.274, boat.z - 1.328],
          3.422 + 0.688 * a,
          0.454 + 0.295 * a,
          12.5 + 3.45 * a,
        )
        break
      case 2:
        lights(12.08, t, 2)
        vessel([55.547, -31.507], -0.935)
        lens([64.61, 2.323, -41.696], -1.021 + 0.643 * a, 0.377 + 0.259 * a, 27.75 + a * 4.246)
        break
      case 3:
        lights(13.574, t, 3)
        vessel([100.61, 40.35], 1.74)
        lens([114.15, 2.179, 32.8], -1.537 + 0.607 * a, 0.699 - 0.175 * a, 17.6 + 3.629 * a)
        break
      case 4: {
        t = 6.737 + secs * 0.921
        lights(14.014, t, 4)
        const theta = t * 0.073 + pi * 0.547
        const x = 31 + sin(theta) * 9,
          z = 61 + cos(theta) * 9
        vessel([x - 9.696, z + 5.673], theta + pi / 2, 0.92)
        lens([x - 3.356, 0.67, z + 1.78], 3.381 - 0.704 * a, 0.739 - 0.263 * a, 16.87 + 3.141 * a)
        break
      }
      case 5:
        lights(16.23, t, 5)
        vessel([-57.61, 65.04], -1.794)
        lens([-72.54, 2.218, 63.16], 1.856 - 0.634 * a, 0.441 + 0.294 * a, 20.11 + 6.574 * a)
        break
      case 6:
        lights(17.621 + 0.56 * u, t, 6)
        vessel([-103.2, -16.58], -2.388)
        lens([-113.39, 3.547, -25.012], 0.284 + 0.873 * a, 0.524 - 0.088 * a, 29.242 - 4.873 * a)
        break
      case 7:
        lights(18.436 + 0.783 * a, t, 7)
        vessel([-33.923, -76.121], -0.88)
        lens([-34.462, 2.761, -92.28], -0.501 + 1.042 * a, 0.465 + 0.236 * a, 29.451 + 5.221 * a)
        break
      case 8:
        lights(20, t, 7)
        vessel([-6.433 + 5.882 * a, -47.02 + 22.935 * a], 0.251, 5.327)
        lens([boat.x, 1.945, boat.z + 2.94], 0.429 - 0.911 * a, 0.406 + 0.113 * a, 17.23 + 4.23 * a)
        break
      case 9:
        lights(21, t, 8)
        vessel([-0.49, 4.079], -2.103)
        lens([-2.52, 2.662, -4.245], 0.166 - 0.323 * a, 0.432 + 0.203 * a, 25.9 + 7.67 * a)
    }
    world.draw(log, cam, t)
    app.effects.update(log, t)
    c.drawImage(world.el, 0, 0, w, h)
    c.drawImage(app.effects.layer, 0, 0, w, h)
    if (shot === 5) {
      for (let i = 0; i < 97; i++) {
        const px = ((i * 0.46831 + time * 0.037 + 0.016 * cos(time * 1.68 + i * 2.59)) % 1) * w
        const py = ((i * 0.131089 + time * 0.087 + 0.008 * sin(time * 3.27 + i * 6.47)) % 1) * h
        const r = 1.74 + (i % 5)
        c.save()
        c.translate(px, py)
        c.rotate(i + time * 0.88)
        c.beginPath()
        c.ellipse(
          0,
          0,
          (r * h) / 925,
          ((0.24 + 0.58 * Math.abs(sin(i + time * 2.2))) * r * h) / 925,
          0,
          0,
          pi * 2,
        )
        c.fillStyle = i % 2 === 0 ? '#ffdfdebf' : '#ffb9c9bd'
        c.fill()
        c.restore()
      }
    }
    if (shot === 0) {
      const alpha = fade((secs - 0.44) * 0.842) * fade((6.641 - secs) * 1.146)
      type('파도우체국', 0.736, 0.283, 0.102, 'Heading', alpha)
      type('T  I  D  E  P  O  S  T', 0.736, 0.363, 0.026, 'Digits', alpha)
    }
    if (shot === 1) words('일곱 섬의 시계가 어긋난 아침,', 0.85, u)
    if (shot === 2) words('우편선 한 척이 바다를 건넙니다.', 0.855, u)
    if (shot === 5) words('오랫동안 전하지 못한 마음을 싣고', 0.853, u)
    if (shot === 7) words('서로 다른 시간을 지나', 0.862, u)
    if (shot === 9) words('우리, 같은 밤에 만나요.', 0.876, u)
    const white = 1 - fade(time / 1.341)
    c.fillStyle = 'rgba(255,248,224,' + white + ')'
    c.fillRect(0, 0, w, h)
    const black = fade((time - 58.728) / 1.241)
    c.fillStyle = 'rgba(5,23,37,' + black + ')'
    c.fillRect(0, 0, w, h)
  }
})()
