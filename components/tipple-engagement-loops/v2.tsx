"use client"

import { useId } from "react"
import useMeasure from "react-use-measure"

// v2 — names sit above their tracks (no pills), and days are 24-hour blocks
// instead of points.
//
// Treating a day as a block is what makes the loops chain without gaps: day 0 runs
// from boundary 0 to boundary 1, week 1 (days 0–6) runs from boundary 0 to 7, and
// its settlement lands at the end of day 6, exactly where week 2 opens. The same
// holds for the intention: set at one check-in, it resolves at the next, where the
// next intention is set. The 6-week plan covers boundaries 0 → 42 (days 0–41).

const DAYS = 42

type Loop = {
  id: string
  label: [string, string?]
  // Positions are in boundary units: 0 = start of day 0, 42 = end of day 41.
  // `offset` 0.5 anchors on the middle of a day (the check-in moment).
  offset: number
  length: number // 0 = opens and closes in the same moment
  every: number
  count: number
  rise: number
  fade: boolean
}

const LOOPS: Loop[] = [
  { id: "check-in", label: ["Daily", "check-in"], offset: 0.5, length: 0, every: 1, count: 42, rise: 0, fade: true },
  { id: "intention", label: ["Intention"], offset: 0.5, length: 1, every: 1, count: 41, rise: 10, fade: true },
  { id: "settlement", label: ["Weekly", "settlement"], offset: 0, length: 7, every: 7, count: 6, rise: 16, fade: true },
  { id: "plan", label: ["6-week", "plan"], offset: 0, length: 42, every: 42, count: 1, rise: 20, fade: false },
]

// Day numbers, centred under the day they name: the first day of each week, and the last day.
const DAY_LABELS = [0, 7, 14, 21, 28, 35, 41]
const WEEK_BOUNDARIES = [7, 14, 21, 28, 35]

const FALLBACK_WIDTH = 840
const COMPACT_BELOW = 600

function getLayout(width: number) {
  const compact = width < COMPACT_BELOW
  const padX = compact ? 20 : 32
  const padTop = compact ? 16 : 28
  const x0 = padX
  const x1 = width - padX
  const cell = (x1 - x0) / DAYS
  const rowH = compact ? 60 : 68
  const trackOffset = compact ? 38 : 44

  const rows = LOOPS.map((loop, i) => {
    const top = padTop + i * rowH
    const center = top + trackOffset
    return { loop, labelY: top + 12, base: center + loop.rise / 2 }
  })

  const axisLabelY = padTop + LOOPS.length * rowH + 12
  const axisY = axisLabelY + 24
  const height = axisY + 22 + (compact ? 18 : 26)

  // Boundary → px, snapped so 1px verticals stay crisp.
  const x = (b: number) => Math.round(x0 + b * cell) + 0.5

  return { compact, padX, padTop, x0, x1, cell, rows, axisLabelY, axisY, height, x }
}

function bracketPath(xs: number, xe: number, base: number, rise: number, tip: number) {
  const r = Math.min(6, (xe - xs) / 2, rise)
  const top = base - rise
  return [
    `M ${xs} ${base}`,
    `V ${top + r}`,
    `A ${r} ${r} 0 0 1 ${xs + r} ${top}`,
    `H ${xe - r}`,
    `A ${r} ${r} 0 0 1 ${xe} ${top + r}`,
    `V ${base - tip}`,
  ].join(" ")
}

function Arrowhead({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <path
      d={`M ${x - size * 0.75} ${y - size} L ${x + size * 0.75} ${y - size} L ${x} ${y} Z`}
      fill="var(--tl-line-strong)"
    />
  )
}

function LoopTrack({ loop, base, x, cell }: { loop: Loop; base: number; x: (b: number) => number; cell: number }) {
  const starts = Array.from({ length: loop.count }, (_, i) => loop.offset + i * loop.every)

  if (loop.length === 0) {
    return (
      <g>
        {starts.map((b) => (
          <circle key={b} cx={x(b)} cy={base} r={cell < 10 ? 1.75 : 2.25} fill="var(--tl-line-strong)" />
        ))}
      </g>
    )
  }

  const tip = loop.length * cell < 40 ? 3.5 : 5

  return (
    <g>
      {starts.map((b, i) => {
        const xs = x(b)
        const xe = x(b + loop.length)
        return (
          <g key={b}>
            <path d={bracketPath(xs, xe, base, loop.rise, tip)} fill="none" stroke="var(--tl-line)" strokeWidth={1} />
            {/* Loops chain end-to-start, so only the first in a chain gets an opening dot. */}
            {i === 0 && loop.length * cell >= 40 && <circle cx={xs} cy={base} r={2} fill="var(--tl-line-strong)" />}
            <Arrowhead x={xe} y={base} size={tip} />
          </g>
        )
      })}
    </g>
  )
}

