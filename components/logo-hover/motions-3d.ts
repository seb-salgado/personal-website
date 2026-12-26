import type * as Three from "three"
import { CENTERS, MIDDLE, VIEW, innerPoints, letterPoints, outerPoints, type Point } from "./geometry"
import { Spring, clamp, mix } from "./physics"
import type { CreateMotion, Parts, Pointer } from "./types"

// The logo extruded in three.js. The camera is set so that a flat logo at depth 0 lands
// exactly on the SVG, so the page shows the SVG at rest and swaps to the canvas on hover.

const MARGIN = 130
const DISTANCE = 1150
const WIDTH = VIEW.width + MARGIN * 2
const HEIGHT = VIEW.height + MARGIN * 2

type Library = typeof import("./three")
let library: Promise<Library> | undefined
/** three.js loads on its own, the first time a 3D version needs it. If that fails, the next call tries again. */
export const loadThree = () =>
  (library ??= import("./three").catch(error => { library = undefined; throw error }))

const vertexShader = `
  varying vec3 vNormal;
  varying float vDepth;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vDepth = position.z + .5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`

// Faces are the logo's own colour, so facing front it is the flat logo. Sides get the light.
const fragmentShader = `
  uniform vec3 ink, low, high;
  uniform float side;
  uniform vec2 lamp;
  varying vec3 vNormal;
  varying float vDepth;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 light = normalize(vec3(lamp, .55));
    float lit = dot(n, light) * .5 + .5;
    vec3 wall = mix(low, high, smoothstep(.08, .95, lit)) * mix(.86, 1., vDepth);
    float turned = 1. - abs(n.z);
    vec3 face = mix(ink, mix(low, high, .5 + .5 * n.y), clamp(turned * .55, 0., .3));
    gl_FragColor = vec4(mix(face, wall, side), 1.);
  }`

interface Solid {
  units: Three.Group[]
  rings: Three.Mesh[]
  letters: Three.Mesh[]
  lamp: Three.Vector2
}

/** Runs a 3D motion: update moves the solids, given whether the logo is hovered. */
export function solid(
  { svg }: Parts,
  build: (three: Library, solid: Solid) => { step(dt: number, hovered: boolean): void; draw(): void; resting(): boolean; enter?(): void; leave?(): void },
) {
  const canvas = document.createElement("canvas")
  canvas.setAttribute("aria-hidden", "true")
  Object.assign(canvas.style, {
    position: "absolute",
    left: `${(-MARGIN / VIEW.width) * 100}%`,
    top: `${(-MARGIN / VIEW.height) * 100}%`,
    width: `${(WIDTH / VIEW.width) * 100}%`,
    height: `${(HEIGHT / VIEW.height) * 100}%`,
    maxWidth: "none",
    pointerEvents: "none",
    visibility: "hidden",
  })
  let hovered = false
  let dead = false
  let scene: { inner: ReturnType<typeof build>; render(): void; colour(): void; dispose(): void } | undefined

  loadThree().then(three => {
    if (dead) return
    const renderer = new three.WebGLRenderer({ canvas, alpha: true, antialias: true })
    const world = new three.Scene()
    const camera = new three.PerspectiveCamera((Math.atan(HEIGHT / 2 / DISTANCE) * 360) / Math.PI, WIDTH / HEIGHT, 100, 3000)
    camera.position.z = DISTANCE

    const uniforms = {
      ink: { value: new three.Vector3() },
      low: { value: new three.Vector3() },
      high: { value: new three.Vector3() },
      lamp: { value: new three.Vector2(0.5, 0.75) },
    }
    const materials = [0, 1].map(side => new three.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...uniforms, side: { value: side } } }))

    const flip = (points: Point[]) => points.map(([x, y]) => new three.Vector2(x, -y))
    const extrude = (outline: Point[], hole?: Point[]) => {
      const shape = new three.Shape(flip(outline))
      if (hole) shape.holes.push(new three.Path(flip(hole)))
      return new three.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.5)
    }
    const ring = extrude(outerPoints(40), innerPoints(40))
    // The spine repeats its corner points, which the triangulation does not need.
    const letter = extrude(letterPoints())

    const parts: Solid = { units: [], rings: [], letters: [], lamp: uniforms.lamp.value }
    for (const [cx] of CENTERS) {
      const unit = new three.Group()
      unit.position.x = cx - MIDDLE[0]
      const ringMesh = new three.Mesh(ring, materials)
      const letterMesh = new three.Mesh(letter, materials)
      unit.add(ringMesh, letterMesh)
      world.add(unit)
      parts.units.push(unit)
      parts.rings.push(ringMesh)
      parts.letters.push(letterMesh)
    }

    let width = 0
    const inner = build(three, parts)
    scene = {
      inner,
      colour() {
        const [r, g, b] = (getComputedStyle(svg).color.match(/[\d.]+/g) ?? ["24", "25", "28"]).map(Number)
        uniforms.ink.value.set(r, g, b).divideScalar(255)
        const dark = r + g + b < 380
        uniforms.low.value.set(...(dark ? [0.47, 0.485, 0.51] : [0.27, 0.275, 0.29]) as [number, number, number])
        uniforms.high.value.set(...(dark ? [0.82, 0.832, 0.852] : [0.6, 0.61, 0.63]) as [number, number, number])
      },
      render() {
        const next = svg.clientWidth || svg.getBoundingClientRect().width
        if (next !== width) {
          width = next
          // Small sizes are drawn with extra pixels: at 60px wide, every edge counts.
          const ratio = Math.max(window.devicePixelRatio, width < 120 ? 4 : 2)
          renderer.setPixelRatio(ratio)
          renderer.setSize((width * WIDTH) / VIEW.width, (width * HEIGHT) / VIEW.width, false)
        }
        renderer.render(world, camera)
      },
      dispose() {
        ring.dispose()
        letter.dispose()
        materials.forEach(material => material.dispose())
        renderer.dispose()
        renderer.forceContextLoss()
      },
    }
    svg.parentElement?.append(canvas)
    scene.colour()
    // Drawn once while hidden, so the first hover doesn't wait for the shaders.
    scene.render()
    if (hovered) inner.enter?.()
  }).catch(() => { /* No three.js or no WebGL: the logo stays flat. */ })

  const show = (three: boolean) => {
    canvas.style.visibility = three ? "visible" : "hidden"
    svg.style.visibility = three ? "hidden" : ""
  }

  return {
    ready: () => scene !== undefined,
    enter() { hovered = true; scene?.colour(); scene?.inner.enter?.() },
    leave() { hovered = false; scene?.inner.leave?.() },
    step(dt: number) { scene?.inner.step(dt, hovered) },
    draw() {
      if (!scene) return
      scene.inner.draw()
      scene.render()
      show(true)
    },
    resting() {
      const done = !scene || scene.inner.resting()
      if (done) show(false)
      return done
    },
    dispose() {
      dead = true
      show(false)
      scene?.dispose()
      canvas.remove()
    },
  }
}

