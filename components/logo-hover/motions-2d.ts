import {
  CENTERS, INNER, MIDDLE, OUTER, OVERLAP, TO_ORIGIN,
  innerPoints, letterPoints, outerPoints, polar, toPath, uncurl, widen, type Point,
} from "./geometry"
import { Spring, clamp, mix, wrap } from "./physics"
import type { CreateMotion, Parts } from "./types"

/** Places a drawn path: moved to x, y, then turned and stretched about its own centre. */
function place(path: SVGPathElement, x: number, y: number, { turn = 0, sx = 1, sy = 1, px = 0, py = 0 } = {}) {
  path.setAttribute(
    "transform",
    `translate(${x + px} ${y + py}) rotate(${(turn * 180) / Math.PI}) scale(${sx} ${sy}) translate(${-px} ${-py}) ${TO_ORIGIN}`,
  )
}

export function redraw(path: SVGPathElement, d: string) {
  path.removeAttribute("transform")
  path.setAttribute("d", d)
}

const SIDES = [-1, 1]

/** 1. Two magnets, held apart by the cursor. They strain, pop free, and slam back. */
export const magnets: CreateMotion = ({ rings, letters }, pointer) => {
  // gap: how far each half is from touching. The pull falls off with distance, like a magnet's.
  const HOLD = 46
  const PULL = 8200
  const REACH = 30
  const halves = SIDES.map(() => ({
    gap: 0,
    v: 0,
    squash: new Spring(0, 9, 0.24),
    letter: new Spring(0, 8, 0.2),
    letterV: 0,
  }))
  const lean = new Spring(0, 3, 0.7)
  let hand = 0
  let held = false
  let time = 0

  return {
    enter() { held = true; time = 0 },
    leave() { held = false; hand = 0 },
    step(dt) {
      time += dt
      if (held) hand = Math.min(1, hand + dt / 0.16)
      lean.target = held ? clamp((pointer.x - MIDDLE[0]) / 240, -1, 1) * 9 : 0
      lean.step(dt)

      halves.forEach((half, i) => {
        const magnet = -PULL * (REACH / (half.gap + REACH)) ** 2
        let force = magnet
        if (held) {
          // The hand's grip tightens until it beats the magnet, so the halves stretch before they part.
          const shake = Math.sin(time * 31 + i * 2) * 0.5 + Math.sin(time * 47 + i) * 0.35
          force += (HOLD + shake - half.gap) * 620 * hand * hand - half.v * 24 * hand
          if (half.gap === 0) half.squash.target = -0.07 * hand
          else half.squash.target = 0
        } else {
          half.squash.target = 0
        }

        const before = half.v
        half.v += force * dt
        half.gap += half.v * dt
        if (half.gap <= 0) {
          half.gap = 0
          if (half.v < 0) {
            const hit = -half.v
            half.v = !held && hit > 55 ? hit * 0.52 : 0
            if (hit > 55) half.squash.v += hit * 0.0085
          }
        }
        // The letter hangs in its ring: it lags when the ring jumps and carries on when it stops.
        half.letter.step(dt, -(half.v - before) / dt * 0.62)
        half.letter.x = clamp(half.letter.x, -15, 15)
        half.squash.step(dt)
        half.squash.x = clamp(half.squash.x, -0.12, 0.16)
      })
    },
    draw() {
      halves.forEach((half, i) => {
        const side = SIDES[i]
        const x = CENTERS[i][0] + side * half.gap + lean.x
        const q = half.squash.x
        const sx = 1 - q
        const sy = 1 + q * 0.55
        // Squashed against the other half, so the touching edge stays put.
        const px = -side * (OUTER - OVERLAP / 2)
        place(rings[i], x, CENTERS[i][1], { sx, sy, px })
        place(letters[i], x + side * half.letter.x - side * q * 60, CENTERS[i][1], {
          sx: 1 - q * 0.6, sy: 1 + q * 0.35,
        })
      })
    },
    resting: () => lean.resting() && halves.every(h => h.gap === 0 && Math.abs(h.v) < 20 && h.squash.resting(0.001) && h.letter.resting()),
  }
}

