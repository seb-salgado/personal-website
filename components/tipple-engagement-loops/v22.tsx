"use client"

import useMeasure from "react-use-measure"

// v22 — three directions inspired by a labelled arc diagram (semicircles on a
// baseline, names sitting just above each arc, dotted secondary lines, a single
// accent dot, no legend):
//   22a  Semicircles: every loop is a half circle (the plan a wide half ellipse that
//        encloses the rest), one neutral line colour, and one accent dot on day 1,
//        where all four loops begin.
//   22b  Full circles: each loop is drawn as a whole loop, solid above the axis and
//        dotted below it, closest to the reference. No arrowheads; the circle is
//        the loop. Same accent dot.
//   22c  Solid then dotted: v17a's colours; the first occurrence of each loop is
//        solid with its arrowhead, and the repeats after it are dotted.
// All three keep days 1–42 as points on the axis (indexed 0–41), check-ins as dots
// on every day, and each loop's name over one of its arcs. "Daily Check-in" names
// the axis itself: at its right end on wide screens, under it on narrow ones.

const SITE_FONT = "var(--font-geist), system-ui, sans-serif"

const LAST_DAY = 41
const SETTLEMENT_DAYS = [6, 13, 20, 27, 34, 41]
const DAY_LABELS = [0, ...SETTLEMENT_DAYS]
const WEEK_BOUNDARIES = SETTLEMENT_DAYS.slice(0, -1)

type LoopId = "intention" | "settlement" | "plan"

type Loop = {
  id: LoopId
  name: string
  segments: Array<[number, number]> // [opens on day, closes on day]
  labelOn: number // which segment the name sits over (22a, 22b; 22c always uses the first)
  halfWidth: number // about half the name's width at 14px, to keep it inside the chart
}

const LOOPS: Loop[] = [
  {
    id: "intention",
    name: "Intention",
    segments: Array.from({ length: LAST_DAY }, (_, d) => [d, d + 1] as [number, number]),
    labelOn: 3, // day 4 → 5, mid week 1
    halfWidth: 30,
  },
  {
    id: "settlement",
    name: "Weekly Settlement",
    segments: SETTLEMENT_DAYS.map((end, i) => [i === 0 ? 0 : SETTLEMENT_DAYS[i - 1], end] as [number, number]),
    labelOn: 1, // week 2, wider than week 1
    halfWidth: 60,
  },
  { id: "plan", name: "6-Week Plan", segments: [[0, LAST_DAY]], labelOn: 0, halfWidth: 42 },
]

type Variant = "a" | "b" | "c"

// v18's palette, used by 22c; 22a and 22b borrow only its indigo for the accent.
const PALETTE_CLASSES = [
  "[--tl-check-in:#F0BF00] dark:[--tl-check-in:#F2C94C]",
  "[--tl-intention:#4CB782] dark:[--tl-intention:#5CC490]",
  "[--tl-settlement:#4EA7FC] dark:[--tl-settlement:#5EB2FF]",
  "[--tl-plan:#5E6AD2] dark:[--tl-plan:#8890F2]",
].join(" ")

const MONO = "color-mix(in oklab, var(--color-fg) 55%, transparent)"
const MONO_SOFT = "color-mix(in oklab, var(--color-fg) 35%, transparent)"

const STROKE = 1.25
const DOTTED = "0 3.5" // zero-length dashes with round caps draw as dots
const LABEL_SIZE = 14
const DAY_SIZE = 12
const LABEL_LIFT = 13 // from an arc's top to the centre of its name
const KNOCKOUT = 6 // background halo behind names, hiding lines that pass behind
const CHECK_IN_NAME = "Daily Check-in"
const CHECK_IN_NAME_WIDTH = 100 // about its rendered width at 14px
const FALLBACK_WIDTH = 840
const COMPACT_BELOW = 600

