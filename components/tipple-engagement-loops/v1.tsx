"use client"

import { useId } from "react"
import useMeasure from "react-use-measure"

// Tipple's four engagement loops on one shared 42-day axis (day 0 → day 41).
// Each loop is drawn with the same grammar: it opens on its start day and an arrow
// lands on the day it closes. The daily check-in opens and closes on the same day,
// so it is just a dot. Week 1 is drawn in full; the repeats after it fade so the
// cadence reads without 42 days of detail competing for attention.

const LAST_DAY = 41

type Loop = {
  id: string
  label: [string, string?] // [bright, muted], Linear-style two-tone label
  length: number // days from the day it opens to the day it closes
  every: number // days between one loop opening and the next
  rise: number // bracket height in px
  fade: boolean
}

const LOOPS: Loop[] = [
  { id: "check-in", label: ["Daily", "check-in"], length: 0, every: 1, rise: 0, fade: true },
  { id: "intention", label: ["Intention"], length: 1, every: 1, rise: 10, fade: true },
  { id: "settlement", label: ["Weekly", "settlement"], length: 6, every: 7, rise: 16, fade: true },
  { id: "plan", label: ["6-week", "plan"], length: 41, every: 42, rise: 20, fade: false },
]

const AXIS_LABELS = [0, 7, 14, 21, 28, 35, LAST_DAY]
const WEEK_STARTS = [7, 14, 21, 28, 35]

const FALLBACK_WIDTH = 840
const COMPACT_BELOW = 600

