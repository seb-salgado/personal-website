"use client"

import useMeasure from "react-use-measure"

// v24 — the loops redrawn as a Linear-style marketing flowchart instead of a
// timeline. Four pills sit in a group bottom-left (Daily Check-in first). Each pill
// sends a solid line out to the right and up into a card; a dashed line comes back
// from the card over the top and down into the group. So every loop is drawn as an
// actual loop, and the four nest inside each other: the shortest (Daily Check-in)
// is the innermost, the 6-Week Plan wraps around everything.
//
// How far out a card sits grows with the loop's length, and each card shows a 7 × 6
// dot calendar (6 weeks of 7 days) with the loop's span lit: 1 day, 2 days, a week,
// all 42 days. Lines never cross: the top pill turns up first, the bottom one last.

type LoopId = "check-in" | "intention" | "settlement" | "plan"

type Loop = {
  id: LoopId
  words: [string, string?]
  lit: number // days lit in the 6 × 7 calendar
  reach: number // 0–1: how far right its card sits (wide screens)
}

const LOOPS: Loop[] = [
  { id: "check-in", words: ["Daily", "Check-in"], lit: 1, reach: 0 },
  { id: "intention", words: ["Intention"], lit: 2, reach: 0.24 },
  { id: "settlement", words: ["Weekly", "Settlement"], lit: 7, reach: 0.52 },
  { id: "plan", words: ["6-Week", "Plan"], lit: 42, reach: 1 },
]

// v18's colours (light, then dark), used only for each pill's status dot and its lit days.
const PALETTE_CLASSES = [
  "[--tl-check-in:#F0BF00] dark:[--tl-check-in:#F2C94C]",
  "[--tl-intention:#4CB782] dark:[--tl-intention:#5CC490]",
  "[--tl-settlement:#4EA7FC] dark:[--tl-settlement:#5EB2FF]",
  "[--tl-plan:#5E6AD2] dark:[--tl-plan:#8890F2]",
].join(" ")

const LINE = "color-mix(in oklab, var(--color-fg) 28%, transparent)"
const LINE_STRONG = "color-mix(in oklab, var(--color-fg) 45%, transparent)"
const FRAME = "color-mix(in oklab, var(--color-fg) 22%, transparent)"
const DAY_OFF = "color-mix(in oklab, var(--color-fg) 12%, transparent)"
const MONO = "var(--font-mono), ui-monospace, monospace"

const FALLBACK_WIDTH = 840
const COMPACT_BELOW = 600

function getLayout(width: number) {
  const compact = width < COMPACT_BELOW

  const font = compact ? 10 : 11
  const pillW = compact ? 150 : 208
  const pillH = compact ? 30 : 34
  const pillGap = compact ? 6 : 8
  const pad = compact ? 6 : 8
  const groupW = pillW + 2 * pad
  const groupH = 4 * pillH + 3 * pillGap + 2 * pad

  const card = compact ? 34 : 44 // the inner card
  const frame = compact ? 0 : 6 // dashed frame around it
  const outer = card + 2 * frame
  const dot = compact ? 2.5 : 3
  const dotGap = compact ? 1.5 : 2

  const r = compact ? 8 : 12 // corner radius of every line
  const arrow = compact ? 4 : 5

  const portX = groupW + (compact ? 10 : 14)
  const minX = portX + (compact ? 20 : 48) + outer / 2
  const maxX = width - outer / 2 - 1
  // Wide: distance encodes length. Narrow: there's only room to space them evenly.
  const lineX = LOOPS.map(
    (loop, i) => Math.round(minX + (compact ? i / 3 : loop.reach) * (maxX - minX)) + 0.5,
  )

  const retStep = compact ? 10 : 14
  const retTop = 6
  // Returns nest: the 6-Week Plan's runs highest, Daily Check-in's lowest.
  const retY = LOOPS.map((_, i) => retTop + (LOOPS.length - 1 - i) * retStep + 0.5)
  const cardTop = retTop + (LOOPS.length - 1) * retStep + (compact ? 14 : 20)

  const groupY = cardTop + outer + (compact ? 26 : 36)
  const pillCy = LOOPS.map((_, i) => groupY + pad + pillH / 2 + i * (pillH + pillGap))
  // Where each return drops into the group: Daily Check-in furthest right.
  const dropX = LOOPS.map((_, i) => Math.round(groupW * (0.8 - 0.2 * i)) + 0.5)

  const height = groupY + groupH + 2

  return {
    compact, font, pillW, pillH, pad, groupW, groupH, card, frame, outer, dot, dotGap, r, arrow,
    portX, lineX, retY, cardTop, groupY, pillCy, dropX, height,
  }
}

