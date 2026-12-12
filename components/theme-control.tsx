"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { readHomeVersion, useHomeVersion } from "@/components/home-version-switcher";

// The light/dark toggle, on every page. Version 3 has none and follows the system, so a
// theme picked earlier is dropped there: nothing on screen could change it back.
export function ThemeControl() {
  const [version] = useHomeVersion();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    // Read directly: while hydrating, `version` is still the default rather than the pick
    if (readHomeVersion() === 3 && theme && theme !== "system") setTheme("system");
  }, [version, theme, setTheme]);

  if (version === 3) return null;

  return (
    <div className="fixed top-4 right-[calc(1rem+var(--scrollbar-gap,0px))] z-50" data-surf-ignore>
      <AnimatedThemeToggler className="text-[var(--color-fg)]" />
    </div>
  );
}
