"use client"

import useMeasure from "react-use-measure"

// v6 — v5 with half-ellipse loops instead of rounded brackets, line (chevron)
// arrowheads whose tip touches the check-in dot, and a visible tick under every day.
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
  color: string
  segments: Array<[number, number]> // [opens on day, closes on day]
  rise: number
}

const CHECK_IN = { id: "check-in", label: ["Daily", "check-in"] as [string, string], color: "#E5A019" }

const LOOPS: Loop[] = [
  {
    id: "intention",
    label: ["Intention"],
    color: "#3DAA6A",
    segments: Array.from({ length: LAST_DAY }, (_, d) => [d, d + 1] as [number, number]),
    rise: 16,
  },
  {
    id: "settlement",
    label: ["Weekly", "settlement"],
    color: "#3A8DEB",
    segments: SETTLEMENT_DAYS.map((end, i) => [i === 0 ? 0 : SETTLEMENT_DAYS[i - 1], end] as [number, number]),
    rise: 44,
  },
  { id: "plan", label: ["6-week", "plan"], color: "#C060D8", segments: [[0, LAST_DAY]], rise: 118 },
]

// Rises are set so the loops nest without crossing. Half-ellipses all leave the
// axis vertically, and near its ends an arc's height grows like rise / √(half-span),
// so an outer loop clears an inner one only if
//   outer.rise ≥ inner.rise × √(outer half-span / inner half-span).
// Intention (½ day) → week (3–3.5 days): 16 × √7 ≈ 42 → 44.
// Week 1 (3 days) → plan (20.5 days): 44 × √(20.5 / 3) ≈ 115 → 118.

const LEGEND: Array<{ id: string; label: [string, string?]; color: string }> = [CHECK_IN, ...LOOPS]

// Ticks start at the axis and run past the check-in dot, so every day's tick shows below it.
const TICK_MINOR = 7
const TICK_MAJOR = 10

const FALLBACK_WIDTH = 840
const COMPACT_BELOW = 600

function getLayout(width: number) {
  const compact = width < COMPACT_BELOW
  const padX = compact ? 20 : 32
  const padTop = compact ? 24 : 32
  const x0 = padX + 2
  const x1 = width - padX - 6 // room for the centred "41"
  const step = (x1 - x0) / LAST_DAY
  // Narrow screens scale every rise by the same factor, which keeps the nesting.
  const riseScale = compact ? 0.7 : 1
  const base = padTop + Math.max(...LOOPS.map((l) => l.rise)) * riseScale + 2
  const height = base + TICK_MAJOR + 24 + (compact ? 4 : 8)
  // Day → px, snapped so 1px verticals stay crisp. Ticks, dots, legs, arrow tips and
  // day numbers all use this one function, so they line up exactly.
  const x = (day: number) => Math.round(x0 + day * step) + 0.5
  const dotR = compact ? 2 : 2.5
  const arrow = compact ? 3 : 4 // one arrowhead size for every loop (arm length along x and y)
  return { compact, padX, padTop, step, base, height, x, dotR, arrow, riseScale }
}

// Half an ellipse from one day to another, opening and closing on the top of the
// check-in dots. Its tangent is vertical at both ends, so the arrow at the end
// points straight down onto the dot.
function arcPath(xs: number, xe: number, y: number, rise: number) {
  const rx = (xe - xs) / 2
  return `M ${xs} ${y} A ${rx} ${rise} 0 0 1 ${xe} ${y}`
}

function chevronPath(x: number, y: number, size: number) {
  return `M ${x - size} ${y - size} L ${x} ${y} L ${x + size} ${y - size}`
}

export function EngagementLoopsV6({ className }: { className?: string }) {
  const [ref, bounds] = useMeasure()
  const width = bounds.width || FALLBACK_WIDTH
  const L = getLayout(width)
  const labelSize = L.compact ? 10 : 11

  // Every loop opens and closes on a day, and every day has a check-in dot, so
  // strokes start and end on the top of that dot and the arrow tip touches it.
  const dotTop = L.base + 0.5 - L.dotR

  const longestFirst = [...LOOPS].reverse()

  return (
    <figure
      ref={ref}
      className={`w-full rounded-lg bg-[var(--surface-1)] overflow-hidden ${className ?? ""}`}
      style={{ boxShadow: "var(--shadow-1)" }}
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
          <line key={d} x1={L.x(d)} x2={L.x(d)} y1={L.padTop - 8} y2={L.base} stroke="var(--tl-grid)" strokeDasharray="2 3" />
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
              stroke={major ? "var(--tl-line-strong)" : "var(--tl-line)"}
            />
          )
        })}

        {/* Arcs, longest first, so the shorter loops sit on top where they cross. */}
        {longestFirst.map((loop) => (
          <g key={loop.id} fill="none" stroke={loop.color} strokeWidth={1.25} strokeLinecap="round">
            {loop.segments.map(([a, b]) => (
              <path key={a} d={arcPath(L.x(a), L.x(b), dotTop, loop.rise * L.riseScale)} />
            ))}
          </g>
        ))}

        {/* Arrowheads, longest last: where loops close on the same day (a week and
            the intention, day 42 for all three), the longer loop's arrow shows. */}
        {LOOPS.map((loop) => (
          <g
            key={loop.id}
            fill="none"
            stroke={loop.color}
            strokeWidth={1.25}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {loop.segments.map(([, b]) => (
              <path key={b} d={chevronPath(L.x(b), dotTop, L.arrow)} />
            ))}
          </g>
        ))}

        {/* Check-ins: on the axis, on every day. */}
        <g fill={CHECK_IN.color}>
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
            fontFamily="var(--font-mono)"
            fontSize={labelSize}
            fill="var(--color-fg-muted)"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {d + 1}
          </text>
        ))}
      </svg>

      <figcaption
        className="flex flex-wrap gap-x-6 gap-y-2 pt-2 pb-6 md:pb-7 font-mono uppercase tracking-[0.06em]"
        style={{ paddingInline: L.padX, fontSize: labelSize }}
      >
        {LEGEND.map((item) => (
          <span key={item.id} className="inline-flex items-center gap-2">
            <span className="size-[7px] rounded-full shrink-0" style={{ background: item.color }} aria-hidden="true" />
            <span className="text-[var(--color-fg)]">{item.label[0]}</span>
            {item.label[1] && <span className="-ml-1 text-[var(--color-fg-muted)]">{item.label[1]}</span>}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
