import { CENTERS, INNER, MIDDLE, OUTER, OVERLAP, toPath, uncurl, type Point } from "./geometry"
import { eyeOutline, redraw } from "./motions-2d"
import { Spring, clamp, mix } from "./physics"
import type { CreateMotion } from "./types"

// Versions of idea 3. In all of them the irises have round ends, blinks are rare, and
// the rings follow the cursor too, behind the irises, as if the head were turning.

interface Eyes {
  /** How fast an S turns into an iris and back. */
  morphSpeed?: number
  /** Ends as soon as what is left to move is too small to see at header size. */
  promptEnd?: boolean
  /** How far the head moves, and how fast it follows. The irises follow at irisSpeed. */
  headX?: number
  headY?: number
  headSpeed?: number
  irisSpeed?: number
  /** The head turns in depth: the ring on the far side narrows. */
  turn?: boolean
  /** How far the head tips sideways, in degrees. */
  tilt?: number
  /** The irises jump from point to point, then drift back as the head catches up. */
  dart?: boolean
  /** The eye nearest the cursor opens wider and its iris grows. */
  focus?: boolean
}

const CLOSE = 0.09
const HELD = 0.045
const OPEN = 0.2
const LOOK_X = 38
const LOOK_Y = 16

export const tuneEyes = (options: Eyes = {}): CreateMotion => ({ rings, letters }, pointer) => {
  const { morphSpeed = 1.65, promptEnd = false, headX = 13, headY = 8, headSpeed = 3.1, irisSpeed = 4.4, turn = false, tilt = 0, dart = false, focus = false } = options
  const morph = new Spring(0, morphSpeed, 0.75)
  const head = { x: new Spring(0, headSpeed, 0.82), y: new Spring(0, headSpeed, 0.82) }
  const irisX = [0, 1].map(() => new Spring(0, irisSpeed, 0.78))
  const irisY = new Spring(0, irisSpeed, 0.78)
  const near = [0, 1].map(() => new Spring(0, 2.6, 0.7))
  const seen = { x: MIDDLE[0], y: MIDDLE[1], age: 0 }
  let open = false
  let wait = 0
  let blink = -1
  let shut = 0
  const still = promptEnd ? 0.6 : 0.05

  return {
    enter() {
      open = true
      morph.target = 1
      wait = mix(3, 4.5, Math.random())
      seen.age = 1
    },
    leave() {
      open = false
      morph.target = 0
    },
    step(dt) {
      morph.step(dt)
      const ready = clamp(morph.x, 0, 1)

      if (open && (wait -= dt) <= 0 && blink < 0) {
        blink = 0
        wait = mix(5, 9, Math.random())
      }
      if (blink >= 0) {
        blink += dt
        if (blink < CLOSE) shut = (blink / CLOSE) ** 2
        else if (blink < CLOSE + HELD) shut = 1
        else shut = (1 - clamp((blink - CLOSE - HELD) / OPEN, 0, 1)) ** 3
        if (blink >= CLOSE + HELD + OPEN) { blink = -1; shut = 0 }
      }

      // Real eyes hold still and jump: look again only once the cursor is well away, or after a while.
      seen.age += dt
      if (!dart || Math.hypot(pointer.x - seen.x, pointer.y - seen.y) > 60 || seen.age > 0.3) {
        seen.x = pointer.x
        seen.y = pointer.y
        seen.age = 0
      }

      const aimX = clamp((seen.x - MIDDLE[0]) / 215, -1, 1)
      const aimY = clamp((seen.y - MIDDLE[1]) / 125, -1, 1)
      head.x.target = open ? aimX * headX : 0
      head.y.target = open ? aimY * headY : 0
      head.x.step(dt)
      head.y.step(dt)

      irisX.forEach((iris, i) => {
        // Each eye aims for itself, so they cross a little when the cursor is between them.
        const own = clamp((seen.x - CENTERS[i][0] - head.x.x) / 190, -1, 1)
        const aim = dart ? aimX * 1.05 - (head.x.x / headX) * 0.6 : own
        iris.target = open ? clamp(aim, -1, 1) * LOOK_X * ready * (1 - near[i].x * 0.35) : 0
        iris.step(dt)
      })
      const lift = dart ? clamp(aimY * 1.05 - (head.y.x / headY) * 0.6, -1, 1) : aimY
      irisY.target = open ? lift * LOOK_Y * ready : 0
      irisY.step(dt)

      near.forEach((spring, i) => {
        const distance = Math.hypot(pointer.x - CENTERS[i][0], pointer.y - CENTERS[i][1])
        spring.target = open && focus ? Math.exp(-((distance / 125) ** 2)) : 0
        spring.step(dt)
      })
    },
    draw() {
      const amount = clamp(morph.x, 0, 1.05)
      const facing = head.x.x / headX

      const eyes = [0, 1].map(i => {
        const away = (i ? 1 : -1) * facing
        const grow = 1 + near[i].x * 0.07 - near[1 - i].x * 0.03
        return {
          width: grow * (turn ? 1 - away * (away > 0 ? 0.17 : 0.05) : 1),
          height: grow * (turn ? 1 - away * (away > 0 ? 0.06 : 0.02) : 1),
        }
      })
      // Laid out from their widths, so the two rings always share one stroke.
      const halfWidths = eyes.map(eye => OUTER * eye.width)
      const middle = MIDDLE[0] + head.x.x
      const left = middle - (halfWidths[0] + halfWidths[1]) + OVERLAP / 2 + halfWidths[0]
      const centers = [left, left + halfWidths[0] + halfWidths[1] - OVERLAP]

      eyes.forEach((eye, i) => {
        const bend = shut * 9
        const cx = centers[i]
        const cy = MIDDLE[1] + head.y.x + shut * 10
        const innerHeight = Math.max(0, mix(INNER * eye.height, -4, shut))
        redraw(
          rings[i],
          eyeOutline(cx, cy, mix(halfWidths[i], 88, shut), mix(OUTER * eye.height, 19, shut), mix(0.708, 0.93, shut), mix(0.5523, 0.7, shut), bend) +
            eyeOutline(cx, cy, mix(INNER * eye.width, 62, shut), innerHeight, 0.7707, 0.5523, bend),
        )
        const squeeze = clamp(innerHeight / INNER, 0, 1.1)
        const narrow = eye.width * mix(1, 0.8, shut)
        redraw(letters[i], toPath(
          uncurl(amount, 116 + near[i].x * 8, 44 + near[i].x * 20, true).map(([x, y]): Point => [
            cx + (x + irisX[i].x) * narrow,
            cy + (y + irisY.x) * squeeze + bend * (1 - squeeze),
          ]),
        ))
        if (tilt) {
          const lean = `rotate(${(facing * tilt).toFixed(3)} ${MIDDLE[0]} ${MIDDLE[1] + 70})`
          rings[i].setAttribute("transform", lean)
          letters[i].setAttribute("transform", lean)
        }
      })
    },
    resting: () =>
      blink < 0 && morph.resting(promptEnd ? 0.01 : 0.001) && head.x.resting(still) && head.y.resting(still) && irisY.resting(still) &&
      irisX.every(iris => iris.resting(still)) && near.every(spring => spring.resting(0.002)),
  }
}

export const eyesFollow = tuneEyes()
export const eyesTurn = tuneEyes({ turn: true, headX: 16 })
/** 3B with a quicker morph: the one in the site header. */
export const eyesTurnQuick = tuneEyes({ turn: true, headX: 16, morphSpeed: 3, promptEnd: true })
export const eyesTilt = tuneEyes({ tilt: 8, headX: 11, headY: 10, headSpeed: 2.4 })
export const eyesDart = tuneEyes({ dart: true, irisSpeed: 8.5, headSpeed: 1.5, headX: 20, headY: 11 })
export const eyesFocus = tuneEyes({ focus: true })
