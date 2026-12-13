"use client";

import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { useHomeVersion } from "@/components/home-version-switcher";

// The light/dark toggle, on every page. From version 3 on there is none: home is always light.
export function ThemeControl() {
  const [version] = useHomeVersion();
  if (version >= 3) return null;

  return (
    <div className="fixed top-4 right-[calc(1rem+var(--scrollbar-gap,0px))] z-50" data-surf-ignore>
      <AnimatedThemeToggler className="text-[var(--color-fg)]" />
    </div>
  );
}
