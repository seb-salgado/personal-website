"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { eyesDart, eyesFocus, eyesFollow, eyesTilt, eyesTurn, eyesTurnQuick } from "./eyes"
import { gyroscopeCross, gyroscopeEcho, gyroscopeFree, gyroscopeRelay } from "./gyroscopes"
import { Logo } from "./logo"
import { eyes, gears, jelly, loose, looseHeavy, magnets, merge, stretch, tuneLoose } from "./motions-2d"
import { block, coins, gyroscope, gyroscopeQuick, loadThree } from "./motions-3d"
import type { CreateMotion } from "./types"

interface Idea {
  id: string
  name: string
  note: string
  create: CreateMotion
}

const looseBouncy = tuneLoose({ scale: 0.68, gravity: 1900, leanX: 2700, bounce: 0.78, grip: 0.2, hop: 620, spin: 11 })
const looseMoon = tuneLoose({ scale: 0.72, gravity: 380, leanX: 900, leanY: 620, bounce: 0.5, hop: 240, spin: 4 })
const looseTight = tuneLoose({ scale: 0.88, gravity: 1700, leanX: 2600, leanY: 2100, bounce: 0.42, hop: 460, spin: 9 })

const SETS: { id: string; label: string; ideas: Idea[] }[] = [
  {
    id: "eyes",
    label: "Eyes",
    ideas: [
      { id: "3A", name: "Follow", note: "The irises lead and the whole head drifts just behind them.", create: eyesFollow },
      { id: "3B", name: "Turn", note: "The head turns in depth: the far eye narrows, the near one opens.", create: eyesTurn },
      { id: "3B+", name: "Turn, quicker", note: "3B with a faster change from S to iris and back. In the site header.", create: eyesTurnQuick },
      { id: "3C", name: "Tilt", note: "The head tips towards the cursor, like a curious dog.", create: eyesTilt },
      { id: "3D", name: "Dart", note: "The irises jump first. The head catches up and they drift back.", create: eyesDart },
      { id: "3E", name: "Focus", note: "The eye nearest the cursor widens and its iris grows.", create: eyesFocus },
      { id: "3", name: "Original", note: "The first version, to compare.", create: eyes },
    ],
  },
  {
    id: "gyroscope",
    label: "Gyroscope",
    ideas: [
      { id: "4A", name: "Echo", note: "Same move, the right half a beat behind. They lock one after the other.", create: gyroscopeEcho },
      { id: "4B", name: "Free", note: "Each half has its own angles and speeds, so they never line up.", create: gyroscopeFree },
      { id: "4C", name: "Cross", note: "One ring spins while the other tumbles, and the letters do the opposite.", create: gyroscopeCross },
      { id: "4D", name: "Relay", note: "One half turns over while the other holds still, then they swap.", create: gyroscopeRelay },
      { id: "4", name: "Original", note: "The mirrored version, to compare.", create: gyroscope },
      { id: "4+", name: "Original, quicker finish", note: "4 with a faster lock at the end. In the site header.", create: gyroscopeQuick },
    ],
  },
  {
    id: "loose",
    label: "Loose",
    ideas: [
      { id: "9", name: "Original", note: "The one you liked, unchanged.", create: loose },
      { id: "9A", name: "Heavy", note: "Letters like metal: a hard drop and hardly any bounce.", create: looseHeavy },
      { id: "9B", name: "Bouncy", note: "Smaller, rubbery letters that keep bouncing.", create: looseBouncy },
      { id: "9C", name: "Moon", note: "Low gravity. The letters float and drift.", create: looseMoon },
      { id: "9D", name: "Tight", note: "Letters close to full size, so they rattle instead of tumbling.", create: looseTight },
    ],
  },
  {
    id: "all",
    label: "All ten",
    ideas: [
      { id: "1", name: "Magnets", note: "Pulled apart while you hover. Let go and they slam together.", create: magnets },
      { id: "2", name: "Coins", note: "Flat at rest. Hover and each half gains depth and wobbles.", create: coins },
      { id: "3", name: "Eyes", note: "Each S uncurls into an I that follows the cursor and blinks.", create: eyes },
      { id: "4", name: "Gyroscope", note: "Rings turn one way, letters another, then everything locks flat.", create: gyroscope },
      { id: "5", name: "Block", note: "One solid piece that turns to face the cursor.", create: block },
      { id: "6", name: "Jelly", note: "Soft to the touch. Poke it, drag through it, let it settle.", create: jelly },
      { id: "7", name: "Gears", note: "Swipe one half and it turns the other.", create: gears },
      { id: "8", name: "Stretch", note: "The half you point at widens and squeezes its neighbour.", create: stretch },
      { id: "9", name: "Loose", note: "The letters drop and tumble. Gravity follows the cursor.", create: loose },
      { id: "10", name: "Merge", note: "One half slides behind the other, leaving the single S.", create: merge },
    ],
  },
]

/** ?set= picks the group shown. */
export function LogoHoverGallery({ set }: { set?: string }) {
  const current = SETS.find(({ id }) => id === set) ?? SETS[0]
  const [playing, setPlaying] = useState(false)

  useEffect(() => { loadThree().catch(() => {}) }, [])

  return (
    <main data-font="neue-montreal" className="mx-auto min-h-screen max-w-[1200px] px-5 pt-5 pb-16 text-[15px] leading-5 text-[var(--color-fg)] sm:px-8">
      <header className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 pr-12">
        <h1 className="sr-only">Logo hover</h1>
        <nav aria-label="Sets" className="flex gap-0.5 rounded-[10px] bg-[var(--color-surface)] p-0.5">
          {SETS.map(({ id, label }) => (
            <Link
              key={id}
              href={`?set=${id}`}
              scroll={false}
              aria-current={id === current.id ? "page" : undefined}
              className="flex h-8 items-center rounded-lg px-3 font-medium whitespace-nowrap text-[var(--color-fg-muted)] aria-[current]:bg-[var(--surface-3)] aria-[current]:text-[var(--color-fg)] aria-[current]:shadow-[var(--shadow-2)]"
            >
              {label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          aria-pressed={playing}
          onClick={() => setPlaying(!playing)}
          className="h-9 cursor-pointer rounded-lg bg-[var(--color-surface)] px-3 font-medium transition-transform duration-150 active:scale-[0.97]"
        >
          {playing ? "Stop all" : "Play all"}
        </button>
      </header>

      <ol className="grid gap-3 md:grid-cols-2">
        {current.ideas.map(({ id, name, note, create }) => (
          <li key={id} className="flex flex-col overflow-hidden rounded-2xl bg-[var(--surface-1)]">
            <div className="grid h-[300px] place-items-center sm:h-[360px]">
              <Logo create={create} width={260} playing={playing} />
            </div>
            <div className="flex items-end justify-between gap-6 p-5">
              <div>
                <h2 className="font-medium"><span className="tabular-nums">{id}</span>&ensp;{name}</h2>
                <p className="text-pretty text-[var(--color-fg-muted)]">{note}</p>
              </div>
              {/* The size it has in the site's header */}
              <Logo create={create} width={59.5} />
            </div>
          </li>
        ))}
      </ol>
    </main>
  )
}
