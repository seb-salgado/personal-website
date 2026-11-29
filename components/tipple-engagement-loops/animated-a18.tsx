"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import useMeasure from "react-use-measure"
import { useLoopsTuning } from "./tuner-context"

// Animated A18 — the day control as a dash track: one short dash per day (DASH_LENGTH
// long, DASH_GAP apart, like the loops' own dashes), repeating 01–42, no numbers.
// The current day opens into its "Day 11" label, which fills from grey to the text
// colour over the day; the old day closes back into a dash. The track stays still
// and the label walks along it (FOLLOW "edge"), scrolling only at the edge. It
// scrolls sideways (swipe, trackpad); hovering darkens a day's dash.
//
// One clock drives everything: it counts days (DAY_SECONDS per day), and each
// loop's arrowhead sits at its share of the current lap: Check-in laps every day,
// Intention every 2 (set at one check-in, redeemed at the next), Weekly Settlement
// every 7, the 6-Week Plan every 42. Nothing ever stops. Clicking a day jumps
// there and keeps the day's progress: Check-in carries on, and the slower
// arrowheads glide to their new place (GLIDE_MS). After Day 42 the days carry on
// into Day 01. If someone scrolls the days, they move on from there and never snap
// back. The diagram is as A14. With reduced motion the clock doesn't run; days can
// still be picked.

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
const CYCLE = 42 // days before the strip comes back to Day 01
const GLIDE_MS = 600 // how long the slower arrowheads take to reach a picked day
const STRIP_GAP = 32 // px from the day track to the top of the diagram
const DASH_LENGTH = 4 // px, each day's dash: the loops' dash length
const DASH_GAP = 4 // px between dashes: the loops' gap
const LABEL_PADDING = 6 // px either side of the current day's label
// How the strip follows the current day: "left" keeps it at the left edge,
// "centre" in the middle, and "edge" leaves the strip still until the day reaches
// an edge.
const FOLLOW: "left" | "centre" | "edge" = "edge"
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

const pad2 = (n: number) => String(n).padStart(2, "0")
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
const mod1 = (x: number) => x - Math.floor(x)

// The track renders five cycles of days: two before the current day's cycle, that
// cycle, and two after, so it can be scrolled either way and runs on past 42. (At
// 8px a day, fewer cycles would barely outgrow the track's own width.)
const CYCLES_BEFORE = 2
const CYCLES_SHOWN = 5
const windowStart = (day: number) => CYCLE * Math.floor(day / CYCLE) - CYCLE * CYCLES_BEFORE

