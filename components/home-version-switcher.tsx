"use client";

import { useCallback, useSyncExternalStore } from "react";
import { ChevronDown } from "lucide-react";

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
// 16: version 9 with PP Neue Montreal, more space and a static experience list
// 17: the short-term one to ship. The live page in PP Neue Montreal, with the screens carousel
//     instead of the video and password row, the case study cards below it, and
//     a static experience list
// 18: version 17 with text one size up, medium instead of semi-bold, and covers that zoom
//     on hover instead of the moving highlight
// 19–22: version 18 with small section titles (components/section-title.tsx): above the
//     section, in the left margin, version 19 in 13px capitals with left-aligned testimonials
//     and a bit more space between sections, and with a line
export const hasNeueMontreal = process.env.NEXT_PUBLIC_HAS_NEUE_MONTREAL === "true";
export const HOME_VERSIONS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
  ...(hasNeueMontreal ? [16] as const : []),
  17, 18, 19, 20, 21, 22,
] as const;
export type HomeVersion = (typeof HOME_VERSIONS)[number];

// What visitors get. The switcher only exists locally and on Vercel previews, so nothing
// in progress shows on the live site until this changes.
const LIVE_VERSION: HomeVersion = 1;
// The one being worked on, and what the switcher starts on
const CURRENT_VERSION: HomeVersion = 21;
export const CAN_SWITCH =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";
const DEFAULT_VERSION = CAN_SWITCH ? CURRENT_VERSION : LIVE_VERSION;

// The menu, the 1200px grid and the always-light theme. Versions 1, 2 and 17 and up keep the live
// site's narrow column and its light/dark toggle.
export const isOnGrid = (version: HomeVersion) => version >= 3 && version < 17;
export const isIteration = (version: HomeVersion) => version >= 4 && version !== 10 && version < 17;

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
  if (!CAN_SWITCH) return null;

  return (
    // Let the last footer link scroll clear of the fixed control on small screens.
    <div className="h-8 md:h-4 lg:h-0">
      <div
        data-surf-ignore
        className="fixed bottom-4 right-[calc(1rem+var(--scrollbar-gap,0px))] z-50 text-[var(--color-fg)]"
        style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}
      >
        <select
          aria-label="Home screen version"
          value={version}
          onChange={(event) => onChange(HOME_VERSIONS[event.currentTarget.selectedIndex])}
          className="h-9 w-20 cursor-pointer appearance-none rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] pl-3 pr-8 text-[0.875rem] font-[500] tabular-nums shadow-sm transition-colors hover:bg-[var(--color-surface)] pointer-coarse:h-11 pointer-coarse:text-[1rem]"
        >
          {HOME_VERSIONS.map((v) => (
            <option key={v} value={v}>V{v}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--color-fg-muted)]" />
      </div>
    </div>
  );
}
