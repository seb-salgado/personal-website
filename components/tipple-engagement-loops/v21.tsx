"use client"

import useMeasure from "react-use-measure"

// The site's own typeface (loaded in app/layout.tsx), so the diagram sits in the
// case study without introducing a third font.
const SITE_FONT = "var(--font-geist), system-ui, sans-serif"

// v21 — v20 without the legend: each loop is named right next to its own stroke,
// like a labelled arc diagram. Each name sits in the gap just above its loop's top,
// on one instance of it (Intention on a hump in week 1, Weekly Settlement on week 2,
// 6-Week Plan centred on the plan), so the names step up diagonally from left to
// right. Check-ins have no stroke, so a short leader drops from one dot to a label
// under the day numbers. The rhythm unit grows from 20px to 32px to give each name
// a band to sit in, and names knock out any line that passes behind them.
// Days are numbered 1–42 on screen and indexed 0–41 internally.
//
// Every day 0–41 is a tick; check-ins sit on the tick, and every loop opens and
// closes on a tick. All loops open on day 0 (their first legs overlap there).
// Weekly settlements land on days 6, 13, 20, 27, 34 and 41, and the next week opens
// on the same day, so weeks chain without a gap. No fading, one arrowhead size.

const LAST_DAY = 41
const SETTLEMENT_DAYS = [6, 13, 20, 27, 34, 41]
const DAY_LABELS = [0, ...SETTLEMENT_DAYS]

type Loop = {
  id: string
  label: [string, string?]
  segments: Array<[number, number]> // [opens on day, closes on day]
  level: 1 | 2 | 3 // height in rhythm units above the axis
  labelAt: number // the day (centre of the name) the label is drawn over
}

const CHECK_IN = { id: "check-in", label: ["Daily", "Check-in"] as [string, string] }

const LOOPS: Loop[] = [
  {
    id: "intention",
    label: ["Intention"],
    segments: Array.from({ length: LAST_DAY }, (_, d) => [d, d + 1] as [number, number]),
    level: 1,
    labelAt: 3.5, // the apex of the hump from day 4 to day 5, mid week 1
  },
  {
    id: "settlement",
    label: ["Weekly", "Settlement"],
    segments: SETTLEMENT_DAYS.map((end, i) => [i === 0 ? 0 : SETTLEMENT_DAYS[i - 1], end] as [number, number]),
    level: 2,
    labelAt: 9.5, // the middle of week 2, which is wider than the name
  },
  { id: "plan", label: ["6-Week", "Plan"], segments: [[0, LAST_DAY]], level: 3, labelAt: LAST_DAY / 2 },
]

// One rhythm unit: the vertical distance between the axis and the intention's top,
// and between each loop's top and the next one up.
const UNIT = 32

// Corner radius for every bracket, capped by half its width and by its height,
// so a one-day intention becomes a rounded hump.
const CORNER_RADIUS = 14

// The check-in dot the leader drops from (index 3 = day 4, between the "1" and "7"
// day numbers, so the leader crosses no number).
const CHECK_IN_LABEL_DAY = 3

// Lines behind a name are hidden by a halo of page background this wide.
const KNOCKOUT = 6

// About half the rendered width of "Daily Check-in" at 14px, so its label never
// runs off the left edge on narrow screens.
const CHECK_IN_HALF_WIDTH = 50

type Palette = Record<"check-in" | "intention" | "settlement" | "plan", string>

// Light values are v17a's. Dark values keep each hue but lift it for a near-black
// background: the indigo in particular is too dark to read there as is.
const PALETTE_CLASSES = [
  "[--tl-check-in:#F0BF00] dark:[--tl-check-in:#F2C94C]",
  "[--tl-intention:#4CB782] dark:[--tl-intention:#5CC490]",
  "[--tl-settlement:#4EA7FC] dark:[--tl-settlement:#5EB2FF]",
  "[--tl-plan:#5E6AD2] dark:[--tl-plan:#8890F2]",
].join(" ")

const PALETTE: Palette = {
  "check-in": "var(--tl-check-in)",
  intention: "var(--tl-intention)",
  settlement: "var(--tl-settlement)",
  plan: "var(--tl-plan)",
}

// Ticks start at the axis and run past the check-in dot, so every day's tick shows below it.
const TICK_MINOR = 7
const TICK_MAJOR = 10

const LOOP_STROKE = 1.25

const FALLBACK_WIDTH = 840
const COMPACT_BELOW = 600

function getLayout(width: number) {
  const compact = width < COMPACT_BELOW
  const padTop = UNIT / 2 + 14 // room for the plan's name (and its halo) above its top
  const x0 = 4 // room for the first check-in dot and the centred "1"
  const x1 = width - 10 // room for the centred "42"
  const step = (x1 - x0) / LAST_DAY
  const base = padTop + 3 * UNIT
  const dayRowY = base + TICK_MAJOR + 12
  const checkInRowY = dayRowY + 26
  const height = checkInRowY + 12
  // Day → px, snapped so 1px verticals stay crisp. Ticks, dots, legs, arrow tips and
  // day numbers all use this one function, so they line up exactly.
  const x = (day: number) => Math.round(x0 + day * step) + 0.5
  const dotR = compact ? 2.5 : 3
  const arrow = compact ? 2 : 4 // one arrowhead size for every loop (arm length along x and y)
  return { compact, padTop, step, base, height, x, dotR, arrow, dayRowY, checkInRowY }
}

