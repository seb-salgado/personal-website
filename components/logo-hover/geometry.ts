// The SS logo as geometry. Everything is in the logo's own units (the 480px export),
// with each half centred on its ring, so one S serves both sides.

export type Point = [number, number]

export const VIEW = { x: 1, y: 112, width: 478, height: 257 }
export const CENTERS: Point[] = [[129.5, 240.5], [350.5, 240.5]]
export const MIDDLE: Point = [240, 240.5]
/** Moves the drawn paths below so that the ring's centre is at 0,0. */
export const TO_ORIGIN = "translate(-129.5 -240.5)"

export const LETTER_PATH =
  "M132.627 317.237C94.7968 317.237 66.4748 298.827 66.2725 264.841H105.923C106.126 281.025 118.061 286.083 131.818 286.083C144.765 286.083 151.239 281.025 151.239 274.147C151.239 263.223 139.303 260.593 118.668 254.726C91.3577 246.836 70.7231 236.721 70.7231 210.625C70.7231 179.066 96.0106 165.916 127.367 165.916C162.77 165.916 188.664 184.528 189.878 213.457H150.227C148.811 203.342 140.112 197.273 127.367 197.273C117.252 197.273 110.172 200.51 110.172 208.197C110.172 217.098 118.264 220.133 138.291 225.797C167.625 234.294 191.294 243.195 191.294 271.517C191.294 299.434 169.446 317.237 132.627 317.237Z"
export const RING_PATH =
  "M258 240.5C258 311.469 220.469 369 129.5 369C38.5314 369 1 311.469 1 240.5C1 169.531 38.5314 112 129.5 112C220.469 112 258 169.531 258 240.5ZM37.9453 240.5C37.9453 291.064 58.9357 332.055 129.5 332.055C200.064 332.055 221.055 291.064 221.055 240.5C221.055 189.936 200.064 148.945 129.5 148.945C58.9357 148.945 37.9453 189.936 37.9453 240.5Z"

export const OUTER = 128.5
export const INNER = 91.555
/** How far the two rings overlap: they share one stroke. */
export const OVERLAP = 36

type Segment = [Point, Point, Point, Point]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Reads the M, H, C and Z commands of one closed contour. */
function segmentsOf(path: string): Segment[] {
  const segments: Segment[] = []
  let at: Point = [0, 0]
  for (const [, command, rest] of path.matchAll(/([MHC])([^MHCZ]*)/g)) {
    const n = rest.trim().split(/[\s,]+/).map(Number)
    if (command === "M") at = [n[0] - 129.5, n[1] - 240.5]
    else if (command === "H") {
      const to: Point = [n[0] - 129.5, at[1]]
      segments.push([at, at, to, to])
      at = to
    } else {
      const p = [0, 2, 4].map((i): Point => [n[i] - 129.5, n[i + 1] - 240.5])
      segments.push([at, p[0], p[1], p[2]])
      at = p[2]
    }
  }
  return segments
}

function pointOn([a, b, c, d]: Segment, t: number): Point {
  const u = 1 - t
  const at = (i: 0 | 1) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]
  return [at(0), at(1)]
}

/** Points along several joined segments, the first and last included. */
function trace(segments: Segment[], steps: number) {
  const points: Point[] = [segments[0][0]]
  for (const segment of segments) for (let i = 1; i <= steps; i++) points.push(pointOn(segment, i / steps))
  return points
}

const [outerPath, innerPath] = RING_PATH.split("Z")
export const outerPoints = (steps: number) => trace(segmentsOf(outerPath), steps).slice(0, -1)
export const innerPoints = (steps: number) => trace(segmentsOf(innerPath), steps).slice(0, -1)

export const toPath = (points: Point[], cx = 0, cy = 0) => {
  let d = ""
  for (let i = 0; i < points.length; i++) {
    d += `${i ? "L" : "M"}${(points[i][0] + cx).toFixed(2)} ${(points[i][1] + cy).toFixed(2)}`
  }
  return `${d}Z`
}

/** A ring outline's radius at every angle, and the direction it faces there. */
export function polar(points: Point[]) {
  const size = 720
  const table = new Float64Array(size)
  const sorted = points
    .map(([x, y]) => ({ angle: (Math.atan2(y, x) + Math.PI * 2) % (Math.PI * 2), radius: Math.hypot(x, y) }))
    .sort((a, b) => a.angle - b.angle)
  for (let i = 0, k = 0; i < size; i++) {
    const angle = (i / size) * Math.PI * 2
    while (k < sorted.length && sorted[k].angle < angle) k++
    const after = sorted[k % sorted.length]
    const before = sorted[(k - 1 + sorted.length) % sorted.length]
    const span = (after.angle - before.angle + Math.PI * 2) % (Math.PI * 2) || 1
    table[i] = lerp(before.radius, after.radius, ((angle - before.angle + Math.PI * 2) % (Math.PI * 2)) / span)
  }
  const radius = (angle: number) => {
    const at = ((((angle / (Math.PI * 2)) % 1) + 1) % 1) * size
    const i = Math.floor(at)
    return lerp(table[i % size], table[(i + 1) % size], at - i)
  }
  const normal = (angle: number): Point => {
    const slope = (radius(angle + 0.02) - radius(angle - 0.02)) / 0.04 / radius(angle)
    const x = Math.cos(angle) + slope * Math.sin(angle)
    const y = Math.sin(angle) - slope * Math.cos(angle)
    const length = Math.hypot(x, y)
    return [x / length, y / length]
  }
  return { radius, normal }
}

