import type * as Three from "three"
import { CENTERS, MIDDLE } from "./geometry"
import { FLAT, solid } from "./motions-3d"
import { Spring } from "./physics"
import type { CreateMotion } from "./types"

// Versions of idea 4 in which the two halves no longer mirror each other.

interface Spin {
  /** The line it turns about, across the logo's face. */
  axis: [number, number]
  /** Turning speed in radians per second, and the push it starts with. */
  cruise: number
  kick: number
}

interface Half {
  ring: Spin
  letter: Spin
  /** Seconds it waits before it starts, and again before it stops. */
  delay?: number
}

const TURN = Math.PI * 2
const DEPTH = 40
const APART = 32

type Body = { mesh: Three.Mesh; axis: Three.Vector3; angle: number; v: number; lock: number }

const flat = (body: Body) => Math.abs(body.angle - body.lock) < 0.002 && Math.abs(body.v) < 0.02

export const tuneGyroscope = (settings: [Half, Half]): CreateMotion => parts =>
  solid(parts, (three, { units, rings, letters }) => {
    const apart = new Spring(0, 3, 0.62)
    const halves = settings.map((half, i) => ({
      delay: half.delay ?? 0,
      on: false,
      depth: new Spring(0, 2.6, 0.75),
      bodies: [half.ring, half.letter].map((spin, k) => ({
        mesh: (k ? letters : rings)[i],
        axis: new three.Vector3(...spin.axis, 0).normalize(),
        angle: 0, v: 0, lock: 0, spin,
      })),
    }))
    let since = 0

    return {
      enter() { since = 0 },
      leave() { since = 0 },
      step(dt, hovered) {
        since += dt
        let turning = hovered
        for (const half of halves) {
          if (half.on !== hovered && since >= half.delay) {
            half.on = hovered
            for (const body of half.bodies) {
              const way = Math.sign(body.spin.cruise)
              if (hovered) body.v = way * Math.max(Math.abs(body.v), Math.abs(body.spin.kick))
              // Carry on the same way to the next flat position, never backwards.
              else body.lock = way * Math.ceil((body.angle * way + Math.abs(body.v) * 0.12) / TURN) * TURN
            }
          }
          const busy = half.on || half.bodies.some(body => Math.abs(body.angle - body.lock) > 0.25)
          turning ||= busy
          half.depth.target = busy ? 1 : 0
          half.depth.step(dt)
          for (const body of half.bodies) {
            if (half.on) body.v += (body.spin.cruise - body.v) * 1.7 * dt
            else body.v += ((body.lock - body.angle) * 62 - body.v * 12) * dt
            body.angle += body.v * dt
          }
        }
        apart.target = turning ? APART : 0
        apart.step(dt)
      },
      draw() {
        halves.forEach((half, i) => {
          units[i].position.x = CENTERS[i][0] - MIDDLE[0] + (i ? 1 : -1) * apart.x
          for (const body of half.bodies) {
            body.mesh.quaternion.setFromAxisAngle(body.axis, body.angle)
            body.mesh.scale.z = Math.max(FLAT, half.depth.x * DEPTH)
          }
        })
      },
      resting: () => apart.resting() && halves.every(half => !half.on && half.depth.resting(0.002) && half.bodies.every(flat)),
    }
  })

/** Both halves make the same move, the right one a beat behind, so they also lock one after the other. */
export const gyroscopeEcho = tuneGyroscope([
  { ring: { axis: [-0.32, 1], cruise: 2.5, kick: 6.5 }, letter: { axis: [1, 0.32], cruise: -1.9, kick: -5 } },
  { ring: { axis: [-0.32, 1], cruise: 2.5, kick: 6.5 }, letter: { axis: [1, 0.32], cruise: -1.9, kick: -5 }, delay: 0.26 },
])

/** Each half has its own axes and speeds, so they never line up. */
export const gyroscopeFree = tuneGyroscope([
  { ring: { axis: [0.25, 1], cruise: 2.1, kick: 5.5 }, letter: { axis: [1, 0.5], cruise: -2.7, kick: -6 } },
  { ring: { axis: [1, -0.75], cruise: -2.8, kick: -6.5 }, letter: { axis: [-0.2, 1], cruise: 1.7, kick: 4.2 }, delay: 0.09 },
])

/** The right half does what the left half's other part does: one ring spins while the other tumbles. */
export const gyroscopeCross = tuneGyroscope([
  { ring: { axis: [0, 1], cruise: 2.4, kick: 6.2 }, letter: { axis: [1, 0], cruise: 2.4, kick: 6.2 } },
  { ring: { axis: [1, 0], cruise: 2.4, kick: 6.2 }, letter: { axis: [0, 1], cruise: 2.4, kick: 6.2 } },
])

/** One half turns over while the other holds still, then they trade places. */
export const gyroscopeRelay: CreateMotion = parts =>
  solid(parts, (three, { units, rings, letters }) => {
    const BEAT = 0.82
    const apart = new Spring(0, 3, 0.62)
    const depth = new Spring(0, 2.6, 0.75)
    const halves = [0, 1].map(i => {
      const make = (mesh: Three.Mesh, x: number, y: number): Body => ({ mesh, axis: new three.Vector3(x, y, 0).normalize(), angle: 0, v: 0, lock: 0 })
      return [make(rings[i], i ? 0.25 : -0.25, 1), make(letters[i], 1, i ? -0.25 : 0.25)]
    })
    let turn = 0
    let wait = 0
    return {
      enter() { wait = 0 },
      step(dt, hovered) {
        if (hovered && (wait -= dt) <= 0) {
          const [ring, letter] = halves[turn]
          ring.lock += TURN
          letter.lock -= TURN
          turn = 1 - turn
          wait = BEAT
        }
        const turning = hovered || halves.flat().some(body => Math.abs(body.angle - body.lock) > 0.25)
        depth.target = turning ? 1 : 0
        apart.target = turning ? APART : 0
        depth.step(dt)
        apart.step(dt)
        for (const [ring, letter] of halves) {
          ring.v += ((ring.lock - ring.angle) * 46 - ring.v * 11.4) * dt
          // The letter is looser, so it swings a little past flat and settles.
          letter.v += ((letter.lock - letter.angle) * 40 - letter.v * 8.2) * dt
          ring.angle += ring.v * dt
          letter.angle += letter.v * dt
        }
      },
      draw() {
        halves.forEach((bodies, i) => {
          units[i].position.x = CENTERS[i][0] - MIDDLE[0] + (i ? 1 : -1) * apart.x
          for (const body of bodies) {
            body.mesh.quaternion.setFromAxisAngle(body.axis, body.angle)
            body.mesh.scale.z = Math.max(FLAT, depth.x * DEPTH)
          }
        })
      },
      resting: () => depth.target === 0 && depth.resting(0.002) && apart.resting() && halves.flat().every(flat),
    }
  })
