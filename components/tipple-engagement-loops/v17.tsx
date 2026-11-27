"use client"

import useMeasure from "react-use-measure"

// The site's own typeface (loaded in app/layout.tsx), so the diagram sits in the
// case study without introducing a third font.
const SITE_FONT = "var(--font-geist), system-ui, sans-serif"

// v17 — v16 in three Linear-style palettes (17a, 17b, 17c). Everything except the
// loop colours is identical to v16.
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
}

const CHECK_IN = { id: "check-in", label: ["Daily", "Check-in"] as [string, string] }

const LOOPS: Loop[] = [
  {
    id: "intention",
    label: ["Intention"],
    segments: Array.from({ length: LAST_DAY }, (_, d) => [d, d + 1] as [number, number]),
    level: 1,
  },
  {
    id: "settlement",
    label: ["Weekly", "Settlement"],
    segments: SETTLEMENT_DAYS.map((end, i) => [i === 0 ? 0 : SETTLEMENT_DAYS[i - 1], end] as [number, number]),
    level: 2,
  },
  { id: "plan", label: ["6-Week", "Plan"], segments: [[0, LAST_DAY]], level: 3 },
]

// One rhythm unit: the vertical distance between the axis and the intention's top,
// and between each loop's top and the next one up.
const UNIT = 20

// Corner radius for every bracket, capped by half its width and by its height,
// so a one-day intention becomes a rounded hump.
const CORNER_RADIUS = 14

const LEGEND: Array<{ id: string; label: [string, string?] }> = [CHECK_IN, ...LOOPS]

type Palette = Record<"check-in" | "intention" | "settlement" | "plan", string>

const PALETTES: Record<"a" | "b" | "c", Palette> = {
  // Linear's issue-status colours: in-progress yellow, done green, blue, brand indigo.
  a: { "check-in": "#F0BF00", intention: "#4CB782", settlement: "#4EA7FC", plan: "#5E6AD2" },
  // One hue: Linear's brand indigo, lighter for the short loops, deeper for the long ones.
  b: { "check-in": "#9CA3EE", intention: "#7E86E2", settlement: "#5E6AD2", plan: "#3D45AA" },
  // Linear's label colours: orange, teal, indigo, violet.
  c: { "check-in": "#F2994A", intention: "#26B5CE", settlement: "#5E6AD2", plan: "#BB87FC" },
}

// Ticks start at the axis and run past the check-in dot, so every day's tick shows below it.
const TICK_MINOR = 7
const TICK_MAJOR = 10

const LOOP_STROKE = 1.25

const FALLBACK_WIDTH = 840
const COMPACT_BELOW = 600

function getLayout(width: number) {
  const compact = width < COMPACT_BELOW
  const padTop = 2 // half the stroke, so the plan's top isn't clipped
  const x0 = 4 // room for the first check-in dot and the centred "1"
  const x1 = width - 10 // room for the centred "42"
  const step = (x1 - x0) / LAST_DAY
  const base = padTop + 3 * UNIT
  const height = base + TICK_MAJOR + 22
  // Day → px, snapped so 1px verticals stay crisp. Ticks, dots, legs, arrow tips and
  // day numbers all use this one function, so they line up exactly.
  const x = (day: number) => Math.round(x0 + day * step) + 0.5
  const dotR = compact ? 2.5 : 3
  const arrow = compact ? 3 : 4 // one arrowhead size for every loop (arm length along x and y)
  return { compact, padTop, step, base, height, x, dotR, arrow }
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

function EngagementLoopsV17({ className, palette }: { className?: string; palette: Palette }) {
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
      className={`w-full ${className ?? ""}`}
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
          <line key={d} x1={L.x(d)} x2={L.x(d)} y1={0} y2={L.base} stroke="var(--tl-grid)" strokeDasharray="2 3" />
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
            y={L.base + TICK_MAJOR + 12}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={SITE_FONT}
            fontSize={daySize}
            fill="var(--color-fg)"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {d + 1}
          </text>
        ))}
      </svg>

      <figcaption
        className="flex flex-wrap gap-x-6 gap-y-2 pt-4 text-[var(--color-fg)]"
        style={{ fontSize: legendSize }}
      >
        {LEGEND.map((item) => (
          <span key={item.id} className="inline-flex items-center gap-2">
            <span className="size-[8px] rounded-full shrink-0" style={{ background: palette[item.id as keyof Palette] }} aria-hidden="true" />
            <span>
              {item.label[0]}
              {item.label[1] && ` ${item.label[1]}`}
            </span>
          </span>
        ))}
      </figcaption>
    </figure>
  )
}

export const EngagementLoopsV17a = ({ className }: { className?: string }) => (
  <EngagementLoopsV17 className={className} palette={PALETTES.a} />
)
export const EngagementLoopsV17b = ({ className }: { className?: string }) => (
  <EngagementLoopsV17 className={className} palette={PALETTES.b} />
)
export const EngagementLoopsV17c = ({ className }: { className?: string }) => (
  <EngagementLoopsV17 className={className} palette={PALETTES.c} />
)
