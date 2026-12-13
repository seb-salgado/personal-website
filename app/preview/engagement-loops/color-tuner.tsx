"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { LoopsTuningContext } from "@/components/tipple-engagement-loops/tuner-context"

// Dev-only colour picker for the engagement-loops preview. It sets override custom
// properties on a wrapper around the diagram; versions from v28 on read them (see
// v28.tsx). Light and dark mode keep separate picks, and picks persist in this
// browser so they survive reloads. From v48 on it also has a Shape slider, passed
// to the diagram through LoopsTuningContext and saved per version, so a new
// version opens at its own default height.

type Key = "stroke" | "axis" | "name" | "day"
type Theme = "light" | "dark"
type Picks = Record<Theme, Partial<Record<Key, string>>>

const ROWS: Array<{ key: Key; label: string; cssVar: string; fallbackVar: string }> = [
  { key: "stroke", label: "Lines & dots", cssVar: "--tl-stroke-override", fallbackVar: "--tl-stroke" },
  // Follows "Lines & dots" until picked on its own (V31 and later).
  { key: "axis", label: "Timeline", cssVar: "--tl-axis-override", fallbackVar: "--tl-stroke" },
  { key: "name", label: "Names", cssVar: "--tl-name-override", fallbackVar: "--color-fg" },
  { key: "day", label: "Day numbers", cssVar: "--tl-day-override", fallbackVar: "--color-fg-tertiary" },
]

const STORAGE_KEY = "engagement-loops-colors"
const shapeKey = (version: string) => `engagement-loops-ellipse-ratio:${version}`
const FALLBACK_RATIO = 0.6 // for versions that don't publish their own default
const MIN_RATIO = 0.2
const MAX_RATIO = 1

function readPicks(): Picks {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { light: {}, dark: {}, ...JSON.parse(raw) }
  } catch {}
  return { light: {}, dark: {} }
}

function writePicks(picks: Picks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(picks))
  } catch {}
}

// <input type="color"> only accepts #rrggbb.
function toHex(value: string): string {
  const v = value.trim()
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase()
  if (/^#[0-9a-f]{3}$/i.test(v)) return `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`.toLowerCase()
  const m = v.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i)
  if (m) return `#${[m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`
  return "#888888"
}

