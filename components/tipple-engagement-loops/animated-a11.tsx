"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import useMeasure from "react-use-measure"
import { useLoopsTuning } from "./tuner-context"

// Animated A11 — A10 with three fixes:
// - The tick marks have square ends instead of round ones (same length).
// - The timeline is drawn over the dashed loops instead of under them.
// - Each loop's dashes are centred on the two points where it meets the timeline.
//   The loops and the timeline always shared one centre line, but a dash used to
//   start exactly at each crossing and run off to one side only, so the loop
//   seemed to cross a pixel or two above or below the line.
//
// Otherwise as A10: every arrow is the same filled triangle, and the timeline runs
// 16px past the largest ellipse. Each loop's arrowhead circles its ring clockwise
// from the shared starting point on the left, up over the top, at a constant
// speed, and may draw past the SVG's edges (overflow: visible) so it isn't
// clipped. Lap times follow each loop's length in check-ins: Check-in 1,
// Intention 2, Weekly Settlement 7, 6-Week Plan 42, times BEAM_LAP (4s): 4s, 8s,
// 28s and 168s, so every 168s all four are back at the start together. Each rides
// an invisible copy of its ring with <animateMotion rotate="auto">. They sit under
// the labels, so the labels' halo breaks them as it breaks the rings, and are
// hidden for people who prefer reduced motion.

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
const BEAM_LAP = 4 // seconds for one Check-in lap; the others are multiples
const LAPS = [1, 2, 7, 42] // each loop's lap time, in check-in laps
const HEAD_LENGTH = 8 // px, the arrowhead's base to its tip
const HEAD_HALF_WIDTH = 4.5 // px, half the arrowhead's base
const HEAD_OVERLAP = 0.5 // px the timeline runs under its arrowhead, so no seam shows
const KNOCKOUT = 6
const MAX_WIDTH = 792
const FALLBACK_WIDTH = MAX_WIDTH
const COMPACT_BELOW = 480
const DASH_PERIOD = 8 // dash + gap, before evening out per ring
const TICK = 4 // a tick reaches this far above and below the arrow
const NAME_WEIGHT = 600
const ARROW_RUN = 16 // from the largest ellipse's right end to the arrow's tip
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

const BEAM_KEYFRAMES = `
@media (prefers-reduced-motion: reduce) {
  .tl-beam { display: none; }
}
`

export function EngagementLoopsAnimatedA11({ className }: { className?: string }) {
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

        {/* The beams: one per ring, looping clockwise from the shared start. */}
        <style>{BEAM_KEYFRAMES}</style>
        <g className="tl-beam">
          {LOOPS.map((loop, i) => {
            const rx = (i + 1) * L.unit
            const ry = rx * L.ratio
            const ringId = `${idPrefix}-beam-${loop.id}`
            const lap = `${BEAM_LAP * LAPS[i]}s`
            return (
              <g key={loop.id}>
                {/* The ring's path for the arrowhead to follow; not drawn. */}
                <defs>
                  <path id={ringId} d={ringPath(L.x0, L.axisY, rx, ry)} />
                </defs>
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
        <g stroke={AXIS} strokeWidth={STROKE} strokeLinecap="square">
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
