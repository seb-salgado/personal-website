/** The cursor in the logo's units, with its smoothed speed in units per second. */
export interface Pointer {
  x: number
  y: number
  vx: number
  vy: number
}

/** The logo's four SVG paths, left half first. */
export interface Parts {
  svg: SVGSVGElement
  rings: SVGPathElement[]
  letters: SVGPathElement[]
}

/** One hover animation. The stage steps it at a fixed rate and stops once it rests. */
export interface Motion {
  enter(): void
  leave(): void
  step(dt: number): void
  draw(): void
  /** Only asked after leave: true once the logo is back to its drawn state. */
  resting(): boolean
  /** False while it can't play yet, or if it can't play here at all. */
  ready?(): boolean
  dispose?(): void
}

export type CreateMotion = (parts: Parts, pointer: Pointer) => Motion
