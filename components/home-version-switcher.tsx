"use client";

import { useSyncExternalStore } from "react";
import { ChevronDown } from "lucide-react";
import type { FooterReveal, StudyLayout, WorkLayout } from "./home-studies/types";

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
// 23: preview V11 combines the grid hero with full-width covers and the V21 text column.
export const HOME_VERSIONS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
] as const;
export type HomeVersion = (typeof HOME_VERSIONS)[number];

// What visitors get. The switcher only exists locally and on Vercel previews, so nothing
// in progress shows on the live site until this changes.
const LIVE_VERSION: HomeVersion = 21;
// This branch kept V1–V9. Its V10 uses the layout shipped as V21 on main.
// Keep preview numbers separate from the layout IDs used by the page and theme.
// V20–V24 were retired. Their links fall through to the latest preview.
const PREVIEWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50] as const;
type Preview = (typeof PREVIEWS)[number];
const LATEST = PREVIEWS[PREVIEWS.length - 1];
export const CAN_SWITCH =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";

// The menu, the 1200px grid and the always-light theme.
export const isOnGrid = (version: HomeVersion) => (version >= 3 && version < 17) || version === 23;
export const isIteration = (version: HomeVersion) => version >= 4 && version !== 10 && version < 17;

const STORAGE_KEY = `home-redesign-${LATEST}`;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function read(): Preview {
  if (!CAN_SWITCH) return LATEST;
  // ?v=5 wins over the saved pick, so two tabs can show two versions side by side
  const param = Number(new URLSearchParams(window.location.search).get("v"));
  const stored = param || Number(localStorage.getItem(STORAGE_KEY));
  return PREVIEWS.find((v) => v === stored) ?? LATEST;
}

function usePreview() {
  return useSyncExternalStore(subscribe, read, () => LATEST);
}

// V11–V14 share a layout so comparing typography keeps the carousel and active quote in place.
type HomeDesign = {
  version: HomeVersion;
  typeStudy?: "quote-20" | "quote-24" | "minimal";
  study?: StudyLayout;
  surfPeek?: boolean;
  typography?: "montreal";
  footer?: FooterReveal;
  work?: WorkLayout;
  sections?: "stacked";
  previews?: "hold";
  jobs?: "plain";
  button?: "rounded" | "rounded-small";
  header?: "reveal";
};
// Keep the source layouts selectable alongside their Montréal counterparts.
const montreal = { version: 23, surfPeek: true, typography: "montreal" } as const;
const designs: Partial<Record<Preview, HomeDesign>> = {
  10: { version: 21 },
  11: { version: 23 },
  12: { version: 23, typeStudy: "quote-20" },
  13: { version: 23, typeStudy: "quote-24" },
  14: { version: 23, typeStudy: "minimal" },
  // The new directions use the same light grid base, each with its own palette.
  15: { version: 23, study: 15 },
  16: { version: 23, study: 16 },
  17: { version: 23, study: 17 },
  18: { version: 23, study: 18 },
  19: { version: 23, study: 19 },
  25: { version: 23, study: 17, surfPeek: true },
  26: { ...montreal, study: 15 },
  27: { ...montreal, study: 16 },
  28: { ...montreal, study: 17 },
  29: { ...montreal, study: 19 },
  30: { ...montreal, study: 30 },
  // V30 with one footer that the page lifts off: flat black, then black water.
  31: { ...montreal, study: 30, footer: "black" },
  32: { ...montreal, study: 30, footer: "water" },
  // V31 in light gray with a square edge: the device peeking, then whole and rising with the
  // text at full screen height, then that same footer without parallax and with a device to drag.
  33: { ...montreal, study: 30, footer: "gray" },
  34: { ...montreal, study: 30, footer: "paired" },
  35: { ...montreal, study: 30, footer: "paired-still" },
  // V35 with a work section whose cover stays in place while the projects scroll: on the grid,
  // as a wide colored panel, and as a list of six projects.
  36: { ...montreal, study: 30, footer: "paired-still", work: "sticky" },
  37: { ...montreal, study: 30, footer: "paired-still", work: "stage" },
  38: { ...montreal, study: 30, footer: "paired-still", work: "index" },
  // The same idea using only the site's type and colors: next to the
  // text, between the title and the description, and next to a list of six projects.
  39: { ...montreal, study: 30, footer: "paired-still", work: "beside" },
  40: { ...montreal, study: 30, footer: "paired-still", work: "between" },
  41: { ...montreal, study: 30, footer: "paired-still", work: "list" },
  // V36 with V35's captions, then that with About and Testimonials on the center 6 columns.
  42: { ...montreal, study: 30, footer: "paired-still", work: "sticky-plain" },
  43: { ...montreal, study: 30, footer: "paired-still", work: "sticky-plain", sections: "stacked" },
  // V43 with three ways to line up and change the work section's text and cover: text at the
  // bottom edge, titles that stay, and a cover that changes sides.
  44: { ...montreal, study: 30, footer: "paired-still", work: "bottom", sections: "stacked" },
  45: { ...montreal, study: 30, footer: "paired-still", work: "titles", sections: "stacked" },
  46: { ...montreal, study: 30, footer: "paired-still", work: "sides", sections: "stacked" },
  // V44 with the text right under "Work", depth between the covers and the hero's text motion
  47: { ...montreal, study: 30, footer: "paired-still", work: "under", sections: "stacked" },
  // V47 pinned for 80% of a screen instead of 140%, so the page answers almost as soon as it pins
  48: { ...montreal, study: 30, footer: "paired-still", work: "under-short", sections: "stacked" },
  // V48 where hovering a side project for two seconds opens its video, in a player as wide as the page
  49: { ...montreal, study: 30, footer: "paired-still", work: "under-short", sections: "stacked", previews: "hold", button: "rounded" },
  // V49 with a plain experience list: one text size, nothing to open, and one image card that glides between rows.
  // The header rises in with the hero, with a smaller button
  50: { ...montreal, study: 30, footer: "paired-still", work: "under-short", sections: "stacked", previews: "hold", button: "rounded-small", header: "reveal", jobs: "plain" },
};