export const FLAT = 0.001

/** 2. Two extruded coins, wobbling like coins set spinning on a table. */
export const coins: CreateMotion = parts =>
  solid(parts, (three, { units, rings, letters }) => {
    const DEPTH = 46
    const depth = new Spring(0, 1.9, 0.72)
    const tilt = new Spring(0, 1.5, 0.62)
    const apart = new Spring(0, 3, 0.6)
    const axis = new three.Vector3()
    const roll = new three.Quaternion()
    const forward = new three.Vector3(0, 0, 1)
    let phase = -0.6
    return {
      enter() { if (tilt.resting(0.01)) phase = -0.6 },
      step(dt, hovered) {
        phase += dt * 2.5
        depth.target = hovered ? 1 : 0
        tilt.target = hovered ? 0.6 : 0
        // They only close up again once they are flat enough not to cut into each other.
        apart.target = hovered || Math.abs(tilt.x) > 0.2 ? 27 : 0
        depth.step(dt)
        tilt.step(dt)
        apart.step(dt)
      },
      draw() {
        units.forEach((unit, i) => {
          const angle = phase + i * 0.55
          axis.set(Math.sin(angle), Math.cos(angle), 0)
          unit.quaternion.setFromAxisAngle(axis, tilt.x)
          unit.quaternion.multiply(roll.setFromAxisAngle(forward, Math.sin(angle * 0.5 + 0.4) * tilt.x * 0.26))
          unit.position.x = CENTERS[i][0] - MIDDLE[0] + (i ? 1 : -1) * apart.x
          rings[i].scale.z = letters[i].scale.z = Math.max(FLAT, depth.x * DEPTH)
        })
      },
      resting: () => depth.target === 0 && depth.resting(0.002) && tilt.resting(0.002) && apart.resting(),
    }
  })