// A rounded bracket from one day to another, opening and closing on the top of the
// check-in dots. Both legs are vertical, so the arrow at the end points straight
// down onto the dot.
function bracketPath(xs: number, xe: number, y: number, rise: number) {
  const r = Math.min(CORNER_RADIUS, (xe - xs) / 2, rise)
  const top = y - rise
  return [
    `M ${xs} ${y}`,
    `V ${top + r}`,
    `A ${r} ${r} 0 0 1 ${xs + r} ${top}`,
    `H ${xe - r}`,
    `A ${r} ${r} 0 0 1 ${xe} ${top + r}`,
    `V ${y}`,
  ].join(" ")
}

function chevronPath(x: number, y: number, size: number) {
  return `M ${x - size} ${y - size} L ${x} ${y} L ${x + size} ${y - size}`
}

export function EngagementLoopsV21({ className }: { className?: string }) {
  const palette = PALETTE
  const [ref, bounds] = useMeasure()
  const width = bounds.width || FALLBACK_WIDTH
  const L = getLayout(width)
  const legendSize = 14
  const daySize = 12

  // Every loop opens and closes on a day, and every day has a check-in dot, so
  // strokes start and end on the top of that dot and the arrow tip touches it.
  const axisY = L.base + 0.5
  const dotTop = axisY - L.dotR
  // Strokes start on the dot, so a loop's rise from there is its rhythm height
  // (measured from the axis) less the dot's radius.
  const riseOf = (loop: Loop) => loop.level * UNIT - L.dotR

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
        style={
          {
            display: "block",
            "--tl-line": "color-mix(in oklab, var(--color-fg) 30%, transparent)",
            "--tl-line-strong": "color-mix(in oklab, var(--color-fg) 55%, transparent)",
            "--tl-grid": "color-mix(in oklab, var(--color-fg) 12%, transparent)",
          } as React.CSSProperties
        }
      >
        {SETTLEMENT_DAYS.slice(0, -1).map((d) => (
          <line key={d} x1={L.x(d)} x2={L.x(d)} y1={L.base + 0.5 - 3 * UNIT} y2={L.base} stroke="var(--tl-grid)" strokeDasharray="2 3" />
        ))}

        {/* The day axis every loop sits on. */}
        <line x1={L.x(0)} x2={L.x(LAST_DAY)} y1={L.base + 0.5} y2={L.base + 0.5} stroke="var(--tl-line)" />
        {Array.from({ length: LAST_DAY + 1 }, (_, d) => {
          const major = DAY_LABELS.includes(d)
          return (
            <line
              key={d}
              x1={L.x(d)}
              x2={L.x(d)}
              y1={L.base}
              y2={L.base + (major ? TICK_MAJOR : TICK_MINOR)}
              stroke="var(--tl-line)"
            />
          )
        })}

        {/* Brackets, longest first: where legs share a day, the shorter loop's leg
            stays visible at the bottom and each longer one shows above it. */}
        {longestFirst.map((loop) => (
          <g key={loop.id} fill="none" stroke={palette[loop.id as keyof Palette]} strokeWidth={LOOP_STROKE} strokeLinecap="round">
            {loop.segments.map(([a, b]) => (
              <path key={a} d={bracketPath(L.x(a), L.x(b), dotTop, riseOf(loop))} />
            ))}
          </g>
        ))}

        {/* Arrowheads, longest last: where loops close on the same day (a week and
            the intention, day 42 for all three), the longer loop's arrow shows. */}
        {LOOPS.map((loop) => (
          <g
            key={loop.id}
            fill="none"
            stroke={palette[loop.id as keyof Palette]}
            strokeWidth={LOOP_STROKE}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {loop.segments.map(([, b]) => (
              <path key={b} d={chevronPath(L.x(b), dotTop, L.arrow)} />
            ))}
          </g>
        ))}

        {/* Check-ins: on the axis, on every day. */}
        <g fill={palette["check-in"]}>
          {Array.from({ length: LAST_DAY + 1 }, (_, d) => (
            <circle key={d} cx={L.x(d)} cy={L.base + 0.5} r={L.dotR} />
          ))}
        </g>

        {DAY_LABELS.map((d) => (
          <text
            key={d}
            x={L.x(d)}
            y={L.dayRowY}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={SITE_FONT}
            fontSize={daySize}
            fill="var(--color-fg-tertiary)"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {d + 1}
          </text>
        ))}

        {/* Names, each in the band just above its own loop's top. */}
        {LOOPS.map((loop) => (
          <text
            key={loop.id}
            x={L.x(loop.labelAt)}
            y={L.base + 0.5 - (loop.level + 0.5) * UNIT}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={SITE_FONT}
            fontSize={legendSize}
            fill="var(--color-fg)"
            stroke="var(--color-bg)"
            strokeWidth={KNOCKOUT}
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {loop.label.filter(Boolean).join(" ")}
          </text>
        ))}

        {/* Check-ins have no stroke to sit on: a leader drops from one dot, past
            the day numbers, to the name. */}
        <line
          x1={L.x(CHECK_IN_LABEL_DAY)}
          x2={L.x(CHECK_IN_LABEL_DAY)}
          y1={L.base + 0.5 + L.dotR + 2}
          y2={L.checkInRowY - 10}
          stroke="var(--tl-line)"
        />
        <text
          x={Math.max(L.x(CHECK_IN_LABEL_DAY), CHECK_IN_HALF_WIDTH)}
          y={L.checkInRowY}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={SITE_FONT}
          fontSize={legendSize}
          fill="var(--color-fg)"
        >
          {CHECK_IN.label.join(" ")}
        </text>
      </svg>

    </figure>
  )
}

