"use client";

import { useCallback, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";

// 1: showreel video, original spacing
// 2: screens carousel, 80px between sections
// 3: menu, 1200px grid, centered bio at 90% of the viewport, bigger carousel, horizontal
//    work cards, 128px between sections (80px on mobile), text one size up,
//    plain experience list, always light with no theme toggle
// 4–8: five takes on everything below version 3's carousel (components/home-iterations)
// 9: version 3 with section titles in the left 3 columns and their content in the other 9,
//    experience as rows that open in place, three testimonials side by side, and semi-bold
//    where the others are medium
// 10: version 3 with the experience list on 4 columns instead of 6
// 11–15: Codex's five takes on everything below version 3's carousel (components/home)
export const HOME_VERSIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] as const;
export type HomeVersion = (typeof HOME_VERSIONS)[number];

// What visitors get. The switcher only exists locally and on Vercel previews, so nothing
// in progress shows on the live site until this changes.
const LIVE_VERSION: HomeVersion = 1;
// The one being worked on, and what the switcher starts on
const CURRENT_VERSION: HomeVersion = 9;
const CAN_SWITCH =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";
const DEFAULT_VERSION = CAN_SWITCH ? CURRENT_VERSION : LIVE_VERSION;

export const isIteration = (version: HomeVersion) => version >= 4 && version !== 10;

// Named after the number of versions, so adding one shows the current version instead of the
// last pick
const STORAGE_KEY = `home-version-${HOME_VERSIONS.length}`;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function read(): HomeVersion {
  if (!CAN_SWITCH) return LIVE_VERSION;
  // ?v=5 wins over the saved pick, so two tabs can show two versions side by side
  const param = Number(new URLSearchParams(window.location.search).get("v"));
  const stored = param || Number(localStorage.getItem(STORAGE_KEY));
  return HOME_VERSIONS.find((v) => v === stored) ?? DEFAULT_VERSION;
}

export function useHomeVersion() {
  const version = useSyncExternalStore(subscribe, read, () => DEFAULT_VERSION);
  const setVersion = useCallback((next: HomeVersion) => {
    localStorage.setItem(STORAGE_KEY, String(next));
    if (new URLSearchParams(window.location.search).has("v")) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    listeners.forEach((listener) => listener());
  }, []);
  return [version, setVersion] as const;
}

interface HomeVersionSwitcherProps {
  version: HomeVersion;
  onChange: (version: HomeVersion) => void;
}

export function HomeVersionSwitcher({ version, onChange }: HomeVersionSwitcherProps) {
  const prefersReducedMotion = useReducedMotion();
  if (!CAN_SWITCH) return null;

  return (
    <div
      role="group"
      aria-label="Home screen version"
      className="fixed bottom-4 right-[calc(1rem+var(--scrollbar-gap,0px))] z-50 flex max-w-[calc(100%-2rem)] flex-wrap justify-end rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] p-0.5 shadow-sm"
    >
      {HOME_VERSIONS.map((v) => (
        <button
          key={v}
          type="button"
          aria-label={`Version ${v}`}
          aria-pressed={v === version}
          onClick={() => onChange(v)}
          className="relative h-7 min-w-9 cursor-pointer px-2.5 text-[0.875rem] font-[500] text-[var(--color-fg-muted)] transition-[color,scale] duration-150 active:scale-[0.97] aria-pressed:text-[var(--color-fg)]"
        >
          {v === version && (
            <motion.span
              layoutId="home-version"
              className="absolute inset-0 bg-[var(--color-surface)]"
              style={{ borderRadius: 7 }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            />
          )}
          <span className="relative tabular-nums">V{v}</span>
        </button>
      ))}
    </div>
  );
}