/** 4. A gyroscope: the rings turn one way and the letters another, then lock flat. */
const tuneGyroscope = (quick: boolean): CreateMotion => parts =>
  solid(parts, (three, { units, rings, letters }) => {
    const DEPTH = 40
    const depth = new Spring(0, 2.6, 0.75)
    const apart = new Spring(0, 3, 0.62)
    const spins = [
      { angle: 0, v: 0, cruise: 2.5, kick: 6.5, lock: 0 },
      { angle: 0, v: 0, cruise: -1.9, kick: -5, lock: 0 },
    ]
    const TURN = Math.PI * 2
    const axes = [-1, 1].map(side => [
      new three.Vector3(0.32 * side, 1, 0).normalize(),
      new three.Vector3(1, -0.32 * side, 0).normalize(),
    ])
    let locked = true
    // The quick one ends as soon as what is left to move is too small to see.
    const [pull, drag, near] = quick ? [110, 18, 0.35] : [62, 12, 0.25]
    const still = quick ? { depth: 0.02, apart: 0.6, angle: 0.02, speed: 0.3 } : { depth: 0.002, apart: 0.05, angle: 0.002, speed: 0.02 }
    return {
      enter() {
        if (locked) for (const spin of spins) if (Math.abs(spin.v) < Math.abs(spin.kick)) spin.v = spin.kick
        locked = false
        if (quick) { depth.tune(2.6, 0.75); apart.tune(3, 0.62) }
      },
      leave() {
        locked = true
        if (quick) { depth.tune(3.6, 0.85); apart.tune(4, 0.8) }
        // Carry on the same way to the next flat position, never backwards.
        for (const spin of spins) {
          const way = Math.sign(spin.cruise)
          const coast = spin.angle * way + Math.abs(spin.v) * 0.12
          spin.lock = way * Math.ceil(coast / TURN) * TURN
        }
      },
      step(dt, hovered) {
        depth.target = hovered ? 1 : 0
        const loose = hovered || spins.some(spin => Math.abs(spin.angle - spin.lock) > near)
        if (loose && !hovered) depth.target = 1
        apart.target = loose ? 25 : 0
        depth.step(dt)
        apart.step(dt)
        for (const spin of spins) {
          if (hovered) spin.v += (spin.cruise - spin.v) * 1.7 * dt
          else spin.v += ((spin.lock - spin.angle) * pull - spin.v * drag) * dt
          spin.angle += spin.v * dt
        }
      },
      draw() {
        units.forEach((unit, i) => {
          const side = i ? 1 : -1
          unit.position.x = CENTERS[i][0] - MIDDLE[0] + side * apart.x
          rings[i].quaternion.setFromAxisAngle(axes[i][0], spins[0].angle * -side)
          letters[i].quaternion.setFromAxisAngle(axes[i][1], spins[1].angle)
          rings[i].scale.z = letters[i].scale.z = Math.max(FLAT, depth.x * DEPTH)
        })
      },
      resting: () => locked && depth.resting(still.depth) && apart.resting(still.apart) && spins.every(s => Math.abs(s.angle - s.lock) < still.angle && Math.abs(s.v) < still.speed),
    }
  })

export const gyroscope = tuneGyroscope(false)
/** The gyroscope with a quicker finish: the one in the site header. */
export const gyroscopeQuick = tuneGyroscope(true)

/** 5. One solid block that turns to face the cursor, its letters standing proud of the rings. */
export const block = (parts: Parts, pointer: Pointer) =>
  solid(parts, (three, { units, rings, letters, lamp }) => {
    const depth = new Spring(0, 2.8, 0.5)
    const rise = new Spring(0, 2.2, 0.42)
    const x = new Spring(0, 2.1, 0.5)
    const y = new Spring(0, 2.1, 0.5)
    const pivot = new three.Quaternion()
    const euler = new three.Euler()
    return {
      step(dt, hovered) {
        const nx = clamp((pointer.x - MIDDLE[0]) / 260, -1, 1)
        const ny = clamp((pointer.y - MIDDLE[1]) / 150, -1, 1)
        depth.target = hovered ? 1 : 0
        rise.target = hovered ? 1 : 0
        x.target = hovered ? nx * 0.54 : 0
        y.target = hovered ? ny * 0.5 : 0
        for (const spring of [depth, rise, x, y]) spring.step(dt)
        lamp.set(mix(0.3, 0.9, (nx + 1) / 2) * (nx < 0 ? -1 : 1), -ny * 0.5 + 0.6)
      },
      draw() {
        pivot.setFromEuler(euler.set(y.x, x.x, 0))
        const thick = Math.max(FLAT, depth.x * 52)
        const lift = Math.max(0, rise.x) * 12
        units.forEach((unit, i) => {
          // Both halves turn about the middle of the logo, as one piece.
          unit.position.set(CENTERS[i][0] - MIDDLE[0], 0, 0).applyQuaternion(pivot)
          unit.quaternion.copy(pivot)
          rings[i].scale.z = thick
          letters[i].scale.z = thick
          letters[i].position.z = lift
        })
      },
      resting: () => depth.target === 0 && [depth, rise, x, y].every(s => s.resting(0.002)),
    }
  })
