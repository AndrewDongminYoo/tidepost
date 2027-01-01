// The DOM, helm and decorative canvas stay at native CSS resolution. Adjust
// only the expensive 3D drawing buffer. Sample sustained pressure, ignoring
// initial shader compilation, modal frame throttling and isolated stalls.
const scales = [1, 0.84, 0.7, 0.58, 0.48]
export class Resolution {
  private step = 0
  private elapsed = 0
  private samples = 0
  private warmup = 5
  private previous = 0
  private fast = 0
  observe(ms: number, active: boolean) {
    const dt = ms - this.previous
    this.previous = ms
    if (!active || dt <= 0 || dt > 1000) {
      this.elapsed = 0
      this.samples = 0
      this.warmup = 5
      this.fast = 0
      return
    }
    if (this.warmup) {
      this.warmup--
      return
    }
    this.elapsed += Math.min(dt, 125)
    this.samples++
    if (this.elapsed < 1250 || this.samples < 12) return
    const frame = this.elapsed / this.samples
    this.samples = 0
    this.elapsed = 0
    this.fast = frame < 19 ? this.fast + 1 : 0
    if (frame > 30 && this.step < scales.length - 1) {
      this.step = Math.min(scales.length - 1, this.step + (frame > 58 ? 2 : 1))
      this.warmup = 4
    } else if (this.fast >= 5 && this.step) {
      this.fast = 0
      this.step--
      this.warmup = 4
    }
  }
  ratio(w: number, h: number, density: number, shutter = false) {
    // The same cap applies to a still and to a newly opened view. Prevent a
    // high-DPI ultrawide from exhausting memory with the multisample targets.
    const max = Math.min(density, 1.75, Math.sqrt(6_300_000 / (w * h)))
    if (shutter) return max
    return Math.min(max, Math.max(880 / Math.max(w, h), max * scales[this.step]))
  }
}