/** One outline of an eye. bend curves the lids when it closes. */
export const eyeOutline = (cx: number, cy: number, hw: number, hh: number, rx: number, ry: number, bend: number) => {
  const p = (x: number, y: number) => `${(cx + x).toFixed(2)} ${(cy + y).toFixed(2)}`
  const kx = hw * rx
  const ky = hh * ry
  const e = -bend
  return `M${p(hw, e)}C${p(hw, e + ky)} ${p(kx, hh + bend)} ${p(0, hh + bend)}C${p(-kx, hh + bend)} ${p(-hw, e + ky)} ${p(-hw, e)}` +
    `C${p(-hw, e - ky)} ${p(-kx, -hh + bend)} ${p(0, -hh + bend)}C${p(kx, -hh + bend)} ${p(hw, e - ky)} ${p(hw, e)}Z`
}

/** 3. Each S uncurls into an I, a pupil that follows the cursor and blinks. */
export const eyes: CreateMotion = ({ rings, letters }, pointer) => {
  const CLOSE = 0.085
  const HELD = 0.045
  const OPEN = 0.19
  const morph = new Spring(0, 1.65, 0.7)
  const lookX = [new Spring(0, 5, 0.75), new Spring(0, 5, 0.75)]
  const lookY = new Spring(0, 5, 0.75)
  const wide = new Spring(0, 5, 0.45)
  let open = false
  let blink = -1
  let next = 0
  let shut = 0
  let swap = false

  return {
    enter() {
      open = true
      swap = false
      morph.target = 1
      next = 0.85
    },
    leave() {
      open = false
      // The S returns behind a blink. If the I never formed, it just curls back.
      if (morph.x > 0.5) { swap = true; if (blink < 0 || blink > CLOSE) blink = 0 }
      else morph.target = 0
    },
    step(dt) {
      morph.step(dt)
      if (open) {
        next -= dt
        if (next <= 0 && blink < 0) {
          blink = 0
          next = Math.random() < 0.28 ? 0.36 : mix(1.3, 3, Math.random())
        }
      }
      if (blink >= 0) {
        const last = blink
        blink += dt
        if (last < CLOSE + HELD / 2 && blink >= CLOSE + HELD / 2) {
          if (swap) { morph.x = morph.target = morph.v = 0; swap = false }
          wide.v = 1.1
        }
        const t = blink
        if (t < CLOSE) shut = (t / CLOSE) ** 2
        else if (t < CLOSE + HELD) shut = 1
        else shut = (1 - clamp((t - CLOSE - HELD) / OPEN, 0, 1)) ** 3
        if (t >= CLOSE + HELD + OPEN) { blink = -1; shut = 0 }
      }
      wide.step(dt)
      const m = clamp(morph.x, 0, 1)
      lookX.forEach((look, i) => {
        // Each eye aims for itself, so they cross slightly when the cursor is between them.
        look.target = open ? clamp((pointer.x - CENTERS[i][0]) / 190, -1, 1) * 36 * m : 0
        look.step(dt)
      })
      lookY.target = open ? clamp((pointer.y - MIDDLE[1]) / 130, -1, 1) * 17 * m : 0
      lookY.step(dt)
    },
    draw() {
      const m = clamp(morph.x, 0, 1.06)
      CENTERS.forEach(([cx, cy], i) => {
        const pop = 1 + wide.x * 0.9
        const hw = mix(OUTER, 88, shut)
        const hh = mix(OUTER * pop, 19, shut)
        const ihw = mix(INNER, 62, shut)
        const ihh = Math.max(0, mix(INNER * pop, -4, shut))
        const bend = shut * 9
        const spread = (i ? 1 : -1) * shut * 2
        const y = cy + shut * 10
        redraw(
          rings[i],
          eyeOutline(cx + spread, y, hw, hh, mix(0.708, 0.93, shut), mix(0.5523, 0.7, shut), bend) +
            eyeOutline(cx + spread, y, ihw, ihh, 0.7707, 0.5523, bend),
        )
        const squeeze = clamp(ihh / INNER, 0, 1.1)
        const points = uncurl(m, 122, 46).map(([px, py]): Point => [
          cx + spread + (px + lookX[i].x) * mix(1, 0.8, shut),
          y + (py + lookY.x) * squeeze + bend * (1 - squeeze),
        ])
        redraw(letters[i], toPath(points))
      })
    },
    resting: () => blink < 0 && morph.target === 0 && morph.resting(0.001) && wide.resting(0.001) && lookY.resting() && lookX.every(l => l.resting()),
  }
}

