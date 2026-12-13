"use client";

import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { isOnGrid, useHomeVersion } from "@/components/home-version-switcher";

// The light/dark toggle, on every page. On the grid there is none: home is always light.
export function ThemeControl() {
  const [version] = useHomeVersion();
  if (isOnGrid(version)) return null;

  return (
    <div className="fixed top-4 right-[calc(1rem+var(--scrollbar-gap,0px))] z-50" data-surf-ignore>
      <AnimatedThemeToggler className="text-[var(--color-fg)]" />
    </div>
  );
}