function getLayout(width: number, variant: Variant) {
  const compact = width < COMPACT_BELOW
  const x0 = 6
  // Wide screens name the axis at its right end, so the track stops short of it.
  const x1 = compact ? width - 10 : width - 10 - 14 - CHECK_IN_NAME_WIDTH
  const step = (x1 - x0) / LAST_DAY
  const x = (day: number) => Math.round(x0 + day * step) + 0.5
  const dotR = compact ? 2.5 : 3
  const arrow = compact ? 2 : 4

  // The plan is a half ellipse. It clears every week's semicircle (including near
  // their shared feet on days 1 and 42) when ry ≥ √(rx × week radius); 12% extra.
  const planRx = (x(LAST_DAY) - x(0)) / 2
  const planRy = Math.round(1.12 * Math.sqrt(planRx * 3.5 * step))

  const padTop = 22
  const axisY = Math.round(padTop + LABEL_LIFT + planRy + dotR) + 0.5
  const dayRowY = axisY + 20
  const checkInRowY = dayRowY + 24
  const below = compact ? checkInRowY + 12 : dayRowY + 12
  const height = Math.max(below, variant === "b" ? axisY + dotR + planRy + 6 : 0)

  // Height of the plan's arc above the dot tops at a given day.
  const planHeightAt = (day: number) => {
    const u = (x(day) - (x(0) + planRx)) / planRx
    return planRy * Math.sqrt(Math.max(0, 1 - u * u))
  }

  return { compact, x, step, dotR, arrow, planRy, axisY, dayRowY, checkInRowY, height, planHeightAt }
}