/** 6. The logo is made of jelly: the cursor pushes into it and drags it along. */
export const jelly: CreateMotion = ({ rings, letters }, pointer) => {
  const REACH = 92
  const outlines = CENTERS.flatMap(([cx, cy]) =>
    [outerPoints(36), innerPoints(30), letterPoints()].map(points => points.map(([x, y]) => ({ x: x + cx, y: y + cy, dx: 0, dy: 0, vx: 0, vy: 0 }))),
  )
  const all = outlines.flat()
  const press = new Spring(0, 4.5, 0.8)
  const at = { x: 0, y: 0 }
  let inside = false
  const K = (2 * Math.PI * 4.2) ** 2
  const C = 2 * 0.14 * 2 * Math.PI * 4.2

  return {
    enter() { inside = true; press.target = 1 },
    leave() { inside = false; press.target = 0; press.x *= 0.5 },
    step(dt) {
      press.step(dt)
      if (inside) { at.x = pointer.x; at.y = pointer.y }
      const pushX = clamp(pointer.vx * 0.03, -34, 34)
      const pushY = clamp(pointer.vy * 0.03, -34, 34)
      for (const p of all) {
        const x = p.x - at.x
        const y = p.y - at.y
        const near = Math.exp(-(x * x + y * y) / (REACH * REACH)) * press.x
        // Pushed away from the cursor, hardest a little way out, and carried by its movement.
        const tx = (x / REACH) * near * 36 + pushX * near
        const ty = (y / REACH) * near * 36 + pushY * near
        p.vx += ((tx - p.dx) * K - p.vx * C) * dt
        p.vy += ((ty - p.dy) * K - p.vy * C) * dt
        p.dx += p.vx * dt
        p.dy += p.vy * dt
      }
    },
    draw() {
      const drawn = outlines.map(points => toPath(points.map((p): Point => [p.x + p.dx, p.y + p.dy])))
      rings.forEach((ring, i) => redraw(ring, drawn[i * 3] + drawn[i * 3 + 1]))
      letters.forEach((letter, i) => redraw(letter, drawn[i * 3 + 2]))
    },
    resting: () => press.resting(0.01) && all.every(p => Math.abs(p.dx) + Math.abs(p.dy) < 0.08 && Math.abs(p.vx) + Math.abs(p.vy) < 2),
  }
}

