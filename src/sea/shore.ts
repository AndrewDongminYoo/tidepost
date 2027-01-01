import * as T from 'three'
import { ISLANDS, REEFS, shoreRadius } from '../game/chart'
import { clamp } from '../game/math'

export const SPAN = 384
export function shallows() {
  const N = 1536,
    px = N / SPAN
  const bytes = new Uint8Array(N * N)
  bytes.fill(255)
  for (const k of [...ISLANDS, ...REEFS]) {
    const isLand = 'edge' in k
    const reach = k.radius * 1.2 + 14
    for (
      let j = Math.max(Math.floor(N / 2 + px * (k.z - reach)), 0);
      j <= Math.min(N - 1, N / 2 + px * (k.z + reach));
      j++
    ) {
      const z = (j + 0.5 - N / 2) / px - k.z
      for (
        let i = Math.max(Math.floor(N / 2 + px * (k.x - reach)), 0);
        i <= Math.min(N - 1, N / 2 + px * (k.x + reach));
        i++
      ) {
        const x = (i + 0.5 - N / 2) / px - k.x
        const r = Math.sqrt(x * x + z * z)
        const d = r - k.radius * (isLand ? shoreRadius(Math.atan2(x, z) - k.yaw, k.seed) : 0.9)
        const index = j * N + i
        bytes[index] = Math.min(bytes[index], Math.round(255 * clamp((d + 2) / 16)))
      }
    }
  }
  const texture = new T.DataTexture(bytes, N, N, T.RedFormat, T.UnsignedByteType)
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}
