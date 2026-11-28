"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

// Dev-only colour picker for the engagement-loops preview. It sets override custom
// properties on a wrapper around the diagram; versions from v28 on read them (see
// v28.tsx). Light and dark mode keep separate picks, and picks persist in this
// browser so they survive reloads.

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

export function ColorTuner({ supported, children }: { supported: boolean; children: ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null)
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

  // Each row's default is whatever the diagram resolves without an override.
  useEffect(() => {
    const figure = wrapperRef.current?.querySelector("figure")
    if (!figure) return
    const style = getComputedStyle(figure)
    setDefaults({
      stroke: toHex(style.getPropertyValue("--tl-stroke") || "#888888"),
      axis: toHex(style.getPropertyValue("--tl-stroke") || "#888888"),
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

  const vars: Record<string, string> = {}
  for (const row of ROWS) {
    const v = current[row.key]
    if (v) vars[row.cssVar] = v
  }

  return (
    <>
      <div ref={wrapperRef} style={vars}>
        {children}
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
            // The timeline shows the lines' colour until it gets its own.
            const inherited = row.key === "axis" ? current.stroke ?? defaults.stroke : defaults[row.key]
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
      </div>
    </>
  )
}