/** 7. Two meshed gears. Swipe one and it turns the other; they click home upright. */
export const gears: CreateMotion = ({ rings, letters }, pointer) => {
  const edge = polar(outerPoints(40))
  const turn = [0, 0]
  const speed = [0, 0]
  let inside = false

  return {
    enter() {
      inside = true
      // Start them the way the cursor came in.
      const i = pointer.x < MIDDLE[0] ? 0 : 1
      const spin = (pointer.x - CENTERS[i][0]) * pointer.vy - (pointer.y - CENTERS[i][1]) * pointer.vx
      const way = Math.abs(spin) > 100 ? Math.sign(spin) : i ? -1 : 1
      if (Math.abs(speed[i]) < 6) { speed[i] = way * 15; speed[1 - i] = -way * 15 }
    },
    leave() { inside = false },
    step(dt) {
      if (inside) {
        const i = pointer.x < MIDDLE[0] ? 0 : 1
        const x = pointer.x - CENTERS[i][0]
        const y = pointer.y - CENTERS[i][1]
        const swipe = clamp((x * pointer.vy - y * pointer.vx) / (x * x + y * y + 1200), -34, 34)
        const faster = swipe * speed[i] <= 0 || Math.abs(swipe) > Math.abs(speed[i])
        // A swipe can push a gear or brake it, but a slow hand never drags on a fast one.
        if (faster && Math.abs(swipe) > 2.5) speed[i] += (swipe - speed[i]) * 13 * dt
      }
      const slip = speed[0] + speed[1]
      const drift = wrap(turn[0] + turn[1])
      for (let i = 0; i < 2; i++) {
        const off = wrap(turn[i])
        const caught = Math.abs(speed[i]) < 7.5 && Math.abs(off) < 1.5
        speed[i] += (-slip * 30 - drift * 60) * dt
        speed[i] -= (caught ? 190 * Math.sin(off) + speed[i] * 8 : 14 * Math.sin(off) + speed[i] * 1.15) * dt
        turn[i] += speed[i] * dt
      }
    },
    draw() {
      // The rings are not round, so turning them pushes the pair apart like two cams.
      const apart = [edge.radius(-turn[0]) - OUTER, edge.radius(Math.PI - turn[1]) - OUTER]
      for (let i = 0; i < 2; i++) {
        const x = CENTERS[i][0] + SIDES[i] * apart[i]
        place(rings[i], x, CENTERS[i][1], { turn: turn[i] })
        place(letters[i], x, CENTERS[i][1], { turn: turn[i] })
      }
    },
    resting: () => turn.every((t, i) => Math.abs(wrap(t)) < 0.002 && Math.abs(speed[i]) < 0.03),
  }
}

/** 8. A variable font you steer: one half widens as the other narrows, strokes keeping their weight. */
export const stretch: CreateMotion = ({ rings, letters }, pointer) => {
  const outer = outerPoints(36)
  const inner = innerPoints(36)
  const shift = new Spring(0, 3.1, 0.42)
  // The letters follow a beat behind their rings.
  const late = new Spring(0, 10, 0.8)

  const half = (extra: number) => {
    const t = extra / 30
    return { width: OUTER + extra, weight: 1 + (t > 0 ? t * 0.1 : t * 0.2) }
  }

  let inside = false
  return {
    enter() { inside = true },
    leave() { inside = false },
    step(dt) {
      shift.target = inside ? clamp((MIDDLE[0] - pointer.x) / 150, -1, 1) * 31 : 0
      shift.step(dt)
      late.target = shift.x
      late.step(dt)
    },
    draw() {
      const s = clamp(shift.x, -40, 40)
      const l = clamp(late.x, -40, 40)
      const joint = 222 + 2 * s
      SIDES.forEach((side, i) => {
        const { width, weight } = half(-side * s)
        const cx = i ? joint + width : 1 + width
        const cy = CENTERS[i][1]
        const hole = width - 36.945 * weight
        const holeHeight = OUTER - 36.945 * mix(1, weight, 0.5)
        const letter = half(-side * l)
        const room = (letter.width - 36.945 * letter.weight) / INNER
        const scale = (62.5 * room - 20 * letter.weight) / (62.5 - 20)
        redraw(
          rings[i],
          toPath(outer.map(([x, y]): Point => [(x * width) / OUTER, y]), cx, cy) +
            toPath(inner.map(([x, y]): Point => [(x * hole) / INNER, (y * holeHeight) / INNER]), cx, cy),
        )
        redraw(letters[i], toPath(widen(scale, letter.weight), cx, cy))
      })
    },
    resting: () => shift.resting() && late.resting(),
  }
}

interface Looseness {
  /** Ends as soon as what is left to move is too small to see at header size. */
  promptEnd?: boolean
  /** How big the letters are while loose. */
  scale: number
  gravity: number
  /** How strongly gravity leans to the cursor, sideways and up or down. */
  leanX: number
  leanY: number
  bounce: number
  grip: number
  /** The jump that knocks the letters loose, and how much they turn in it. */
  hop: number
  spin: number
}

const LOOSE: Looseness = { scale: 0.74, gravity: 1500, leanX: 2300, leanY: 1900, bounce: 0.36, grip: 0.35, hop: 380, spin: 7 }

