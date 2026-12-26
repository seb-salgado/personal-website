/** A damped spring that keeps its speed when its target changes. */
export class Spring {
  v = 0
  target: number
  private k = 0
  private c = 0

  /** frequency in swings per second; damping 1 never overshoots, lower values bounce. */
  constructor(public x: number, frequency: number, damping: number) {
    this.target = x
    this.tune(frequency, damping)
  }

  tune(frequency: number, damping: number) {
    const w = frequency * Math.PI * 2
    this.k = w * w
    this.c = 2 * damping * w
  }

  step(dt: number, push = 0) {
    this.v += ((this.target - this.x) * this.k - this.v * this.c + push) * dt
    this.x += this.v * dt
  }

  resting(tolerance = 0.05) {
    return Math.abs(this.target - this.x) < tolerance && Math.abs(this.v) < tolerance * 20
  }
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** The angle's distance from upright, from -PI to PI. */
export const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))
