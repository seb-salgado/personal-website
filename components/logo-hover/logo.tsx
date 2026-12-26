"use client"

import { useEffect, useRef } from "react"
import { useMotionPreference } from "@/hooks/use-motion-preference"
import { CENTERS, LETTER_PATH, MIDDLE, RING_PATH, TO_ORIGIN, VIEW } from "./geometry"
import { restore } from "./motions-2d"
import type { CreateMotion, Motion, Pointer } from "./types"

const STEP = 1 / 240

interface LogoProps {
  create: CreateMotion
  /** Left out, the size comes from className. */
  width?: number
  className?: string
  /** Plays without a cursor, as if it were resting on the logo. */
  playing?: boolean
}

/** The SS logo with a hover animation. The hover area is the logo, or the link around it, and never moves. */
export function Logo({ create, width, className = "", playing = false }: LogoProps) {
  const area = useRef<HTMLSpanElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const force = useRef<(on: boolean) => void>(() => {})
  const reduce = useMotionPreference()

  useEffect(() => {
    const host = area.current
    const root = svg.current
    if (!host || !root || reduce) return
    const target = host.closest("a") ?? host

    const paths = [...root.querySelectorAll<SVGPathElement>(":scope > path")]
    const parts = { svg: root, rings: paths.slice(0, 2), letters: paths.slice(2) }
    const pointer: Pointer = { x: MIDDLE[0], y: MIDDLE[1], vx: 0, vy: 0 }
    const motion: Motion = create(parts, pointer)
    let hovered = false
    let mouse = false
    let forced = false
    let active = false
    let frame = 0
    let last = 0
    let spare = 0
    let moved = 0
    let tap = 0

    const tick = (now: number) => {
      const passed = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      spare += passed
      // The leave event can go missing when the cursor jumps out of the window.
      if (hovered && mouse && !target.matches(":hover")) { hovered = false; update() }
      if (forced && !hovered) {
        // A slow, wandering stand-in for the cursor
        const x = MIDDLE[0] + Math.sin(now / 900) * 170
        const y = MIDDLE[1] + Math.sin(now / 620) * 75
        pointer.vx = (x - pointer.x) / passed
        pointer.vy = (y - pointer.y) / passed
        pointer.x = x
        pointer.y = y
      } else {
        const fade = Math.exp(-passed * 14)
        pointer.vx *= fade
        pointer.vy *= fade
      }
      while (spare >= STEP) { motion.step(STEP); spare -= STEP }
      if (!active && motion.resting()) {
        restore(parts, RING_PATH, LETTER_PATH)
        frame = 0
        last = 0
        return
      }
      motion.draw()
      frame = requestAnimationFrame(tick)
    }

    const update = () => {
      const next = hovered || forced
      if (next === active) return
      active = next
      if (active) motion.enter()
      else motion.leave()
      if (!frame) { last = 0; frame = requestAnimationFrame(tick) }
    }

    const track = (event: PointerEvent, fresh = false) => {
      const box = host.getBoundingClientRect()
      const x = VIEW.x + ((event.clientX - box.left) / box.width) * VIEW.width
      const y = VIEW.y + ((event.clientY - box.top) / box.height) * VIEW.height
      const passed = (event.timeStamp - moved) / 1000
      if (fresh) {
        pointer.vx = event.movementX * 60 * (VIEW.width / box.width)
        pointer.vy = event.movementY * 60 * (VIEW.width / box.width)
      } else if (passed > 0.001) {
        pointer.vx += ((x - pointer.x) / passed - pointer.vx) * 0.4
        pointer.vy += ((y - pointer.y) / passed - pointer.vy) * 0.4
      }
      pointer.x = x
      pointer.y = y
      moved = event.timeStamp
    }

    const enter = (event: PointerEvent) => {
      track(event, true)
      hovered = true
      mouse = event.isTrusted && event.pointerType === "mouse"
      update()
      // There is no hover on touch: a tap plays it for a moment.
      window.clearTimeout(tap)
      if (event.pointerType === "touch") tap = window.setTimeout(() => { hovered = false; update() }, 1800)
    }
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      hovered = false
      update()
    }
    const move = (event: PointerEvent) => track(event)

    target.addEventListener("pointerenter", enter)
    target.addEventListener("pointermove", move)
    target.addEventListener("pointerleave", leave)
    force.current = on => { forced = on; update() }

    return () => {
      target.removeEventListener("pointerenter", enter)
      target.removeEventListener("pointermove", move)
      target.removeEventListener("pointerleave", leave)
      force.current = () => {}
      window.clearTimeout(tap)
      cancelAnimationFrame(frame)
      motion.dispose?.()
      restore(parts, RING_PATH, LETTER_PATH)
    }
  }, [create, reduce])

  useEffect(() => force.current(playing), [playing, create, reduce])

  return (
    <span ref={area} className={`relative block shrink-0 ${className}`} style={{ width, aspectRatio: `${VIEW.width} / ${VIEW.height}` }}>
      <svg
        ref={svg}
        role="img"
        aria-label="SS logo"
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
        fill="currentColor"
        className="block size-full overflow-visible"
      >
        {CENTERS.map(([x, y]) => <path key={x} fillRule="evenodd" d={RING_PATH} transform={`translate(${x} ${y}) ${TO_ORIGIN}`} />)}
        {CENTERS.map(([x, y]) => <path key={x} d={LETTER_PATH} transform={`translate(${x} ${y}) ${TO_ORIGIN}`} />)}
      </svg>
    </span>
  )
}