/** 9. The letters come loose and tumble inside their rings; gravity leans to the cursor. */
export const tuneLoose = (changes: Partial<Looseness> = {}): CreateMotion => ({ rings, letters }, pointer) => {
  const tune = { ...LOOSE, ...changes }
  // Below this speed a hit is a rest, not a bounce.
  const settle = 70 * Math.sqrt(tune.gravity / LOOSE.gravity)
  const wall = polar(innerPoints(40))
  const home: Point = [-0.72, 1.08]
  const hull = letterPoints().filter((_, i) => i % 3 === 0).map(([x, y]): Point => [x - home[0], y - home[1]])
  const INERTIA = 1500
  const bodies = SIDES.map(side => ({ side, x: home[0], y: home[1], vx: 0, vy: 0, a: 0, w: 0 }))
  const ringX = new Spring(0, 4.5, 0.32)
  const ringY = new Spring(0, 4.5, 0.32)
  // Loose letters are a little smaller, which gives them room to tumble.
  const size = new Spring(1, 4, 0.7)
  let falling = false
  // Bends home over a moment instead of being snatched back.
  let homing = 0

  return {
    enter() {
      falling = true
      homing = 0
      size.target = tune.scale
      ringY.v -= 420
      bodies.forEach(b => { b.vy -= tune.hop; b.w += b.side * tune.spin })
    },
    leave() { falling = false; size.target = 1 },
    step(dt) {
      size.step(dt)
      ringX.step(dt, falling ? clamp(pointer.vx, -2600, 2600) * 3.2 : 0)
      ringY.step(dt, falling ? clamp(pointer.vy, -2600, 2600) * 3.2 : 0)
      const gx = clamp((pointer.x - MIDDLE[0]) / 200, -1, 1) * tune.leanX
      const gy = tune.gravity + clamp((pointer.y - MIDDLE[1]) / 128, -1, 1) * tune.leanY
      if (!falling) homing = Math.min(1, homing + dt / 0.22)

      for (const b of bodies) {
        if (falling) {
          b.vx += gx * dt
          b.vy += gy * dt
          b.w *= 1 - 0.9 * dt
        } else {
          const k = 640 * homing
          b.vx += ((home[0] + ringX.x - b.x) * k - b.vx * 27) * dt
          b.vy += ((home[1] + ringY.x - b.y) * k - b.vy * 27) * dt
          b.w += (-wrap(b.a) * k - b.w * 27) * dt
        }
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.a += b.w * dt

        const cos = Math.cos(b.a)
        const sin = Math.sin(b.a)
        for (const [hx, hy] of hull) {
          const rx = (hx * cos - hy * sin) * size.x
          const ry = (hx * sin + hy * cos) * size.x
          const px = b.x + rx - ringX.x
          const py = b.y + ry - ringY.x
          const angle = Math.atan2(py, px)
          const depth = Math.hypot(px, py) - wall.radius(angle)
          if (depth <= 0) continue
          const [nx, ny] = wall.normal(angle)
          const vx = b.vx - b.w * ry - ringX.v
          const vy = b.vy + b.w * rx - ringY.v
          const out = vx * nx + vy * ny
          if (out > 0) {
            const arm = rx * ny - ry * nx
            const j = ((out > settle ? 1 + tune.bounce : 1) * out) / (1 + (arm * arm) / INERTIA)
            const slide = -vx * ny + vy * nx
            const grip = rx * nx + ry * ny
            const f = clamp(slide / (1 + (grip * grip) / INERTIA), -j * tune.grip, j * tune.grip)
            const ix = -j * nx + f * ny
            const iy = -j * ny - f * nx
            b.vx += ix
            b.vy += iy
            b.w += (rx * iy - ry * ix) / INERTIA
          }
          b.x -= nx * depth * 0.35
          b.y -= ny * depth * 0.35
        }
      }
    },
    draw() {
      bodies.forEach((b, i) => {
        const [cx, cy] = CENTERS[i]
        place(rings[i], cx + ringX.x, cy + ringY.x)
        const cos = Math.cos(b.a)
        const sin = Math.sin(b.a)
        // The path turns about the ring's centre, the body about its own.
        place(letters[i], cx + b.x - (home[0] * cos - home[1] * sin) * size.x, cy + b.y - (home[0] * sin + home[1] * cos) * size.x, {
          turn: b.a, sx: size.x, sy: size.x,
        })
      })
    },
    resting: () => {
      const e = tune.promptEnd ? 6 : 1
      return size.resting(0.001 * e) && ringX.resting(0.05 * e) && ringY.resting(0.05 * e) &&
        bodies.every(b => Math.hypot(b.x - home[0], b.y - home[1]) < 0.15 * e && Math.abs(wrap(b.a)) < 0.002 * e && Math.hypot(b.vx, b.vy) < 2 * e && Math.abs(b.w) < 0.03 * e)
    },
  }
}

