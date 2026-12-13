"use client"

import { useLayoutEffect, useRef, useState } from "react"
import useMeasure from "react-use-measure"

// v46 — v45 with every name on one shared baseline (v45 always fell into its
// compact layout at 560px and staggered the names over two rows) and the rings
// dashed. When the widest name no longer fits its band, every name breaks onto two
// lines together, so the rows still line up; single-word names sit on the lower one.
// Each ring's dashes divide its circumference evenly, so there's no seam, and an
// even count puts a dash on the shared starting point of every ring.

const SITE_FONT = "var(--font-geist), system-ui, sans-serif"

const LOOPS: Array<{ id: string; name: [string, string?]; length: string }> = [
  { id: "check-in", name: ["Daily", "Check-in"], length: "Instant" },
  { id: "intention", name: ["Intention"], length: "24 hours" },
  { id: "settlement", name: ["Weekly", "Settlement"], length: "7 days" },
  { id: "plan", name: ["6-Week", "Plan"], length: "42 days" },
]

// Default colours, light then dark: orange rings, grey arrow and lengths, names in
// the main text colour.
const COLOR_CLASSES = [
  "[--tl-stroke:#D9692B] dark:[--tl-stroke:#E07B39]",
  "[--tl-axis:#8B8C8E] dark:[--tl-axis:#8A8D93]",
  "[--tl-name:#18191C] dark:[--tl-name:#F7F7F7]",
  "[--tl-day:#8B8C8E] dark:[--tl-day:#8A8D93]",
].join(" ")

const RING = "var(--tl-stroke-override, var(--tl-stroke))"
const AXIS = "var(--tl-axis-override, var(--tl-axis))"
const NAME = "var(--tl-name-override, var(--tl-name))"
const LENGTH = "var(--tl-day-override, var(--tl-day))"

const STROKE = 1.25
const KNOCKOUT = 6
const MAX_WIDTH = 560
const FALLBACK_WIDTH = MAX_WIDTH
const COMPACT_BELOW = 480
const DASH_PERIOD = 8 // dash + gap, before evening out per ring
const NAME_GAP = 12 // minimum room between neighbouring names on one line

function getLayout(width: number) {
  const compact = width < COMPACT_BELOW
  const font = compact ? 12 : 14
  const lineHeight = Math.round(font * 1.3)
  const arrowRoom = compact ? 28 : 48 // the arrow runs on past the largest circle
  const x0 = 1 // the shared starting point, half a stroke in
  const unit = (width - x0 - arrowRoom) / 8 // largest circle's diameter is 8 units
  const pad = 2
  const axisY = pad + 4 * unit
  const height = axisY + 4 * unit + pad
  return { compact, font, lineHeight, x0, unit, axisY, height, arrow: compact ? 5 : 7 }
}

// Dash pattern that splits the circumference into an even number of equal periods.
function ringDash(r: number) {
  const circumference = 2 * Math.PI * r
  const periods = Math.max(2, 2 * Math.round(circumference / DASH_PERIOD / 2))
  const half = circumference / periods / 2
  return `${half} ${half}`
}

export function EngagementLoopsV46({ className }: { className?: string }) {
  const [ref, bounds] = useMeasure()
  const width = bounds.width || FALLBACK_WIDTH
  const L = getLayout(width)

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

  // Names share a baseline just above the arrow (the lower line, when wrapped);
  // lengths share one just below it.
  const nameBaseline = L.axisY - (L.compact ? 10 : 14)
  const lengthY = L.axisY + (L.compact ? 18 : 24)
  const arrowEnd = width - 2

  const textProps = {
    textAnchor: "middle" as const,
    fontFamily: SITE_FONT,
    fontSize: L.font,
  }

  return (
    <figure
      ref={ref}
      className={`mx-auto w-full max-w-[560px] max-sm:-mx-2 max-sm:w-[calc(100%+16px)] ${COLOR_CLASSES} ${className ?? ""}`}
      style={{ fontFamily: SITE_FONT }}
    >
      <svg
        role="img"
        aria-label="Tipple's four engagement loops as nested circles that all start at the same moment on a time arrow: Daily Check-in, instant; Intention, 24 hours; Weekly Settlement, 7 days; 6-Week Plan, 42 days."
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

        {/* The loops: dashed circles of radius 1–4 units, all touching at the start.
            Rotated half a turn so each ring's dashes start at the shared point. */}
        <g fill="none" stroke={RING} strokeWidth={STROKE}>
          {LOOPS.map((loop, i) => {
            const r = (i + 1) * L.unit
            const cx = L.x0 + r
            return (
              <circle
                key={loop.id}
                cx={cx}
                cy={L.axisY}
                r={r}
                strokeDasharray={ringDash(r)}
                transform={`rotate(180 ${cx} ${L.axisY})`}
              />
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
              <text x={cx} y={nameBaseline} fill={NAME} style={{ whiteSpace: "pre" }} {...textProps} {...halo}>
                {lines.map((line, j) => (
                  <tspan key={j} x={cx} y={nameBaseline - (lines.length - 1 - j) * L.lineHeight}>
                    {line}
                  </tspan>
                ))}
              </text>
              <text x={cx} y={lengthY} dominantBaseline="central" fill={LENGTH} {...textProps} {...halo}>
                {loop.length}
              </text>
            </g>
          )
        })}
      </svg>
    </figure>
  )
}