export function useHomeDesign(): HomeDesign {
  const preview = usePreview();
  if (!CAN_SWITCH) return { version: LIVE_VERSION };
  return designs[preview] ?? { version: HOME_VERSIONS.find(v => v === preview) ?? LIVE_VERSION };
}

export function useHomeVersion(): HomeVersion {
  return useHomeDesign().version;
}

function setPreview(next: Preview) {
  localStorage.setItem(STORAGE_KEY, String(next));
  const url = new URL(window.location.href);
  if (designs[next]?.study) {
    const footer = document.getElementById("surf")?.getBoundingClientRect();
    const compare = (designs[next].surfPeek || designs[next].study === 17) &&
      footer && footer.bottom > 0 && footer.top < window.innerHeight * 0.9;
    url.searchParams.set("v", String(next));
    url.hash = compare ? "surf" : "";
    window.history.replaceState(null, "", url);
    if (compare) requestAnimationFrame(() => document.getElementById("surf")?.scrollIntoView({ behavior: "instant" }));
    else window.scrollTo({ top: 0, behavior: "instant" });
  } else if (url.searchParams.has("v")) {
    url.searchParams.delete("v");
    if (url.hash === "#surf") url.hash = "";
    window.history.replaceState(null, "", url);
  }
  listeners.forEach((listener) => listener());
}

export function HomeVersionSwitcher() {
  const version = usePreview();
  if (!CAN_SWITCH) return null;

  return (
    // Let the last footer link scroll clear of the fixed control on small screens.
    <div className={designs[version]?.study ? undefined : "h-8 md:h-4 lg:h-0"}>
      <div
        data-surf-ignore
        className="fixed bottom-4 right-[calc(1rem+var(--scrollbar-gap,0px))] z-50 text-[var(--color-fg)]"
        style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}
      >
        <select
          aria-label="Home screen version"
          value={version}
          onChange={(event) => setPreview(PREVIEWS[event.currentTarget.selectedIndex])}
          className="h-9 w-20 cursor-pointer appearance-none rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] pl-3 pr-8 text-[0.875rem] font-[500] tabular-nums shadow-sm transition-colors hover:bg-[var(--color-surface)] pointer-coarse:h-11 pointer-coarse:text-[1rem]"
        >
          {PREVIEWS.map((v) => (
            <option key={v} value={v}>V{v}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--color-fg-muted)]" />
      </div>
    </div>
  );
}