export function EngagementLoopsAnimatedA18({ className }: { className?: string }) {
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
  // `clock` counts days since Day 01 began (Day n is clock n-1 to n). `current` is
  // the whole day, kept in state so the strip re-renders when it changes.
  const clock = useRef(0)
  const [current, setCurrent] = useState(0)
  const currentRef = useRef(0)
  const glides = useRef(LOOPS.map(() => ({ from: 0, start: 0 })))
  const ringRefs = useRef<Array<SVGPathElement | null>>([])
  const headRefs = useRef<Array<SVGPathElement | null>>([])
  const fillRef = useRef<HTMLSpanElement | null>(null)
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef(new Map<number, HTMLButtonElement>())
  const pendingScroll = useRef<{ anchor: number; anchorLeft: number; delta: number } | null>(null)

  // Where the strip should move when the current day changes from `from` to `to`,
  // measured before the change. The new day's label is about to open ("Day "
  // grows in) and the old one's to close, so the new day's final box is worked
  // out from today's layout.
  const followDelta = useCallback((from: number, to: number) => {
    const scroller = scrollerRef.current
    const a = itemRefs.current.get(from)
    const b = itemRefs.current.get(to)
    if (!scroller || !a || !b) return 0
    // The current day is its label; the others are dashes. Becoming current, a day
    // grows by the label's width less a dash, and the old day shrinks by as much.
    const label = a.querySelector<HTMLElement>("[data-label-inner]")?.offsetWidth ?? 0
    const prefix = label - DASH_LENGTH
    const bLeft = b.offsetLeft - (from < to ? prefix : 0)
    const bWidth = b.offsetWidth + prefix
    if (FOLLOW === "edge") {
      const viewLeft = scroller.scrollLeft
      const viewRight = viewLeft + scroller.clientWidth
      const aVisible = a.offsetLeft + a.offsetWidth > viewLeft && a.offsetLeft < viewRight
      if (!aVisible) return 0
      if (bLeft + bWidth > viewRight) return bLeft + bWidth - viewRight
      if (bLeft < viewLeft) return bLeft - viewLeft
      return 0
    }
    const f = FOLLOW === "centre" ? 0.5 : 0
    return bLeft + f * bWidth - (a.offsetLeft + f * a.offsetWidth)
  }, [])

  const goTo = useCallback(
    (to: number, glide: boolean) => {
      const from = currentRef.current
      if (to === from) return
      const a = itemRefs.current.get(from)
      pendingScroll.current = {
        anchor: from,
        anchorLeft: a?.offsetLeft ?? 0,
        delta: followDelta(from, to),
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
    [followDelta],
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
      const day = Math.floor(clock.current)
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

  // After the strip re-renders: keep the old day where it was if the window of
  // days shifted, then move the strip as FOLLOW says (smoothly).
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const pending = pendingScroll.current
    if (!scroller || !pending) return
    pendingScroll.current = null
    const anchor = itemRefs.current.get(pending.anchor)
    if (anchor) scroller.scrollLeft += anchor.offsetLeft - pending.anchorLeft
    if (pending.delta) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      scroller.scrollBy({ left: pending.delta, behavior: reduce ? "auto" : "smooth" })
    }
  }, [current])

  // Put the current day where FOLLOW keeps it: at the start, and again whenever
  // the strip's size or type size changes, until someone scrolls or picks a day.
  const touched = useRef(false)
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const item = itemRefs.current.get(currentRef.current)
    if (!scroller || !item || touched.current) return
    // Line the label's text up with the diagram's left edge, past its padding.
    const inset = DASH_GAP / 2 + LABEL_PADDING
    scroller.scrollLeft = item.offsetLeft + inset
  }, [width, L.font])

  const first = windowStart(current)
  const days = Array.from({ length: CYCLE * CYCLES_SHOWN }, (_, k) => first + k)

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
      {/* The day track: one dash per day; the current day is its label. Scrolls
          sideways; its scrollbar is hidden. */}
      <div
        ref={scrollerRef}
        onPointerDown={() => (touched.current = true)}
        onWheel={() => (touched.current = true)}
        onTouchStart={() => (touched.current = true)}
        role="group"
        aria-label="Day"
        className="relative flex items-center overflow-x-auto overscroll-x-contain whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        // overflowAnchor: the track keeps its place itself when days are added or
        // removed off-screen; the browser's own anchoring would count it twice.
        style={{ marginBottom: STRIP_GAP, fontSize: L.font, overflowAnchor: "none" }}
      >
        {days.map((d) => {
          const isCurrent = d === current
          const label = pad2((((d % CYCLE) + CYCLE) % CYCLE) + 1)
          return (
            <button
              key={d}
              ref={(el) => {
                if (el) itemRefs.current.set(d, el)
                else itemRefs.current.delete(d)
              }}
              type="button"
              aria-label={`Day ${label}`}
              aria-current={isCurrent ? "date" : undefined}
              onClick={() => goTo(d, true)}
              className="group flex h-6 shrink-0 cursor-pointer items-center outline-none focus-visible:underline"
              style={{ paddingInline: DASH_GAP / 2 }}
            >
              {/* The dash, closed on the current day. */}
              <span
                aria-hidden
                className="inline-grid transition-[grid-template-columns] duration-300 ease-out"
                style={{ gridTemplateColumns: isCurrent ? "0fr" : "1fr" }}
              >
                <span className="overflow-hidden">
                  <span
                    className="block bg-[var(--tl-stroke)] transition-colors group-hover:bg-[var(--tl-day)]"
                    style={{ width: DASH_LENGTH, height: STROKE }}
                  />
                </span>
              </span>
              {/* The label, open on the current day. */}
              <span
                aria-hidden
                className="inline-grid transition-[grid-template-columns] duration-300 ease-out"
                style={{ gridTemplateColumns: isCurrent ? "1fr" : "0fr" }}
              >
                <span data-label-inner className="overflow-hidden whitespace-pre">
                  <span
                    ref={isCurrent ? fillRef : undefined}
                    className="inline-block font-medium tabular-nums"
                    style={{
                      paddingInline: LABEL_PADDING,
                      color: "transparent",
                      backgroundImage: `linear-gradient(90deg, ${NAME} var(--day-fill, 0%), var(--tl-stroke) var(--day-fill, 0%))`,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                    }}
                  >
                    {`Day ${label}`}
                  </span>
                </span>
              </span>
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
