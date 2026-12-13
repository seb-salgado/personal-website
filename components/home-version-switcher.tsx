"use client";

import { useMotionPreference } from "@/hooks/use-motion-preference";
import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import { motion } from "motion/react";

const ORIGINALS = [1, 2, 3] as const;
const DESIGNS = [4, 5, 6, 7, 8] as const;
export type Design = (typeof DESIGNS)[number];
export type HomeVersion = (typeof ORIGINALS)[number] | Design;

// Production keeps the original homepage. Preview links select a design
// independently of the visitor's last selection, e.g. /?v=5#work.
const CAN_SWITCH =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";
const DEFAULT_VERSION: HomeVersion = CAN_SWITCH ? 4 : 1;
const STORAGE_KEY = "home-version-8";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function read(): HomeVersion {
  if (!CAN_SWITCH) return DEFAULT_VERSION;
  const query = new URLSearchParams(location.search);
  const value = Number(query.get("v") ?? localStorage.getItem(STORAGE_KEY));
  return [...ORIGINALS, ...DESIGNS].find(v => v === value) ?? DEFAULT_VERSION;
}

export function useHomeVersion() {
  const version = useSyncExternalStore(subscribe, read, () => DEFAULT_VERSION);
  const setVersion = useCallback((next: HomeVersion) => {
    const url = new URL(location.href);
    url.searchParams.set("v", String(next));
    // Stay in the same part of the portfolio while comparing layouts.
    const current = ["testimonials", "experience"].find(id =>
      (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.4
    );
    url.hash = next >= 4 ? current ?? "work" : "";
    history.replaceState(null, "", url);
    localStorage.setItem(STORAGE_KEY, String(next));
    listeners.forEach(listener => listener());
  }, []);
  return [version, setVersion] as const;
}

interface HomeVersionSwitcherProps {
  version: HomeVersion;
  onChange: (version: HomeVersion) => void;
}

export function HomeVersionSwitcher({ version, onChange }: HomeVersionSwitcherProps) {
  const reduced = useMotionPreference();
  const clean = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(location.search).has("clean"),
    () => false,
  );
  useLayoutEffect(() => {
    if (!CAN_SWITCH || !location.hash) return;
    const section = document.getElementById(location.hash.slice(1));
    section?.scrollIntoView({ behavior: "instant" });
  }, [version]);

  if (!CAN_SWITCH || clean) return null;
  const versions = version < 4 ? [...ORIGINALS, ...DESIGNS] : DESIGNS;
  return (
    <div
      role="group"
      aria-label="Home screen version"
      data-surf-ignore
      className="fixed bottom-4 right-[calc(1rem+var(--scrollbar-gap,0px))] z-50 flex max-w-[calc(100%-2rem)] rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-0.5 shadow-sm"
    >
      {versions.map(v => (
        <button
          key={v}
          type="button"
          aria-label={`Version ${v}`}
          aria-pressed={v === version}
          onClick={() => onChange(v)}
          className="relative h-9 w-11 min-w-0 cursor-pointer text-[16px] text-[var(--color-fg-muted)] aria-pressed:font-semibold aria-pressed:text-[var(--color-fg)] pointer-coarse:h-11"
        >
          {v === version && (
            <motion.span
              layoutId="home-version"
              className="absolute inset-0 rounded-[9px] bg-[var(--color-surface)]"
              transition={{ duration: reduced ? 0 : 0.22, ease: [0.23, 1, 0.32, 1] }}
            />
          )}
          <span className="relative tabular-nums">V{v}</span>
        </button>
      ))}
    </div>
  );
}