function Label({ x, y, parts, size }: { x: number; y: number; parts: [string, string?]; size: number }) {
  return (
    <text x={x} y={y} dominantBaseline="central" fontFamily="var(--font-mono)" fontSize={size} letterSpacing="0.06em">
      <tspan fill="var(--color-fg)">{parts[0].toUpperCase()}</tspan>
      {parts[1] && (
        <tspan fill="var(--color-fg-muted)" dx="0.6em">
          {parts[1].toUpperCase()}
        </tspan>
      )}
    </text>
  )
}

export function EngagementLoopsV2({ className }: { className?: string }) {
  const [ref, bounds] = useMeasure()
  const uid = useId().replace(/:/g, "")
  const width = bounds.width || FALLBACK_WIDTH
  const L = getLayout(width)

  const fadeId = `tl2-fade-${uid}`
  const maskId = `tl2-mask-${uid}`
  const labelSize = L.compact ? 10 : 11

  // Week boundary lines break around each name rather than running through it.
  const gridSegments = [
    ...L.rows.map((row, i) => [row.labelY + 10, (L.rows[i + 1]?.labelY ?? L.axisLabelY) - 10]),
    [L.axisLabelY + 10, L.axisY],
  ]

  return (
    <div
      ref={ref}
      className={`w-full rounded-lg bg-[var(--surface-1)] overflow-hidden ${className ?? ""}`}
      style={{ boxShadow: "var(--shadow-1)" }}
    >
      <svg
        role="img"
        aria-label="Tipple's four engagement loops across 42 days, day 0 to day 41: the daily check-in happens every day; each intention runs from one check-in to the next; the weekly settlement closes every 7 days, at the end of days 6, 13, 20, 27, 34 and 41, and the next week opens immediately; the 6-week plan spans all 42 days."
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
        <defs>
          <linearGradient id={fadeId} gradientUnits="userSpaceOnUse" x1={L.x(7)} x2={L.x(DAYS)} y1={0} y2={0}>
            <stop offset="0" stopColor="#fff" stopOpacity={1} />
            <stop offset="0.22" stopColor="#fff" stopOpacity={0.4} />
            <stop offset="1" stopColor="#fff" stopOpacity={0.14} />
          </linearGradient>
          <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={L.height}>
            <rect x={0} y={0} width={width} height={L.height} fill={`url(#${fadeId})`} />
          </mask>
        </defs>

        {WEEK_BOUNDARIES.map((b) =>
          gridSegments.map(([y1, y2], i) => (
            <line key={`${b}-${i}`} x1={L.x(b)} x2={L.x(b)} y1={y1} y2={y2} stroke="var(--tl-grid)" strokeDasharray="2 3" />
          )),
        )}

        {L.rows.map(({ loop, labelY }) => (
          <Label key={loop.id} x={L.x0} y={labelY} parts={loop.label} size={labelSize} />
        ))}

        {L.rows.map(({ loop, base }) => (
          <g key={loop.id} mask={loop.fade ? `url(#${maskId})` : undefined}>
            <LoopTrack loop={loop} base={base} x={L.x} cell={L.cell} />
          </g>
        ))}

        {/* Day axis: a tick at every day boundary, longer ticks on week boundaries. */}
        <Label x={L.x0} y={L.axisLabelY} parts={["Day"]} size={labelSize} />
        <line x1={L.x(0)} x2={L.x(DAYS)} y1={L.axisY + 0.5} y2={L.axisY + 0.5} stroke="var(--tl-line)" />
        {Array.from({ length: DAYS + 1 }, (_, b) => {
          const major = b % 7 === 0
          return (
            <line
              key={b}
              x1={L.x(b)}
              x2={L.x(b)}
              y1={L.axisY}
              y2={L.axisY + (major ? 6 : 3)}
              stroke={major ? "var(--tl-line-strong)" : "var(--tl-line)"}
            />
          )
        })}
        {DAY_LABELS.map((d) => (
          <text
            key={d}
            x={L.x0 + (d + 0.5) * L.cell}
            y={L.axisY + 16}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="var(--font-mono)"
            fontSize={labelSize}
            fill="var(--color-fg-muted)"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {d}
          </text>
        ))}
      </svg>
    </div>
  )
}
