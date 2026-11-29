"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import useMeasure from "react-use-measure"
import { useLoopsTuning } from "./tuner-context"

// Animated A3 — A2 with a filled triangle arrowhead leading each beam, turning
// with the ring as it goes. A beam is BEAM_LENGTH long, tip to tail: the front
// HEAD_LENGTH is the triangle, the rest the solid 2.5px stroke.
//
// As before, each beam loops clockwise around its ring from the shared starting
// point on the left, up over the top, at a constant speed. Lap times follow each
// loop's length in check-ins: Daily Check-in 1, Intention 2, Weekly Settlement 7,
// 6-Week Plan 42, times BEAM_LAP (2s), so every 84s all four are back at the start
// together.
//
// The stroke is a single dash on a copy of the ring (pathLength 100) whose offset
// animates; the head rides the same ring with <animateMotion rotate="auto">. Both
// are SVG (SMIL) animations, so they share the SVG's clock and stay locked
// together. Beams sit under the labels, so the labels' halo breaks them as it
// breaks the rings. They are hidden for people who prefer reduced motion.

const SITE_FONT = "var(--font-geist), system-ui, sans-serif"

const LOOPS: Array<{ id: string; name: [string, string?]; length: string }> = [
  { id: "check-in", name: ["Daily", "Check-in"], length: "Instant" },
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
const BEAM_LAP = 2 // seconds for one Daily Check-in lap; the others are multiples
const LAPS = [1, 2, 7, 42] // each loop's lap time, in check-in laps
const BEAM_LENGTH = 32 // px, from the arrowhead's tip to the end of the stroke
const BEAM_STROKE = 2.5 // px, twice the rings' stroke
const HEAD_LENGTH = 8 // px, the arrowhead's base to its tip
const HEAD_HALF_WIDTH = 4.5 // px, half the arrowhead's base
const HEAD_OVERLAP = 0.5 // px the stroke runs under the arrowhead, so no seam shows
const KNOCKOUT = 6
const MAX_WIDTH = 792
const FALLBACK_WIDTH = MAX_WIDTH
const COMPACT_BELOW = 480
const DASH_PERIOD = 8 // dash + gap, before evening out per ring
const TICK = 4 // a tick reaches this far above and below the arrow
const NAME_WEIGHT = 600
const ARROW_RUN = 24 // from the largest ellipse's right end to the arrow's tip
const ARROW_RUN_COMPACT = 16 // the same, on narrow screens
const ARROW_INSET = 2 // the tip sits this far in from the right edge
const NAME_GAP = 12 // minimum room between neighbouring names on one line
const LABEL_GAP = 16 // from the arrow's edge to the names above and the lengths below
const CAP_HEIGHT = 0.71 // Geist, as a share of the font size
const DESCENT = 0.22 // Geist descenders below the baseline, as a share of the font size
const DEFAULT_RATIO = 0.65 // ellipse height : width unless the slider says otherwise

function getLayout(width: number, wideRatio: number) {
  const compact = width < COMPACT_BELOW
  const ratio = compact ? 1 : wideRatio // circles on narrow screens
  const font = compact ? 12 : 14
  const lineHeight = Math.round(font * 1.3)
  const arrowRoom = (compact ? ARROW_RUN_COMPACT : ARROW_RUN) + ARROW_INSET // the arrow runs on past the largest ellipse
  const x0 = 1 // the shared starting point, half a stroke in
  const unit = (width - x0 - arrowRoom) / 8 // largest ellipse's width is 8 units
  const pad = 2
  // Room the labels need either side of the arrow (two name lines, in case they wrap).
  const labelsAbove = STROKE / 2 + LABEL_GAP + CAP_HEIGHT * font + lineHeight
  const labelsBelow = STROKE / 2 + LABEL_GAP + (CAP_HEIGHT + DESCENT) * font
  const ringHalf = 4 * unit * ratio
  const axisY = pad + Math.max(ringHalf, labelsAbove)
  const height = axisY + Math.max(ringHalf, labelsBelow) + pad
  return { compact, ratio, font, lineHeight, x0, unit, axisY, height, arrow: compact ? 5 : 7 }
}

// Dash pattern that splits the perimeter (Ramanujan's approximation) into an even
// number of equal periods.
function ringDash(rx: number, ry: number) {
  const h = ((rx - ry) / (rx + ry)) ** 2
  const perimeter = Math.PI * (rx + ry) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)))
  const periods = Math.max(2, 2 * Math.round(perimeter / DASH_PERIOD / 2))
  const half = perimeter / periods / 2
  return `${half} ${half}`
}