function EngagementLoopsV22({ className, variant }: { className?: string; variant: Variant }) {
  const [ref, bounds] = useMeasure()
  const width = bounds.width || FALLBACK_WIDTH
  const L = getLayout(width, variant)

  const top = L.axisY - L.dotR // arcs open and close on the top of the check-in dots
  const bottom = L.axisY + L.dotR

  const colorOf = (id: LoopId | "check-in") => (variant === "c" ? `var(--tl-${id})` : MONO)
  const radiusOf = (loop: Loop, a: number, b: number) =>
    loop.id === "plan" ? L.planRy : (L.x(b) - L.x(a)) / 2

  const upper = (xs: number, xe: number, rx: number, ry: number) => `M ${xs} ${top} A ${rx} ${ry} 0 0 1 ${xe} ${top}`
  const lower = (xs: number, xe: number, rx: number, ry: number) =>
    `M ${xs} ${bottom} A ${rx} ${ry} 0 0 0 ${xe} ${bottom}`
  const chevron = (xe: number) =>
    `M ${xe - L.arrow} ${top - L.arrow} L ${xe} ${top} L ${xe + L.arrow} ${top - L.arrow}`

  const halo = {
    stroke: "var(--color-bg)",
    strokeWidth: KNOCKOUT,
    strokeLinejoin: "round" as const,
    paintOrder: "stroke" as const,
  }

  const longestFirst = [...LOOPS].reverse()

  return (
    <figure
      ref={ref}
      className={`w-full max-sm:-mx-2 max-sm:w-[calc(100%+16px)] ${PALETTE_CLASSES} ${className ?? ""}`}
      style={{ fontFamily: SITE_FONT }}
    >
      <svg
        role="img"
        aria-label="Tipple's four engagement loops running at the same time on one timeline, day 1 to day 42: a check-in every day; an intention running from each day to the next; a weekly settlement on days 7, 14, 21, 28, 35 and 42, with the next week opening the same day; and the 6-week plan spanning day 1 to day 42. All four open on day 1."
        width="100%"
        height={L.height}
        viewBox={`0 0 ${width} ${L.height}`}
        style={{ display: "block" }}
      >
        {/* Week boundaries, rising from the axis to meet the plan's arc (22a, 22c). */}
        {variant !== "b" &&
          WEEK_BOUNDARIES.map((d) => (
            <line
              key={d}
              x1={L.x(d)}
              x2={L.x(d)}
              y1={top - L.planHeightAt(d)}
              y2={L.axisY}
              stroke="color-mix(in oklab, var(--color-fg) 12%, transparent)"
              strokeDasharray="2 3"
            />
          ))}

        {/* The axis. */}
        <line
          x1={L.x(0)}
          x2={L.x(LAST_DAY)}
          y1={L.axisY}
          y2={L.axisY}
          stroke="color-mix(in oklab, var(--color-fg) 30%, transparent)"
        />

        {/* 22b: the lower, dotted half of every loop. */}
        {variant === "b" &&
          longestFirst.map((loop) => (
            <g key={loop.id} fill="none" stroke={MONO_SOFT} strokeWidth={STROKE} strokeLinecap="round" strokeDasharray={DOTTED}>
              {loop.segments.map(([a, b]) => (
                <path key={a} d={lower(L.x(a), L.x(b), (L.x(b) - L.x(a)) / 2, radiusOf(loop, a, b))} />
              ))}
            </g>
          ))}

        {/* Upper arcs, longest first so shorter loops sit on top. */}
        {longestFirst.map((loop) => (
          <g key={loop.id} fill="none" stroke={colorOf(loop.id)} strokeWidth={STROKE} strokeLinecap="round">
            {loop.segments.map(([a, b], i) => (
              <path
                key={a}
                d={upper(L.x(a), L.x(b), (L.x(b) - L.x(a)) / 2, radiusOf(loop, a, b))}
                strokeDasharray={variant === "c" && i > 0 ? DOTTED : undefined}
              />
            ))}
          </g>
        ))}

        {/* Arrowheads: on every arc in 22a, only on the solid first occurrence in 22c,
            none in 22b (a full circle already reads as a loop). */}
        {variant !== "b" &&
          LOOPS.map((loop) => (
            <g
              key={loop.id}
              fill="none"
              stroke={colorOf(loop.id)}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {loop.segments
                .filter((_, i) => variant === "a" || i === 0)
                .map(([, b]) => (
                  <path key={b} d={chevron(L.x(b))} />
                ))}
            </g>
          ))}

        {/* Check-ins on every day. */}
        <g fill={colorOf("check-in")}>
          {Array.from({ length: LAST_DAY + 1 }, (_, d) => (
            <circle key={d} cx={L.x(d)} cy={L.axisY} r={L.dotR} />
          ))}
        </g>

        {/* 22a, 22b: the one accent — day 1, where every loop begins. */}
        {variant !== "c" && <circle cx={L.x(0)} cy={L.axisY} r={L.dotR + 2.5} fill="var(--tl-plan)" />}

        {/* Day numbers. */}
        {DAY_LABELS.map((d) => (
          <text
            key={d}
            x={L.x(d)}
            y={L.dayRowY}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={SITE_FONT}
            fontSize={DAY_SIZE}
            fill="var(--color-fg-tertiary)"
            style={{ fontVariantNumeric: "tabular-nums" }}
            {...(variant === "b" ? halo : {})}
          >
            {d + 1}
          </text>
        ))}

        {/* Loop names, just above one of each loop's arcs. 22c names the solid first
            occurrence, nudged right if the name would run off the left edge. */}
        {LOOPS.map((loop) => {
          const [a, b] = loop.segments[variant === "c" ? 0 : loop.labelOn]
          return (
            <text
              key={loop.id}
              x={Math.max((L.x(a) + L.x(b)) / 2, loop.halfWidth + 2)}
              y={top - radiusOf(loop, a, b) - LABEL_LIFT}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={SITE_FONT}
              fontSize={LABEL_SIZE}
              fill="var(--color-fg)"
              {...halo}
            >
              {loop.name}
            </text>
          )
        })}

        {/* The axis is the check-in line: named at its end, or under it when narrow. */}
        <text
          x={L.compact ? L.x(LAST_DAY) : L.x(LAST_DAY) + 14}
          y={L.compact ? L.checkInRowY : L.axisY}
          textAnchor={L.compact ? "end" : "start"}
          dominantBaseline="central"
          fontFamily={SITE_FONT}
          fontSize={LABEL_SIZE}
          fill="var(--color-fg)"
          {...halo}
        >
          {CHECK_IN_NAME}
        </text>
      </svg>
    </figure>
  )
}

export const EngagementLoopsV22a = ({ className }: { className?: string }) => (
  <EngagementLoopsV22 className={className} variant="a" />
)
export const EngagementLoopsV22b = ({ className }: { className?: string }) => (
  <EngagementLoopsV22 className={className} variant="b" />
)
export const EngagementLoopsV22c = ({ className }: { className?: string }) => (
  <EngagementLoopsV22 className={className} variant="c" />
)