// The S as a bent bar: a spine from the lower terminal to the upper one, and at each
// point of it the half width, measured along and across the spine. The two sides of the
// drawn S have six matching curves each, so pairing them rebuilds the outline exactly.
const STEPS = 14
const letterSegments = segmentsOf(LETTER_PATH)
const sideA = trace(letterSegments.slice(2, 8), STEPS)
const sideB = trace([...letterSegments.slice(9, 14), letterSegments[0]], STEPS).reverse()
const COUNT = sideA.length

const spine = sideA.map((a, i): Point => [(a[0] + sideB[i][0]) / 2, (a[1] + sideB[i][1]) / 2])

function tangent(points: Point[], i: number): Point {
  const a = points[Math.max(0, i - 1)]
  const b = points[Math.min(COUNT - 1, i + 1)]
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  return [(b[0] - a[0]) / length, (b[1] - a[1]) / length]
}

const halves = sideA.map((a, i) => {
  const [tx, ty] = tangent(spine, i)
  const x = a[0] - spine[i][0]
  const y = a[1] - spine[i][1]
  return { along: x * tx + y * ty, across: -x * ty + y * tx }
})

const lengths: number[] = []
const angles: number[] = []
for (let i = 0; i < COUNT - 1; i++) {
  const x = spine[i + 1][0] - spine[i][0]
  const y = spine[i + 1][1] - spine[i][1]
  lengths.push(Math.hypot(x, y))
  let angle = Math.atan2(y, x)
  const last = angles[i - 1] ?? Math.PI / 2
  while (angle - last > Math.PI) angle -= Math.PI * 2
  while (angle - last < -Math.PI) angle += Math.PI * 2
  angles.push(angle)
}

const mean = (points: Point[]): Point => {
  let x = 0
  let y = 0
  for (const p of points) { x += p[0]; y += p[1] }
  return [x / points.length, y / points.length]
}
const spineMean = mean(spine)

function outline(points: Point[], half: (i: number) => { along: number; across: number }) {
  const a: Point[] = []
  const b: Point[] = []
  for (let i = 0; i < COUNT; i++) {
    const [tx, ty] = tangent(points, i)
    const { along, across } = half(i)
    const x = along * tx - across * ty
    const y = along * ty + across * tx
    a.push([points[i][0] + x, points[i][1] + y])
    b.push([points[i][0] - x, points[i][1] - y])
  }
  return [...a, ...b.reverse()]
}

export const letterPoints = () => outline(spine, i => halves[i])

/** Where each spine point sits on an upright bar with round ends, and the bar's half width there. */
function capsule(height: number, width: number) {
  const radius = width / 2
  const CAP = 16
  const straight = COUNT - 1 - CAP * 2
  return Array.from({ length: COUNT }, (_, i) => {
    const fromEnd = Math.min(i, COUNT - 1 - i)
    const turn = (Math.min(fromEnd, CAP) / CAP) * (Math.PI / 2)
    const cap = radius * (1 - Math.cos(turn))
    const at = i < CAP ? cap : i > COUNT - 1 - CAP ? height - cap : radius + ((i - CAP) / straight) * (height - width)
    return { at, half: radius * Math.sin(turn) }
  })
}

/** The S uncurling into an I: at 0 it is the drawn S, at 1 an upright bar, with round ends if asked. */
export function uncurl(amount: number, height: number, width: number, round = false) {
  const bar = round ? capsule(height, width) : undefined
  // Straightening makes it taller, so the round one shortens first and stays clear of its ring.
  const short = round ? 1 - Math.max(0, 1 - amount) ** 2 : amount
  const points: Point[] = [[0, 0]]
  for (let i = 0; i < COUNT - 1; i++) {
    const angle = lerp(angles[i], -Math.PI / 2, amount)
    const length = lerp(lengths[i], bar ? bar[i + 1].at - bar[i].at : height / (COUNT - 1), short)
    points.push([points[i][0] + Math.cos(angle) * length, points[i][1] + Math.sin(angle) * length])
  }
  const [mx, my] = mean(points)
  const x = lerp(spineMean[0], 0, amount) - mx
  const y = lerp(spineMean[1], 0, amount) - my
  for (const p of points) { p[0] += x; p[1] += y }
  return outline(points, i => ({
    along: lerp(halves[i].along, 0, amount),
    across: lerp(halves[i].across, bar ? -bar[i].half : -width / 2, amount),
  }))
}

/** The S made wider or narrower the way a typeface does it: the strokes keep their weight. */
export function widen(scale: number, weight: number) {
  const points = spine.map(([x, y]): Point => [x * scale, y])
  return outline(points, i => ({ along: halves[i].along * weight, across: halves[i].across * weight }))
}