// The ring as a path that starts at its left end (the shared starting point) and
// runs clockwise on screen: up over the top, then back under the bottom.
function ringPath(x0: number, cy: number, rx: number, ry: number) {
  return `M ${x0} ${cy} A ${rx} ${ry} 0 1 1 ${x0 + 2 * rx} ${cy} A ${rx} ${ry} 0 1 1 ${x0} ${cy}`
}

function perimeterOf(rx: number, ry: number) {
  const h = ((rx - ry) / (rx + ry)) ** 2
  return Math.PI * (rx + ry) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)))
}

const BEAM_KEYFRAMES = `
@media (prefers-reduced-motion: reduce) {
  .tl-beam { display: none; }
}
`

export function EngagementLoopsAnimatedA3({ className }: { className?: string }) {
  const [ref, bounds] = useMeasure()
  const idPrefix = useId()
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
      <svg
        role="img"
        aria-label="Tipple's four engagement loops as nested ellipses that all start at the same moment on a time arrow: Daily Check-in, instant; Intention, 24 hours; Weekly Settlement, 7 days; 6-Week Plan, 42 days."
        width="100%"
        height={L.height}
        viewBox={`0 0 ${width} ${L.height}`}
        style={{ display: "block" }}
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

        {/* The time arrow. */}
        <g fill="none" stroke={AXIS} strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round">
          <line x1={L.x0} x2={arrowEnd} y1={L.axisY} y2={L.axisY} />
          <path
            d={`M ${arrowEnd - L.arrow} ${L.axisY - L.arrow} L ${arrowEnd} ${L.axisY} L ${arrowEnd - L.arrow} ${L.axisY + L.arrow}`}
          />
        </g>

        {/* The loops: dashed ellipses 1–4 units across, all touching at the start.
            Rotated half a turn so each ring's dashes start at the shared point. */}
        <g fill="none" stroke={RING} strokeWidth={STROKE}>
          {LOOPS.map((loop, i) => {
            const rx = (i + 1) * L.unit
            const ry = rx * L.ratio
            const cx = L.x0 + rx
            return (
              <ellipse
                key={loop.id}
                cx={cx}
                cy={L.axisY}
                rx={rx}
                ry={ry}
                strokeDasharray={ringDash(rx, ry)}
                transform={`rotate(180 ${cx} ${L.axisY})`}
              />
            )
          })}
        </g>

        {/* The beams: one per ring, looping clockwise from the shared start. */}
        <style>{BEAM_KEYFRAMES}</style>
        <g className="tl-beam">
          {LOOPS.map((loop, i) => {
            const rx = (i + 1) * L.unit
            const ry = rx * L.ratio
            const ringId = `${idPrefix}-beam-${loop.id}`
            const lap = `${BEAM_LAP * LAPS[i]}s`
            // Lengths in the ring's own units, where once round is 100. The motion
            // point (the arrowhead's tip) is at distance 0 when the dash offset is
            // `tail`, and the dash spans from `tail` behind it to the head's base.
            const toUnits = 100 / perimeterOf(rx, ry)
            const tail = BEAM_LENGTH * toUnits
            const dash = (BEAM_LENGTH - HEAD_LENGTH + HEAD_OVERLAP) * toUnits
            return (
              <g key={loop.id}>
                <path
                  id={ringId}
                  d={ringPath(L.x0, L.axisY, rx, ry)}
                  pathLength={100}
                  fill="none"
                  stroke={AXIS}
                  strokeWidth={BEAM_STROKE}
                  strokeDasharray={`${dash} ${100 - dash}`}
                  strokeDashoffset={tail}
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from={tail}
                    to={tail - 100}
                    dur={lap}
                    repeatCount="indefinite"
                    calcMode="linear"
                  />
                </path>
                {/* The arrowhead, tip at its origin, pointing along +x. */}
                <path
                  d={`M 0 0 L ${-HEAD_LENGTH} ${-HEAD_HALF_WIDTH} L ${-HEAD_LENGTH} ${HEAD_HALF_WIDTH} Z`}
                  fill={AXIS}
                >
                  <animateMotion dur={lap} repeatCount="indefinite" rotate="auto" calcMode="linear">
                    <mpath href={`#${ringId}`} />
                  </animateMotion>
                </path>
              </g>
            )
          })}
        </g>

        {/* A tick mark at the centre of each loop's band, under its name. */}
        <g stroke={AXIS} strokeWidth={STROKE} strokeLinecap="round">
          {LOOPS.map((loop, i) => {
            const x = L.x0 + (2 * i + 1) * L.unit
            return <line key={loop.id} x1={x} x2={x} y1={L.axisY - TICK} y2={L.axisY + TICK} />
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
