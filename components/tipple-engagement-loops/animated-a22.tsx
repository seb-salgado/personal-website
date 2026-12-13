"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import useMeasure from "react-use-measure"
import { useLoopsTuning } from "./tuner-context"

// Animated A22 — A21 (plain "Day n" text, the current day in a stroke-only pill
// that fills a little across the day) with three changes:
// - The pill's outline is subtler: the rings' grey at PILL_BORDER_MIX strength.
// - Exactly 42 days, once each. After Day 42 the strip goes back to Day 1.
// - The current day sits in the middle of the strip, except near either end,
//   where the strip can't scroll further and the pill moves off-centre instead.
//   If someone scrolls the strip themselves, it moves on from where they left it
//   (by one day's distance each day) rather than snapping back, until they next
//   pick a day, which centres again.
//
// One clock drives everything: it counts days (DAY_SECONDS per day), and each
// loop's arrowhead sits at its share of the current lap: Check-in laps every day,
// Intention every 2 (set at one check-in, redeemed at the next), Weekly Settlement
// every 7, the 6-Week Plan every 42. Nothing ever stops. Clicking a day jumps
// there and keeps the day's progress: Check-in carries on, and the slower
// arrowheads glide to their new place (GLIDE_MS). The diagram is as A14. With
// reduced motion the clock doesn't run; days can still be picked.

const SITE_FONT = "var(--font-geist), system-ui, sans-serif"

const LOOPS: Array<{ id: string; name: [string, string?]; length: string }> = [
  { id: "check-in", name: ["Check-in"], length: "Instant" },
  { id: "intention", name: ["Intention"], length: "24 hours" },
  { id: "settlement", name: ["Weekly", "Settlement"], length: "7 days" },
  { id: "plan", name: ["6-Week", "Plan"], length: "42 days" },
]

// Default colours, light then dark: grey rings, the arrow and names in the main
// text colour, lengths in grey.
const COLOR_CLASSES = [
  "[--tl-stroke:#AFAFB1] dark:[--tl-stroke:#696A6D]",
  "[--tl-axis:#18191C] dark:[--tl-axis:#F7F7F7]",
  "[--tl-name:#18191C] dark:[--tl-name:#F7F7F7]",
  "[--tl-day:#56565D] dark:[--tl-day:#8A8D93]",
].join(" ")

const RING = "var(--tl-stroke-override, var(--tl-stroke))"
const AXIS = "var(--tl-axis-override, var(--tl-axis))"
const NAME = "var(--tl-name-override, var(--tl-name))"
const LENGTH = "var(--tl-day-override, var(--tl-day))"

const STROKE = 1.25
const DAY_SECONDS = 4 // one day on the clock: one Check-in lap
const LAPS = [1, 2, 7, 42] // each loop's lap, in days
const CYCLE = 42 // days in the strip; after the last, it goes back to Day 1
const GLIDE_MS = 600 // how long the slower arrowheads take to reach a picked day
const STRIP_GAP = 32 // px from the day strip to the top of the diagram
// The current day's pill fills this much of the text colour across the day.
const PILL_TINT = "color-mix(in srgb, var(--tl-name) 8%, transparent)"
// The pill's outline: the rings' grey, faded.
const PILL_BORDER_MIX = 50 // % of the rings' grey
const PILL_BORDER = `color-mix(in srgb, var(--tl-stroke) ${PILL_BORDER_MIX}%, transparent)`
const HEAD_LENGTH = 8 // px, the arrowhead's base to its tip
const HEAD_HALF_WIDTH = 4.5 // px, half the arrowhead's base
const HEAD_OVERLAP = 0.5 // px the timeline runs under its arrowhead, so no seam shows
const KNOCKOUT = 6
const MAX_WIDTH = 792
const FALLBACK_WIDTH = MAX_WIDTH
const COMPACT_BELOW = 480
const DASH_PERIOD = 8 // dash + gap, before evening out per ring
const NAME_WEIGHT = 600
const ARROW_RUN = 16 // from the largest ellipse's right end to the arrow's tip
const ARROW_INSET = 2 // the tip sits this far in from the right edge
const NAME_GAP = 12 // minimum room between neighbouring names on one line
const LABEL_GAP = 12 // from the arrow's edge to the names above and the lengths below
const CAP_HEIGHT = 0.71 // Geist, as a share of the font size
const DESCENT = 0.22 // Geist descenders below the baseline, as a share of the font size
const DEFAULT_RATIO = 0.65 // ellipse height : width unless the slider says otherwise