export function ColorTuner({
  supported,
  shape = false,
  version,
  children,
}: {
  supported: boolean
  shape?: boolean
  version: string
  children: ReactNode
}) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  // undefined: no pick, so the slider shows (and the diagram uses) the version's default.
  const [ratio, setRatio] = useState<number | undefined>(undefined)
  const [defaultRatio, setDefaultRatio] = useState(FALLBACK_RATIO)
  const [ownAxis, setOwnAxis] = useState(false)
  const [theme, setTheme] = useState<Theme>("light")
  const [picks, setPicks] = useState<Picks>({ light: {}, dark: {} })
  const [defaults, setDefaults] = useState<Record<Key, string>>({
    stroke: "#888888",
    axis: "#888888",
    name: "#888888",
    day: "#888888",
  })

  // Load saved picks, and follow the site's theme toggle (a class on <html>).
  useEffect(() => {
    setPicks(readPicks())
    const html = document.documentElement
    const sync = () => setTheme(html.classList.contains("dark") ? "dark" : "light")
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(html, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [])

  // Load this version's saved height, if any.
  useEffect(() => {
    let saved: number | undefined
    try {
      const value = Number.parseFloat(localStorage.getItem(shapeKey(version)) ?? "")
      if (value >= MIN_RATIO && value <= MAX_RATIO) saved = value
    } catch {}
    setRatio(saved)
  }, [version])

  // Each row's default is whatever the diagram resolves without an override.
  useEffect(() => {
    const figure = wrapperRef.current?.querySelector("figure")
    if (!figure) return
    const style = getComputedStyle(figure)
    const ownRatio = Number.parseFloat(figure.getAttribute("data-default-ellipse-ratio") ?? "")
    setDefaultRatio(Number.isFinite(ownRatio) ? ownRatio : FALLBACK_RATIO)
    setOwnAxis(style.getPropertyValue("--tl-axis").trim() !== "")
    setDefaults({
      stroke: toHex(style.getPropertyValue("--tl-stroke") || "#888888"),
      // Versions with their own timeline colour (--tl-axis) show that; earlier ones
      // draw the timeline in the lines' colour.
      axis: toHex(style.getPropertyValue("--tl-axis") || style.getPropertyValue("--tl-stroke") || "#888888"),
      // V37 and later define their own name and day colours; earlier ones use the site's.
      name: toHex(style.getPropertyValue("--tl-name") || style.getPropertyValue("--color-fg") || "#888888"),
      day: toHex(style.getPropertyValue("--tl-day") || style.getPropertyValue("--color-fg-tertiary") || "#888888"),
    })
  }, [theme, children])

  const current = picks[theme]
  const update = (key: Key, value: string | undefined) => {
    setPicks((prev) => {
      const next = { ...prev, [theme]: { ...prev[theme], [key]: value } }
      if (value === undefined) delete next[theme][key]
      writePicks(next)
      return next
    })
  }

  const updateRatio = (value: number | undefined) => {
    setRatio(value)
    try {
      if (value === undefined) localStorage.removeItem(shapeKey(version))
      else localStorage.setItem(shapeKey(version), String(value))
    } catch {}
  }
  const shownRatio = ratio ?? defaultRatio

  const vars: Record<string, string> = {}
  for (const row of ROWS) {
    const v = current[row.key]
    if (v) vars[row.cssVar] = v
  }

  return (
    <>
      <div ref={wrapperRef} style={vars}>
        <LoopsTuningContext.Provider value={{ ellipseRatio: shownRatio }}>{children}</LoopsTuningContext.Provider>
      </div>

      <div
        className="fixed bottom-4 left-4 z-10 w-[248px] rounded-lg bg-[var(--surface-1)] p-3 text-xs text-[var(--color-fg)]"
        style={{ boxShadow: "var(--shadow-2)" }}
      >
        <div className="mb-2 flex items-center justify-between font-mono text-[var(--color-fg-muted)]">
          <span>Colours · {theme}</span>
          <button
            type="button"
            className="hover:text-[var(--color-fg)]"
            onClick={() => ROWS.forEach((row) => update(row.key, undefined))}
          >
            Reset
          </button>
        </div>
        {!supported && (
          <p className="mb-2 text-[var(--color-fg-muted)]">Only V28 and later read these colours.</p>
        )}
        <div className="flex flex-col gap-1.5">
          {ROWS.map((row) => {
            // The timeline shows the lines' colour until it gets its own, unless the
            // version gives it a colour of its own.
            const inherited =
              row.key === "axis" && !ownAxis ? current.stroke ?? defaults.stroke : defaults[row.key]
            const value = current[row.key] ?? inherited
            const changed = current[row.key] !== undefined
            return (
              <label key={row.key} className="flex items-center gap-2">
                <input
                  type="color"
                  value={value}
                  onChange={(e) => update(row.key, e.target.value)}
                  className="size-6 shrink-0 cursor-pointer rounded border border-[var(--color-border)] bg-transparent p-0"
                />
                <span className="flex-1">{row.label}</span>
                {/* Typed hex applies on Enter or blur; re-keyed so the swatch can update it. */}
                <input
                  key={value}
                  type="text"
                  defaultValue={value}
                  spellCheck={false}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur()
                  }}
                  onBlur={(e) => {
                    const raw = e.target.value.trim()
                    const v = raw.startsWith("#") ? raw : `#${raw}`
                    if (/^#[0-9a-f]{6}$/i.test(v)) update(row.key, v.toLowerCase())
                    else e.target.value = value
                  }}
                  className={`w-[72px] rounded border border-[var(--color-border)] bg-[var(--surface-3)] px-1.5 py-0.5 font-mono ${
                    changed ? "text-[var(--color-fg)]" : "text-[var(--color-fg-muted)]"
                  }`}
                />
              </label>
            )
          })}
        </div>

        {shape && (
          <div className="mt-3 border-t border-[var(--color-border)] pt-3">
            <div className="mb-2 flex items-center justify-between font-mono text-[var(--color-fg-muted)]">
              <span>Shape</span>
              <button
                type="button"
                className="hover:text-[var(--color-fg)]"
                onClick={() => updateRatio(undefined)}
              >
                Reset
              </button>
            </div>
            <label className="flex items-center gap-2">
              <span className="shrink-0">Height</span>
              <input
                type="range"
                min={MIN_RATIO}
                max={MAX_RATIO}
                step={0.01}
                value={shownRatio}
                onChange={(e) => updateRatio(Number(e.target.value))}
                className="min-w-0 flex-1 cursor-pointer accent-[var(--color-fg)]"
              />
              <span className="w-[40px] shrink-0 text-right font-mono tabular-nums text-[var(--color-fg-muted)]">
                {Math.round(shownRatio * 100)}%
              </span>
            </label>
            <p className="mt-1.5 text-[var(--color-fg-muted)]">Ellipse height as a share of its width; 100% is a circle.</p>
          </div>
        )}
      </div>
    </>
  )
}
