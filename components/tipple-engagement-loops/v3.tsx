"use client"

import { useId } from "react"
import useMeasure from "react-use-measure"

// v3 — every loop sits on the same day axis, nested by length, so they read as
// running at the same time rather than as four separate tracks. Colour tells them
// apart; a legend below names them.
//
// Same day model as v2: days are 24-hour blocks, positions are in boundary units
// (0 = start of day 0, 42 = end of day 41), and check-ins happen mid-day.

const DAYS = 42

type Loop = {
  id: string
  label: [string, string?]
  color: string
  offset: number
  length: number
  every: number
  count: number
  rise: number
  // Push the legs outward so a longer loop doesn't draw over a shorter one that
  // opens or closes on the same boundary (week 1 and the plan both open at 0).
  outset: number
  fade: boolean
}

const LOOPS: Loop[] = [
  { id: "check-in", label: ["Daily", "check-in"], color: "#E5A019", offset: 0.5, length: 0, every: 1, count: 42, rise: 0, outset: 0, fade: true },
  { id: "intention", label: ["Intention"], color: "#3DAA6A", offset: 0.5, length: 1, every: 1, count: 41, rise: 16, outset: 0, fade: true },
  { id: "settlement", label: ["Weekly", "settlement"], color: "#3A8DEB", offset: 0, length: 7, every: 7, count: 6, rise: 38, outset: 0, fade: true },
  { id: "plan", label: ["6-week", "plan"], color: "#C060D8", offset: 0, length: 42, every: 42, count: 1, rise: 60, outset: 4, fade: false },
]

const DAY_LABELS = [0, 7, 14, 21, 28, 35, 41]
const WEEK_BOUNDARIES = [7, 14, 21, 28, 35]

const FALLBACK_WIDTH = 840
const COMPACT_BELOW = 600

function getLayout(width: number) {
  const compact = width < COMPACT_BELOW
  const padX = compact ? 20 : 32
  const padTop = compact ? 24 : 40
  const x0 = padX + 4 // room for the plan's outset leg
  const x1 = width - padX - 4
  const cell = (x1 - x0) / DAYS
  const maxRise = Math.max(...LOOPS.map((l) => l.rise))
  const base = padTop + maxRise + 2
  const height = base + 6 + 22 + (compact ? 4 : 8)
  const x = (b: number) => Math.round(x0 + b * cell) + 0.5
  return { compact, padX, padTop, x0, x1, cell, base, height, x }
}

function bracketPath(xs: number, xe: number, base: number, rise: number, end: number) {
  const r = Math.min(6, (xe - xs) / 2, rise)
  const top = base - rise
  return [
    `M ${xs} ${base}`,
    `V ${top + r}`,
    `A ${r} ${r} 0 0 1 ${xs + r} ${top}`,
    `H ${xe - r}`,
    `A ${r} ${r} 0 0 1 ${xe} ${top + r}`,
    `V ${end}`,
  ].join(" ")
}

function LoopMarks({ loop, base, x, cell }: { loop: Loop; base: number; x: (b: number) => number; cell: number }) {
  const starts = Array.from({ length: loop.count }, (_, i) => loop.offset + i * loop.every)

  if (loop.length === 0) {
    return (
      <g>
        {starts.map((b) => (
          <circle key={b} cx={x(b)} cy={base} r={cell < 10 ? 2 : 2.5} fill={loop.color} />
        ))}
      </g>
    )
  }

  const tip = loop.length * cell < 40 ? 3.5 : 5
  // Intentions resolve at a check-in, so their arrows stop just above the check-in dot.
  const landing = loop.offset === 0.5 ? base - 3.5 : base

  return (
    <g>
      {starts.map((b, i) => {
        const xs = x(b) - loop.outset
        const xe = x(b + loop.length) + loop.outset
        return (
          <g key={b}>
            <path
              d={bracketPath(xs, xe, base, loop.rise, landing - tip)}
              fill="none"
              stroke={loop.color}
              strokeWidth={1.25}
            />
            {i === 0 && loop.length * cell >= 40 && <circle cx={xs} cy={base} r={2.25} fill={loop.color} />}
            <path
              d={`M ${xe - tip * 0.75} ${landing - tip} L ${xe + tip * 0.75} ${landing - tip} L ${xe} ${landing} Z`}
              fill={loop.color}
            />
          </g>
        )
      })}
    </g>
  )
}

export function EngagementLoopsV3({ className }: { className?: string }) {
  const [ref, bounds] = useMeasure()
  const uid = useId().replace(/:/g, "")
  const width = bounds.width || FALLBACK_WIDTH
  const L = getLayout(width)

  const fadeId = `tl3-fade-${uid}`
  const maskId = `tl3-mask-${uid}`
  const labelSize = L.compact ? 10 : 11

  // Shortest loops are drawn last so they stay on top where they cross longer ones.
  const drawOrder = [...LOOPS].reverse()

  return (
    <figure
      ref={ref}
      className={`w-full rounded-lg bg-[var(--surface-1)] overflow-hidden ${className ?? ""}`}
      style={{ boxShadow: "var(--shadow-1)" }}
    >
      <svg
        role="img"
        aria-label="Tipple's four engagement loops running at the same time on one 42-day timeline, day 0 to day 41: a daily check-in every day; an intention running from each check-in to the next; a weekly settlement closing every 7 days as the next week opens; and the 6-week plan spanning all 42 days."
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
            <stop offset="1" stopColor="#fff" stopOpacity={0.16} />
          </linearGradient>
          <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={L.height}>
            <rect x={0} y={0} width={width} height={L.height} fill={`url(#${fadeId})`} />
          </mask>
        </defs>

        {WEEK_BOUNDARIES.map((b) => (
          <line key={b} x1={L.x(b)} x2={L.x(b)} y1={L.padTop - 8} y2={L.base} stroke="var(--tl-grid)" strokeDasharray="2 3" />
        ))}

        {/* The day axis is the timeline every loop sits on. */}
        <line x1={L.x(0)} x2={L.x(DAYS)} y1={L.base + 0.5} y2={L.base + 0.5} stroke="var(--tl-line)" />
        {Array.from({ length: DAYS + 1 }, (_, b) => {
          const major = b % 7 === 0
          return (
            <line
              key={b}
              x1={L.x(b)}
              x2={L.x(b)}
              y1={L.base}
              y2={L.base + (major ? 6 : 3)}
              stroke={major ? "var(--tl-line-strong)" : "var(--tl-line)"}
            />
          )
        })}

        {drawOrder.map((loop) => (
          <g key={loop.id} mask={loop.fade ? `url(#${maskId})` : undefined}>
            <LoopMarks loop={loop} base={L.base} x={L.x} cell={L.cell} />
          </g>
        ))}

        {DAY_LABELS.map((d) => (
          <text
            key={d}
            x={L.x0 + (d + 0.5) * L.cell}
            y={L.base + 18}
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

      <figcaption
        className="flex flex-wrap gap-x-6 gap-y-2 pt-2 pb-6 md:pb-7 font-mono uppercase tracking-[0.06em]"
        style={{ paddingInline: L.padX, fontSize: labelSize }}
      >
        {LOOPS.map((loop) => (
          <span key={loop.id} className="inline-flex items-center gap-2">
            <span className="size-[7px] rounded-full shrink-0" style={{ background: loop.color }} aria-hidden="true" />
            <span className="text-[var(--color-fg)]">{loop.label[0]}</span>
            {loop.label[1] && <span className="-ml-1 text-[var(--color-fg-muted)]">{loop.label[1]}</span>}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
