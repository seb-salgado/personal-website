"use client"

import useMeasure from "react-use-measure"

// v40 — v39 with the four highlighted marks kept apart so none runs into
// another, stepping left to right by length: the day-4 check-in (week 1), an
// intention in the middle of week 2, the week-3 settlement, then the plan over
// everything. Daily Check-in's L-shaped leader, whose corner read like a loop's
// turn, becomes a short straight pin with the name centred beneath it.

const SITE_FONT = "var(--font-geist), system-ui, sans-serif"

const LAST_DAY = 41
const SETTLEMENT_DAYS = [6, 13, 20, 27, 34, 41]
const DAY_LABELS = [0, ...SETTLEMENT_DAYS]
// Every week edge, including the first day and the last.
const WEEK_BOUNDARIES = [0, ...SETTLEMENT_DAYS]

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
    labelOn: 9, // day 10 → 11, the middle of week 2, clear of every other highlight
    halfWidth: 30,
  },
  {
    id: "settlement",
    name: "Weekly Settlement",
    segments: SETTLEMENT_DAYS.map((end, i) => [i === 0 ? 0 : SETTLEMENT_DAYS[i - 1], end] as [number, number]),
    labelOn: 2, // week 3, so its legs don't meet the highlighted intention's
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

// One opaque grey for every line and dot, light then dark.
const STROKE_CLASS = [
  "[--tl-stroke:#8B8C8E] dark:[--tl-stroke:#8A8D93]",
  "[--tl-name:#18191C] dark:[--tl-name:#F7F7F7]",
  "[--tl-day:#18191C] dark:[--tl-day:#F7F7F7]",
].join(" ")
const MONO = "var(--tl-stroke-override, var(--tl-stroke))"
const MONO_SOFT = MONO
// The names' colour: each name's own mark is drawn in it.
const HIGHLIGHT = "var(--tl-name-override, var(--tl-name))"

const STROKE = 1.25
const DOTTED = "0 3.5" // zero-length dashes with round caps draw as dots
const LABEL_SIZE = 14
const LABEL_SIZE_COMPACT = 12
const DAY_SIZE = 12
const LABEL_LIFT = 13 // from an arc's top to the centre of its name
const LEG = 10 // straight rise from the dot before every arc turns (desktop)
const LEG_COMPACT = 6
const KNOCKOUT = 6 // background halo behind names, hiding lines that pass behind
const CHECK_IN_NAME = "Daily Check-in"
// The check-in the name points at: day 4, which has no day number under it.
const CHECK_IN_DAY = 3
const CHECK_IN_NAME_WIDTH = 100 // about its rendered width at 14px
const CHECK_IN_NAME_WIDTH_COMPACT = 86 // at 12px
const VARIANT = "a" as const
const FALLBACK_WIDTH = 840
const COMPACT_BELOW = 600

function getLayout(width: number, variant: Variant) {
  const compact = width < COMPACT_BELOW
  // Room on the left for the centred "1" under day 1.
  const x0 = 6
  const x1 = width - 10
  const step = (x1 - x0) / LAST_DAY
  const x = (day: number) => Math.round(x0 + day * step) + 0.5
  const dotR = compact ? 2.5 : 3
  const arrow = compact ? 2 : 4

  // The plan is a half ellipse. It clears every week's semicircle (including near
  // their shared feet on days 1 and 42) when ry ≥ √(rx × week radius); 12% extra.
  const planRx = (x(LAST_DAY) - x(0)) / 2
  const planRy = Math.round(1.12 * Math.sqrt(planRx * 3.5 * step))

  const padTop = 22
  const leg = compact ? LEG_COMPACT : LEG
  const axisY = Math.round(padTop + LABEL_LIFT + planRy + leg + dotR) + 0.5
  const dayRowY = axisY + 20
  const checkInRowY = dayRowY + 22
  const below = checkInRowY + 12
  const height = Math.max(below, variant === "b" ? axisY + dotR + planRy + 6 : 0)

  // Height of the plan's arc above the dot tops at a given day.
  const planHeightAt = (day: number) => {
    const u = (x(day) - (x(0) + planRx)) / planRx
    return planRy * Math.sqrt(Math.max(0, 1 - u * u))
  }

  return { compact, x, step, dotR, arrow, planRy, axisY, dayRowY, checkInRowY, height, planHeightAt }
}

function EngagementLoopsV40Base({ className, variant }: { className?: string; variant: Variant }) {
  const [ref, bounds] = useMeasure()
  const width = bounds.width || FALLBACK_WIDTH
  const L = getLayout(width, variant)

  const top = L.axisY - L.dotR // arcs open and close on the top of the check-in dots
  const bottom = L.axisY + L.dotR

  const colorOf = (id: LoopId | "check-in") => (variant === "c" ? `var(--tl-${id})` : MONO)
  const radiusOf = (loop: Loop, a: number, b: number) =>
    loop.id === "plan" ? L.planRy : (L.x(b) - L.x(a)) / 2

  const legOf = (_loop: Loop) => (L.compact ? LEG_COMPACT : LEG)
  // Total height of a loop's arc above the dot tops: its leg plus its radius.
  const heightOf = (loop: Loop, a: number, b: number) => legOf(loop) + radiusOf(loop, a, b)
  const upper = (xs: number, xe: number, rx: number, ry: number, leg = 0) =>
    leg > 0
      ? `M ${xs} ${top} V ${top - leg} A ${rx} ${ry} 0 0 1 ${xe} ${top - leg} V ${top}`
      : `M ${xs} ${top} A ${rx} ${ry} 0 0 1 ${xe} ${top}`
  const lower = (xs: number, xe: number, rx: number, ry: number) =>
    `M ${xs} ${bottom} A ${rx} ${ry} 0 0 0 ${xe} ${bottom}`
  const chevron = (xe: number) =>
    `M ${xe - L.arrow} ${top - L.arrow} L ${xe} ${top} L ${xe + L.arrow} ${top - L.arrow}`

  // Which occurrence of a loop its name sits over, and so which one is highlighted.
  const labelledIndex = (loop: Loop) => (variant === "c" ? 0 : loop.labelOn)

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
      className={`w-full max-sm:-mx-2 max-sm:w-[calc(100%+16px)] ${PALETTE_CLASSES} ${STROKE_CLASS} ${className ?? ""}`}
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
        {/* Week boundaries, all rising to the top of the "6-Week Plan" name. */}
        {variant !== "b" &&
          WEEK_BOUNDARIES.map((d) => (
            <line
              key={d}
              x1={L.x(d)}
              x2={L.x(d)}
              y1={
                // The plan's name is centred LABEL_LIFT above its arc; its capitals
                // reach about 0.35em above that centre.
                top -
                (L.compact ? LEG_COMPACT : LEG) -
                L.planRy -
                LABEL_LIFT -
                0.35 * (L.compact ? LABEL_SIZE_COMPACT : LABEL_SIZE)
              }
              y2={L.axisY}
              stroke={MONO}
              strokeDasharray="2 3"
            />
          ))}

        {/* The axis: its own colour if one is picked, else the shared line grey. */}
        <line
          x1={L.x(0)}
          x2={L.x(LAST_DAY)}
          y1={L.axisY}
          y2={L.axisY}
          stroke={`var(--tl-axis-override, ${MONO})`}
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
            {loop.segments.map(([a, b], i) =>
              i === labelledIndex(loop) ? null : (
                <path
                  key={a}
                  d={upper(L.x(a), L.x(b), (L.x(b) - L.x(a)) / 2, radiusOf(loop, a, b), legOf(loop))}
                  strokeDasharray={variant === "c" && i > 0 ? DOTTED : undefined}
                />
              ),
            )}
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
                .filter((_, i) => (variant === "a" || i === 0) && i !== labelledIndex(loop))
                .map(([, b]) => (
                  <path key={b} d={chevron(L.x(b))} />
                ))}
            </g>
          ))}

        {/* The named occurrence of each loop, in the names' colour, drawn over the grey. */}
        <g fill="none" stroke={HIGHLIGHT} strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round">
          {longestFirst.map((loop) => {
            const [a, b] = loop.segments[labelledIndex(loop)]
            return (
              <g key={loop.id}>
                <path d={upper(L.x(a), L.x(b), (L.x(b) - L.x(a)) / 2, radiusOf(loop, a, b), legOf(loop))} />
                <path d={chevron(L.x(b))} />
              </g>
            )
          })}
        </g>

        {/* Check-ins on every day; the first, which Daily Check-in names, in the names' colour. */}
        <g fill={colorOf("check-in")}>
          {Array.from({ length: LAST_DAY + 1 }, (_, d) => (
            <circle key={d} cx={L.x(d)} cy={L.axisY} r={L.dotR} fill={d === CHECK_IN_DAY ? HIGHLIGHT : undefined} />
          ))}
        </g>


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
            fill="var(--tl-day-override, var(--tl-day))"
            style={{ fontVariantNumeric: "tabular-nums" }}
            {...(variant === "b" ? halo : {})}
          >
            {d + 1}
          </text>
        ))}

        {/* Loop names, just above one of each loop's arcs. 22c names the solid first
            occurrence, nudged right if the name would run off the left edge. */}
        {LOOPS.map((loop) => {
          const [a, b] = loop.segments[labelledIndex(loop)]
          return (
            <text
              key={loop.id}
              x={Math.max((L.x(a) + L.x(b)) / 2, loop.halfWidth + 2)}
              y={top - heightOf(loop, a, b) - LABEL_LIFT}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={SITE_FONT}
              fontSize={L.compact ? LABEL_SIZE_COMPACT : LABEL_SIZE}
              fill="var(--tl-name-override, var(--tl-name))"
              {...halo}
            >
              {loop.name}
            </text>
          )
        })}

        {/* Daily Check-in: a straight pin from its dot down past the day numbers,
            with the name centred under it (nudged right if it would run off the left). */}
        <line
          x1={L.x(CHECK_IN_DAY)}
          x2={L.x(CHECK_IN_DAY)}
          y1={L.axisY + L.dotR + 3}
          y2={L.checkInRowY - 9}
          stroke={HIGHLIGHT}
          strokeWidth={STROKE}
        />
        <text
          x={Math.max(L.x(CHECK_IN_DAY), (L.compact ? CHECK_IN_NAME_WIDTH_COMPACT : CHECK_IN_NAME_WIDTH) / 2 + 2)}
          y={L.checkInRowY}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={SITE_FONT}
          fontSize={L.compact ? LABEL_SIZE_COMPACT : LABEL_SIZE}
          fill="var(--tl-name-override, var(--tl-name))"
        >
          {CHECK_IN_NAME}
        </text>
      </svg>
    </figure>
  )
}

export const EngagementLoopsV40 = ({ className }: { className?: string }) => (
  <EngagementLoopsV40Base className={className} variant={VARIANT} />
)