function getLayout(width: number, wideRatio: number) {
  const compact = width < COMPACT_BELOW
  const ratio = compact ? 1 : wideRatio // circles on narrow screens
  const font = compact ? 12 : 14
  const lineHeight = Math.round(font * 1.3)
  const arrowRoom = ARROW_RUN + ARROW_INSET // the arrow runs on past the largest ellipse
  const x0 = 1 // the shared starting point, half a stroke in
  const unit = (width - x0 - arrowRoom) / 8 // largest ellipse's width is 8 units
  const pad = 2
  // Room the labels need either side of the arrow (two name lines, in case they wrap).
  const labelsAbove = STROKE / 2 + LABEL_GAP + CAP_HEIGHT * font + lineHeight
  const labelsBelow = STROKE / 2 + LABEL_GAP + (CAP_HEIGHT + DESCENT) * font
  const ringHalf = 4 * unit * ratio
  const axisY = pad + Math.max(ringHalf, labelsAbove)
  const height = axisY + Math.max(ringHalf, labelsBelow) + pad
  return { compact, ratio, font, lineHeight, x0, unit, axisY, height }
}

// Dash pattern that splits the perimeter (Ramanujan's approximation) into an even
// number of equal periods, with dashes centred where the ring meets the timeline.
function ringDash(rx: number, ry: number) {
  const h = ((rx - ry) / (rx + ry)) ** 2
  const perimeter = Math.PI * (rx + ry) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)))
  const periods = Math.max(2, 2 * Math.round(perimeter / DASH_PERIOD / 2))
  const half = perimeter / periods / 2
  // Shifting the pattern back by half a dash centres a dash on the ring's start
  // (its left end, where it meets the timeline); with an even number of periods,
  // another dash is centred half way round, where it meets the timeline again.
  return { dasharray: `${half} ${half}`, offset: half / 2 }
}