export const loose = tuneLoose()
/** 9A. Letters like metal: a hard drop and hardly any bounce. */
export const looseHeavy = tuneLoose({ scale: 0.8, gravity: 3200, leanX: 3400, leanY: 2800, bounce: 0.12, grip: 0.5, hop: 420, spin: 5, promptEnd: true })

let clips = 0

/** 10. One half slides behind the other until only the single mark is left, then springs back out. */
export const merge: CreateMotion = ({ svg, rings, letters }) => {
  const outer = outerPoints(36)
  const inner = innerPoints(36)
  const letter = letterPoints()
  // The left half covers the right one: only what lies outside its silhouette is drawn.
  const id = `logo-merge-${++clips}`
  const clip = document.createElementNS("http://www.w3.org/2000/svg", "clipPath")
  const uncovered = document.createElementNS("http://www.w3.org/2000/svg", "path")
  clip.id = id
  uncovered.setAttribute("clip-rule", "evenodd")
  clip.append(uncovered)
  svg.append(clip)

  const TOGETHER = (CENTERS[1][0] - CENTERS[0][0]) / 2
  const travel = new Spring(0, 2.9, 0.86)
  const squash = new Spring(0, 4.6, 0.24)
  let joined = false

  return {
    enter() {
      travel.tune(2.9, 0.86)
      travel.target = TOGETHER + 12
    },
    leave() {
      joined = false
      travel.tune(2.7, 0.44)
      travel.target = 0
      // Bulges sideways before it splits.
      squash.v -= 2.4
    },
    step(dt) {
      travel.step(dt)
      if (travel.target > 0 && travel.x >= TOGETHER) {
        if (!joined) { joined = true; squash.v += travel.v * 0.0075 }
        travel.x = TOGETHER
        travel.v = 0
      }
      squash.step(dt)
    },
    draw() {
      const rush = clamp(Math.abs(travel.v) / 1500, 0, 1) * 0.16
      const sx = 1 + rush - squash.x
      const sy = 1 - rush * 0.7 + squash.x * 0.8
      const drawn = (points: Point[], i: number, amount = 1) =>
        toPath(
          points.map(([x, y]): Point => [x * (1 + (sx - 1) * amount), y * (1 + (sy - 1) * amount)]),
          CENTERS[i][0] - SIDES[i] * travel.x,
          CENTERS[i][1],
        )
      for (let i = 0; i < 2; i++) {
        redraw(rings[i], drawn(outer, i) + drawn(inner, i))
        redraw(letters[i], drawn(letter, i, 0.8))
      }
      // Slightly smaller than the left ring, so no hairline shows between the two.
      uncovered.setAttribute("d", `M-400 -400H900V900H-400Z${drawn(outer.map(([x, y]): Point => [x * 0.98, y * 0.98]), 0)}`)
      for (const path of [rings[1], letters[1]]) path.setAttribute("clip-path", `url(#${id})`)
    },
    resting: () => travel.target === 0 && travel.resting() && squash.resting(0.001),
    dispose: () => clip.remove(),
  }
}

/** Puts the four paths back to exactly how the logo is drawn. */
export function restore({ rings, letters }: Parts, ringPath: string, letterPath: string) {
  for (const path of [...rings, ...letters]) path.removeAttribute("clip-path")
  rings.forEach((ring, i) => { ring.setAttribute("d", ringPath); place(ring, ...CENTERS[i]) })
  letters.forEach((letter, i) => { letter.setAttribute("d", letterPath); place(letter, ...CENTERS[i]) })
}