function getLayout(width: number) {
  const compact = width < COMPACT_BELOW
  const padX = compact ? 20 : 32
  const padTop = compact ? 16 : 32
  const labelW = compact ? 0 : 156
  const x0 = padX + labelW + (compact ? 0 : 36)
  const x1 = width - padX - 8 // leaves room for the centred "41"
  const step = (x1 - x0) / LAST_DAY
  const rowH = compact ? 60 : 56

  const rows = LOOPS.map((loop, i) => {
    const top = padTop + i * rowH
    // Compact: the name sits above its track. Wide: the name is a pill to the left.
    const center = compact ? top + 38 : top + rowH / 2
    const labelY = compact ? top + 12 : center
    return { loop, top, center, labelY, base: center + loop.rise / 2 }
  })

  const axisY = padTop + LOOPS.length * rowH + (compact ? 4 : 12)
  const height = axisY + 22 + (compact ? 18 : 28)

  // Snap to the pixel grid so 1px verticals stay crisp.
  const x = (day: number) => Math.round(x0 + day * step) + 0.5

  return { compact, padX, padTop, labelW, x0, x1, step, rows, axisY, height, x }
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

function LoopTrack({
  loop,
  base,
  x,
  step,
}: {
  loop: Loop
  base: number
  x: (day: number) => number
  step: number
}) {
  const starts: number[] = []
  for (let d = 0; d + loop.length <= LAST_DAY; d += loop.every) starts.push(d)

  if (loop.length === 0) {
    return (
      <g>
        {starts.map((d) => (
          <circle key={d} cx={x(d)} cy={base} r={step < 10 ? 1.75 : 2.25} fill="var(--tl-line-strong)" />
        ))}
      </g>
    )
  }

  // Short hops chain into each other (one closes where the next opens), so they
  // skip the start dot and use a smaller arrowhead.
  const short = loop.length * step < 40
  const tip = short ? 3.5 : 5

  return (
    <g>
      {starts.map((d) => {
        const xs = x(d)
        const xe = x(d + loop.length)
        return (
          <g key={d}>
            <path
              d={bracketPath(xs, xe, base, loop.rise, tip)}
              fill="none"
              stroke="var(--tl-line)"
              strokeWidth={1}
            />
            {!short && <circle cx={xs} cy={base} r={2} fill="var(--tl-line-strong)" />}
            <Arrowhead x={xe} y={base} size={tip} />
          </g>
        )
      })}
    </g>
  )
}

export function EngagementLoopsV1({ className }: { className?: string }) {
  const [ref, bounds] = useMeasure()
  const uid = useId().replace(/:/g, "")
  const width = bounds.width || FALLBACK_WIDTH
  const L = getLayout(width)

  const fadeId = `tl-fade-${uid}`
  const maskId = `tl-mask-${uid}`
  const fadeFrom = L.x(7) - L.step / 2

  const mono = "var(--font-mono)"

  return (
    <div
      ref={ref}
      className={`w-full rounded-lg bg-[var(--surface-1)] overflow-hidden ${className ?? ""}`}
      style={{ boxShadow: "var(--shadow-1)" }}
    >
      <svg
        role="img"
        aria-label="Tipple's four engagement loops across a 42-day timeline, day 0 to day 41: the daily check-in opens and closes on the same day, every day; the intention runs 24 hours, from one day to the next; the weekly settlement runs seven days, day 0 to day 6, six times; the 6-week plan runs once, from day 0 to day 41."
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
          <linearGradient id={fadeId} gradientUnits="userSpaceOnUse" x1={fadeFrom} x2={L.x1} y1={0} y2={0}>
            <stop offset="0" stopColor="#fff" stopOpacity={1} />
            <stop offset="0.22" stopColor="#fff" stopOpacity={0.4} />
            <stop offset="1" stopColor="#fff" stopOpacity={0.14} />
          </linearGradient>
          <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={L.height}>
            <rect x={0} y={0} width={width} height={L.height} fill={`url(#${fadeId})`} />
          </mask>
        </defs>

        {/* Week boundaries. Compact layout stacks names above tracks, so the
            lines break around each name instead of running through it. */}
        {WEEK_STARTS.map((d) =>
          (L.compact
            ? L.rows.map((row, i) => [row.labelY + 10, (L.rows[i + 1]?.labelY ?? L.axisY + 18) - 10])
            : [[L.padTop, L.axisY]]
          ).map(([y1, y2], i) => (
            <line
              key={`${d}-${i}`}
              x1={L.x(d)}
              x2={L.x(d)}
              y1={y1}
              y2={Math.min(y2, L.axisY)}
              stroke="var(--tl-grid)"
              strokeDasharray="2 3"
            />
          )),
        )}

        {/* Loop names */}
        {L.rows.map(({ loop, labelY }) =>
          L.compact ? (
            <text
              key={loop.id}
              x={L.x0 - 0.5}
              y={labelY}
              dominantBaseline="central"
              fontFamily={mono}
              fontSize={10}
              letterSpacing="0.06em"
            >
              <tspan fill="var(--color-fg)">{loop.label[0].toUpperCase()}</tspan>
              {loop.label[1] && (
                <tspan fill="var(--color-fg-muted)" dx="0.6em">
                  {loop.label[1].toUpperCase()}
                </tspan>
              )}
            </text>
          ) : (
            <g key={loop.id}>
              <rect
                x={L.padX + 0.5}
                y={labelY - 14.5}
                width={L.labelW}
                height={29}
                rx={6}
                fill="var(--surface-3)"
                stroke="var(--color-border)"
              />
              <text
                x={L.padX + 13}
                y={labelY}
                dominantBaseline="central"
                fontFamily={mono}
                fontSize={11}
                letterSpacing="0.04em"
              >
                <tspan fill="var(--color-fg)">{loop.label[0].toUpperCase()}</tspan>
                {loop.label[1] && (
                  <tspan fill="var(--color-fg-muted)" dx="0.6em">
                    {loop.label[1].toUpperCase()}
                  </tspan>
                )}
              </text>
            </g>
          ),
        )}

        {/* Loops */}
        {L.rows.map(({ loop, base }) => (
          <g key={loop.id} mask={loop.fade ? `url(#${maskId})` : undefined}>
            <LoopTrack loop={loop} base={base} x={L.x} step={L.step} />
          </g>
        ))}

        {/* Day axis */}
        <line x1={L.x(0)} x2={L.x(LAST_DAY)} y1={L.axisY + 0.5} y2={L.axisY + 0.5} stroke="var(--tl-line)" />
        {Array.from({ length: LAST_DAY + 1 }, (_, d) => {
          const major = AXIS_LABELS.includes(d)
          return (
            <line
              key={d}
              x1={L.x(d)}
              x2={L.x(d)}
              y1={L.axisY}
              y2={L.axisY + (major ? 6 : 3)}
              stroke={major ? "var(--tl-line-strong)" : "var(--tl-line)"}
            />
          )
        })}
        {AXIS_LABELS.map((d) => (
          <text
            key={d}
            x={L.x(d)}
            y={L.axisY + 18}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={mono}
            fontSize={L.compact ? 10 : 11}
            fill="var(--color-fg-muted)"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {d}
          </text>
        ))}
        {!L.compact && (
          <text
            x={L.padX + 13}
            y={L.axisY + 18}
            dominantBaseline="central"
            fontFamily={mono}
            fontSize={11}
            letterSpacing="0.04em"
            fill="var(--color-fg-muted)"
          >
            DAY
          </text>
        )}
      </svg>
    </div>
  )
}
