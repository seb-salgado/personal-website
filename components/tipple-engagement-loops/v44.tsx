"use client"

import useMeasure from "react-use-measure"

// v44 — v43 with the circles flattened into ellipses half as tall as they are
// wide, which halves the diagram's height. All four share the same proportions and
// the same starting point, so they still nest without touching anywhere else.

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
const FLATTEN = 0.5 // each loop's height as a share of its width
// Narrow screens keep the loops a little taller so two-line names fit inside the
// smallest ones.
const FLATTEN_COMPACT = 0.8
const KNOCKOUT = 6
const FALLBACK_WIDTH = 840
const COMPACT_BELOW = 600

function getLayout(width: number) {
  const compact = width < COMPACT_BELOW
  const font = compact ? 11 : 14
  const lineHeight = Math.round(font * 1.3)
  const arrowRoom = compact ? 28 : 48 // the arrow runs on past the largest circle
  const x0 = 1 // the shared starting point, half a stroke in
  const unit = (width - x0 - arrowRoom) / 8 // largest circle's diameter is 8 units
  const pad = 2
  const flatten = compact ? FLATTEN_COMPACT : FLATTEN
  const axisY = pad + 4 * unit * flatten
  const height = axisY + 4 * unit * flatten + pad
  return { compact, font, lineHeight, x0, unit, flatten, axisY, height, arrow: compact ? 5 : 7 }
}

export function EngagementLoopsV44({ className }: { className?: string }) {
  const [ref, bounds] = useMeasure()
  const width = bounds.width || FALLBACK_WIDTH
  const L = getLayout(width)

  const halo = {
    stroke: "var(--color-bg)",
    strokeWidth: KNOCKOUT,
    strokeLinejoin: "round" as const,
    paintOrder: "stroke" as const,
  }

  // Names sit on a shared baseline just above the arrow (two-line names grow
  // upwards); lengths sit just below it.
  const nameBaseline = L.axisY - (L.compact ? 6 : 14)
  const lengthY = L.axisY + (L.compact ? 14 : 24)
  const arrowEnd = width - 2

  return (
    <figure
      ref={ref}
      className={`w-full max-sm:-mx-2 max-sm:w-[calc(100%+16px)] ${COLOR_CLASSES} ${className ?? ""}`}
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
        {/* The time arrow. */}
        <g fill="none" stroke={AXIS} strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round">
          <line x1={L.x0} x2={arrowEnd} y1={L.axisY} y2={L.axisY} />
          <path
            d={`M ${arrowEnd - L.arrow} ${L.axisY - L.arrow} L ${arrowEnd} ${L.axisY} L ${arrowEnd - L.arrow} ${L.axisY + L.arrow}`}
          />
        </g>

        {/* The loops: ellipses 1–4 units across (half as tall), all touching at the start. */}
        <g fill="none" stroke={RING} strokeWidth={STROKE}>
          {LOOPS.map((loop, i) => {
            const rx = (i + 1) * L.unit
            return <ellipse key={loop.id} cx={L.x0 + rx} cy={L.axisY} rx={rx} ry={rx * L.flatten} />
          })}
        </g>

        {/* Each loop's band along the arrow: name above, length below. */}
        {LOOPS.map((loop, i) => {
          const cx = L.x0 + (2 * i + 1) * L.unit
          const lines = loop.name.filter(Boolean) as string[]
          return (
            <g key={loop.id}>
              <text
                x={cx}
                y={nameBaseline - (lines.length - 1) * L.lineHeight}
                textAnchor="middle"
                fontFamily={SITE_FONT}
                fontSize={L.font}
                fill={NAME}
                {...halo}
              >
                {lines.map((line, k) => (
                  <tspan key={line} x={cx} dy={k === 0 ? 0 : L.lineHeight}>
                    {line}
                  </tspan>
                ))}
              </text>
              <text
                x={cx}
                y={lengthY}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily={SITE_FONT}
                fontSize={L.font}
                fill={LENGTH}
                {...halo}
              >
                {loop.length}
              </text>
            </g>
          )
        })}
      </svg>
    </figure>
  )
}