// The ring as a path that starts at its left end (the shared starting point) and
// runs clockwise on screen: up over the top, then back under the bottom.
function ringPath(x0: number, cy: number, rx: number, ry: number) {
  return `M ${x0} ${cy} A ${rx} ${ry} 0 1 1 ${x0 + 2 * rx} ${cy} A ${rx} ${ry} 0 1 1 ${x0} ${cy}`
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
const mod1 = (x: number) => x - Math.floor(x)
const dayOf = (clockDays: number) => ((Math.floor(clockDays) % CYCLE) + CYCLE) % CYCLE

export function EngagementLoopsAnimatedA22({ className }: { className?: string }) {
  const [ref, bounds] = useMeasure()
  const width = bounds.width || FALLBACK_WIDTH
  const ratio = useLoopsTuning().ellipseRatio ?? DEFAULT_RATIO
  const L = getLayout(width, ratio)

  // Measure each name on one line (hidden copies). They stay on one line while
  // neighbours keep NAME_GAP apart (band centres are 2 units apart) and the first
  // one doesn't run past the left edge; otherwise they all wrap together.
  const measureRefs = useRef<Array<SVGTextElement | null>>([])
  const [wrap, setWrap] = useState(false)
  useLayoutEffect(() => {
    const widths = measureRefs.current.map((el) => el?.getComputedTextLength() ?? 0)
    const crowded = widths.some((w, i) => i > 0 && (widths[i - 1] + w) / 2 + NAME_GAP > 2 * L.unit)
    const offEdge = widths[0] / 2 > L.x0 + L.unit
    setWrap(crowded || offEdge)
  }, [L.unit, L.font, L.x0])

  const halo = {
    stroke: "var(--color-bg)",
    strokeWidth: KNOCKOUT,
    strokeLinejoin: "round" as const,
    paintOrder: "stroke" as const,
  }

  // Names share a baseline LABEL_GAP above the arrow (the lower line, when
  // wrapped); the lengths' capitals start LABEL_GAP below it.
  const nameBaseline = L.axisY - STROKE / 2 - LABEL_GAP
  const lengthBaseline = L.axisY + STROKE / 2 + LABEL_GAP + CAP_HEIGHT * L.font
  const arrowEnd = width - ARROW_INSET

  // ── The clock ──────────────────────────────────────────────────────────────
  // `clock` counts days since Day 1 began, without end; the strip's day is that
  // count wrapped to 0–41 (Day 1–42). `current` is kept in state so the strip
  // re-renders when it changes.
  const clock = useRef(0)
  const [current, setCurrent] = useState(0)
  const currentRef = useRef(0)
  const glides = useRef(LOOPS.map(() => ({ from: 0, start: 0 })))
  const ringRefs = useRef<Array<SVGPathElement | null>>([])
  const headRefs = useRef<Array<SVGPathElement | null>>([])
  const fillRef = useRef<HTMLSpanElement | null>(null)
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef(new Map<number, HTMLButtonElement>())
  // Set when someone scrolls the strip themselves; cleared when they pick a day.
  const scrolled = useRef(false)

  // Where the strip's scroll should be with day `to` current: centred, as far as
  // the strip's ends allow. After someone has scrolled it, it moves on from where
  // they left it instead, by the distance from day `from` to day `to`.
  const targetFor = useCallback((from: number | null, to: number) => {
    const scroller = scrollerRef.current
    const b = itemRefs.current.get(to)
    if (!scroller || !b) return null
    const centreOf = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2
    const a = from === null ? undefined : itemRefs.current.get(from)
    const target =
      scrolled.current && a
        ? scroller.scrollLeft + centreOf(b) - centreOf(a)
        : centreOf(b) - scroller.clientWidth / 2
    return Math.max(0, Math.min(scroller.scrollWidth - scroller.clientWidth, target))
  }, [])

  const goTo = useCallback(
    (to: number, glide: boolean) => {
      const from = currentRef.current
      if (to === from) return
      const scroller = scrollerRef.current
      const left = targetFor(from, to)
      if (scroller && left !== null && Math.abs(left - scroller.scrollLeft) > 0.5) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        scroller.scrollTo({ left, behavior: reduce ? "auto" : "smooth" })
      }
      if (glide) {
        // Each arrowhead jumps by the days moved, in laps; it glides the part of a
        // lap that shows (forwards for a later day, backwards for an earlier one).
        const now = performance.now()
        const days = to - from
        LOOPS.forEach((_, i) => {
          const g = glides.current[i]
          const remaining = g.from * (1 - easeOutCubic(Math.min(1, (now - g.start) / GLIDE_MS)))
          const laps = Math.abs(days) / LAPS[i]
          const shown = Math.sign(days) * mod1(laps)
          g.from = remaining - shown
          g.start = now
        })
        clock.current += days
      }
      currentRef.current = to
      setCurrent(to)
    },
    [targetFor],
  )

  // Run the clock, and place the arrowheads and the day fill every frame.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000) // a hidden tab doesn't leap ahead
      last = now
      if (!reduce) clock.current += dt / DAY_SECONDS
      const day = dayOf(clock.current)
      if (day !== currentRef.current) goTo(day, false)

      LOOPS.forEach((_, i) => {
        const ring = ringRefs.current[i]
        const head = headRefs.current[i]
        if (!ring || !head) return
        const g = glides.current[i]
        const t = Math.min(1, (now - g.start) / GLIDE_MS)
        const offset = g.from * (1 - easeOutCubic(t))
        const length = ring.getTotalLength()
        const at = mod1(clock.current / LAPS[i] + offset) * length
        const p = ring.getPointAtLength(at)
        const q = ring.getPointAtLength((at + 0.5) % length)
        const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI
        head.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle})`)
      })

      const fill = fillRef.current
      if (fill) fill.style.setProperty("--day-fill", `${reduce ? 100 : mod1(clock.current) * 100}%`)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [goTo])

  // Centre the current day at the start, and again whenever the strip's size or
  // type size changes, unless someone has scrolled it.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const left = targetFor(null, currentRef.current)
    if (scroller && left !== null && !scrolled.current) scroller.scrollLeft = left
  }, [width, L.font, targetFor])

  const days = Array.from({ length: CYCLE }, (_, d) => d)

  const textProps = {
    textAnchor: "middle" as const,
    fontFamily: SITE_FONT,
    fontSize: L.font,
  }

  return (
    <figure
      ref={ref}
      data-default-ellipse-ratio={DEFAULT_RATIO}
      className={`mx-auto w-full max-w-[792px] max-sm:-mx-2 max-sm:w-[calc(100%+16px)] ${COLOR_CLASSES} ${className ?? ""}`}
      style={{ fontFamily: SITE_FONT }}
    >
      {/* The day strip: Day 1–42 as plain text, the current day in a subtle stroke-only
          pill that fills a little across the day. Scrolls sideways; its scrollbar is
          hidden. */}
      <div
        ref={scrollerRef}
        onWheel={() => (scrolled.current = true)}
        onTouchStart={() => (scrolled.current = true)}
        role="group"
        aria-label="Day"
        className="relative flex items-center overflow-x-auto overscroll-x-contain whitespace-nowrap py-px [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ marginBottom: STRIP_GAP, fontSize: L.font, gap: L.compact ? 4 : 6 }}
      >
        {days.map((d) => {
          const isCurrent = d === current
          const label = `Day ${d + 1}`
          return (
            <button
              key={d}
              ref={(el) => {
                if (el) itemRefs.current.set(d, el)
                else itemRefs.current.delete(d)
              }}
              type="button"
              aria-current={isCurrent ? "date" : undefined}
              onClick={() => {
                scrolled.current = false
                goTo(d, true)
              }}
              className={`relative shrink-0 cursor-pointer rounded-full font-medium tabular-nums outline-none transition-colors focus-visible:underline ${
                isCurrent ? "" : "border-transparent text-[var(--tl-stroke)] hover:text-[var(--tl-day)]"
              }`}
              style={{
                padding: L.compact ? "2px 8px" : "3px 10px",
                borderWidth: STROKE,
                borderStyle: "solid",
                // The current day's colours; the others take theirs (and hover) from classes.
                ...(isCurrent ? { borderColor: PILL_BORDER, color: NAME } : {}),
              }}
            >
              <span
                ref={isCurrent ? fillRef : undefined}
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-full"
                style={
                  isCurrent
                    ? { backgroundImage: `linear-gradient(90deg, ${PILL_TINT} var(--day-fill, 0%), transparent var(--day-fill, 0%))` }
                    : { display: "none" }
                }
              />
              <span className="relative">{label}</span>
            </button>
          )
        })}
      </div>

      <svg
        role="img"
        aria-label="Tipple's four engagement loops as nested ellipses that all start at the same moment on a time arrow: Check-in, instant; Intention, 24 hours; Weekly Settlement, 7 days; 6-Week Plan, 42 days."
        width="100%"
        height={L.height}
        viewBox={`0 0 ${width} ${L.height}`}
        style={{ display: "block", overflow: "visible" }}
      >
        {/* Hidden one-line copies of the names, for measuring. */}
        <g aria-hidden visibility="hidden">
          {LOOPS.map((loop, i) => (
            <text
              key={loop.id}
              ref={(el) => {
                measureRefs.current[i] = el
              }}
              x={0}
              y={0}
              fontWeight={NAME_WEIGHT}
              {...textProps}
            >
              {loop.name.filter(Boolean).join(" ")}
            </text>
          ))}
        </g>

        {/* The loops: dashed ellipses 1–4 units across, all touching at the start.
            Rotated half a turn so each ring's pattern starts at the shared point,
            where a dash is centred (see ringDash). */}
        <g fill="none" stroke={RING} strokeWidth={STROKE}>
          {LOOPS.map((loop, i) => {
            const rx = (i + 1) * L.unit
            const ry = rx * L.ratio
            const dash = ringDash(rx, ry)
            const cx = L.x0 + rx
            return (
              <ellipse
                key={loop.id}
                cx={cx}
                cy={L.axisY}
                rx={rx}
                ry={ry}
                strokeDasharray={dash.dasharray}
                strokeDashoffset={dash.offset}
                transform={`rotate(180 ${cx} ${L.axisY})`}
              />
            )
          })}
        </g>

        {/* The time arrow, over the loops, ending in their filled triangle. */}
        <line
          x1={L.x0}
          x2={arrowEnd - HEAD_LENGTH + HEAD_OVERLAP}
          y1={L.axisY}
          y2={L.axisY}
          stroke={AXIS}
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
        <path
          d={`M ${arrowEnd} ${L.axisY} L ${arrowEnd - HEAD_LENGTH} ${L.axisY - HEAD_HALF_WIDTH} L ${arrowEnd - HEAD_LENGTH} ${L.axisY + HEAD_HALF_WIDTH} Z`}
          fill={AXIS}
        />

        {/* The arrowheads: one per ring, placed by the clock each frame. Each
            follows an undrawn copy of its ring that starts at the shared point and
            runs clockwise. */}
        <g>
          {LOOPS.map((loop, i) => {
            const rx = (i + 1) * L.unit
            const ry = rx * L.ratio
            return (
              <g key={loop.id}>
                <path
                  ref={(el) => {
                    ringRefs.current[i] = el
                  }}
                  d={ringPath(L.x0, L.axisY, rx, ry)}
                  fill="none"
                  stroke="none"
                />
                <path
                  ref={(el) => {
                    headRefs.current[i] = el
                  }}
                  d={`M 0 0 L ${-HEAD_LENGTH} ${-HEAD_HALF_WIDTH} L ${-HEAD_LENGTH} ${HEAD_HALF_WIDTH} Z`}
                  fill={AXIS}
                  transform={`translate(${L.x0} ${L.axisY}) rotate(-90)`}
                />
              </g>
            )
          })}
        </g>

        {/* Each loop's band along the arrow: name above, length below. */}
        {LOOPS.map((loop, i) => {
          const cx = L.x0 + (2 * i + 1) * L.unit
          const [first, second] = loop.name
          const lines = wrap ? (second ? [first, second] : [first]) : [loop.name.filter(Boolean).join(" ")]
          return (
            <g key={loop.id}>
              <text
                x={cx}
                y={nameBaseline}
                fill={NAME}
                fontWeight={NAME_WEIGHT}
                style={{ whiteSpace: "pre" }}
                {...textProps}
                {...halo}
              >
                {lines.map((line, j) => (
                  <tspan key={j} x={cx} y={nameBaseline - (lines.length - 1 - j) * L.lineHeight}>
                    {line}
                  </tspan>
                ))}
              </text>
              <text x={cx} y={lengthBaseline} fill={LENGTH} {...textProps} {...halo}>
                {loop.length}
              </text>
            </g>
          )
        })}
      </svg>
    </figure>
  )
}
