"use client";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { isOnGrid, useHomeVersion } from "@/components/home-version-switcher";

// On the grid, home is always light. Forcing it, rather than saving it as the visitor's choice, has
// it in place before the first paint and leaves the theme picked in the other versions alone.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [version] = useHomeVersion();
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      forcedTheme={isOnGrid(version) ? "light" : undefined}
    >
      {children}
    </NextThemesProvider>
  );
}