export function EngagementLoopsV24({ className }: { className?: string }) {
  const [ref, bounds] = useMeasure()
  const width = bounds.width || FALLBACK_WIDTH
  const L = getLayout(width)

  const cardBottom = L.cardTop + L.outer

  // Out: from the pill's port, right, then up into the card's bottom.
  const outPath = (i: number) => {
    const x = L.lineX[i]
    const y = L.pillCy[i]
    return `M ${L.portX} ${y} H ${x - L.r} A ${L.r} ${L.r} 0 0 0 ${x} ${y - L.r} V ${cardBottom + L.arrow}`
  }
  // Back: from the card's top, up, left, then down into the group.
  const backPath = (i: number) => {
    const x = L.lineX[i]
    const y = L.retY[i]
    const d = L.dropX[i]
    return [
      `M ${x} ${L.cardTop}`,
      `V ${y + L.r}`,
      `A ${L.r} ${L.r} 0 0 0 ${x - L.r} ${y}`,
      `H ${d + L.r}`,
      `A ${L.r} ${L.r} 0 0 0 ${d} ${y + L.r}`,
      `V ${L.groupY - L.arrow}`,
    ].join(" ")
  }
  const arrowUp = (x: number, tipY: number) =>
    `M ${x - L.arrow * 0.6} ${tipY + L.arrow} L ${x + L.arrow * 0.6} ${tipY + L.arrow} L ${x} ${tipY} Z`
  const arrowDown = (x: number, tipY: number) =>
    `M ${x - L.arrow * 0.6} ${tipY - L.arrow} L ${x + L.arrow * 0.6} ${tipY - L.arrow} L ${x} ${tipY} Z`

  const matrixW = 7 * L.dot + 6 * L.dotGap
  const matrixH = 6 * L.dot + 5 * L.dotGap

  return (
    <figure
      ref={ref}
      className={`w-full max-sm:-mx-2 max-sm:w-[calc(100%+16px)] ${PALETTE_CLASSES} ${className ?? ""}`}
    >
      <svg
        role="img"
        aria-label="Tipple's four engagement loops as a flowchart. Daily Check-in, Intention, Weekly Settlement and 6-Week Plan each run out to a result and back again. The check-in closes the same day, the intention after one day, the weekly settlement after seven days and the plan after 42 days, and the loops nest inside each other, shortest innermost."
        width="100%"
        height={L.height}
        viewBox={`0 0 ${width} ${L.height}`}
        style={{ display: "block" }}
      >
        {/* The group the loops start from and return to. */}
        <rect
          x={0.5}
          y={L.groupY + 0.5}
          width={L.groupW - 1}
          height={L.groupH - 1}
          rx={14}
          fill="var(--surface-1)"
          stroke="var(--color-border)"
        />

        {/* Lines: out solid, back dashed. */}
        <g fill="none" stroke={LINE} strokeWidth={1}>
          {LOOPS.map((loop, i) => (
            <path key={`out-${loop.id}`} d={outPath(i)} />
          ))}
          {LOOPS.map((loop, i) => (
            <path key={`back-${loop.id}`} d={backPath(i)} strokeDasharray="3 3" />
          ))}
        </g>
        <g fill={LINE_STRONG}>
          {LOOPS.map((loop, i) => (
            <path key={`a-out-${loop.id}`} d={arrowUp(L.lineX[i], cardBottom)} />
          ))}
          {LOOPS.map((loop, i) => (
            <path key={`a-back-${loop.id}`} d={arrowDown(L.dropX[i], L.groupY)} />
          ))}
          {LOOPS.map((loop, i) => (
            <circle key={`port-${loop.id}`} cx={L.portX} cy={L.pillCy[i]} r={2.5} />
          ))}
        </g>

        {/* Pills. */}
        {LOOPS.map((loop, i) => (
          <g key={loop.id}>
            <rect
              x={L.pad + 0.5}
              y={L.pillCy[i] - L.pillH / 2 + 0.5}
              width={L.pillW - 1}
              height={L.pillH - 1}
              rx={8}
              fill="var(--surface-3)"
              stroke="var(--color-border)"
            />
            <circle cx={L.pad + 14} cy={L.pillCy[i]} r={3.5} fill={`var(--tl-${loop.id})`} />
            <text
              x={L.pad + 26}
              y={L.pillCy[i]}
              dominantBaseline="central"
              fontFamily={MONO}
              fontSize={L.font}
              letterSpacing="0.04em"
            >
              <tspan fill="var(--color-fg)">{loop.words[0].toUpperCase()}</tspan>
              {loop.words[1] && (
                <tspan fill="var(--color-fg-tertiary)" dx="0.6em">
                  {loop.words[1].toUpperCase()}
                </tspan>
              )}
            </text>
          </g>
        ))}

        {/* Cards: a dashed frame, a card, and a 6-week calendar with the loop's span lit. */}
        {LOOPS.map((loop, i) => {
          const cx = L.lineX[i]
          const left = cx - L.outer / 2
          const mx = cx - matrixW / 2
          const my = L.cardTop + L.outer / 2 - matrixH / 2
          return (
            <g key={loop.id}>
              {L.frame > 0 && (
                <rect
                  x={left}
                  y={L.cardTop}
                  width={L.outer}
                  height={L.outer}
                  rx={12}
                  fill="none"
                  stroke={FRAME}
                  strokeDasharray="3 3"
                />
              )}
              <rect
                x={left + L.frame + 0.5}
                y={L.cardTop + L.frame + 0.5}
                width={L.card - 1}
                height={L.card - 1}
                rx={8}
                fill="var(--surface-3)"
                stroke="var(--color-border)"
              />
              {Array.from({ length: 42 }, (_, k) => (
                <rect
                  key={k}
                  x={mx + (k % 7) * (L.dot + L.dotGap)}
                  y={my + Math.floor(k / 7) * (L.dot + L.dotGap)}
                  width={L.dot}
                  height={L.dot}
                  rx={0.6}
                  fill={k < loop.lit ? `var(--tl-${loop.id})` : DAY_OFF}
                />
              ))}
            </g>
          )
        })}
      </svg>
    </figure>
  )
}
