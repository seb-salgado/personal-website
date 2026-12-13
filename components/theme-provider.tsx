"use client";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useHomeVersion } from "@/components/home-version-switcher";

// The centered homepage designs are always light. Forcing it, rather than saving it as the visitor's choice, has
// it in place before the first paint and leaves the theme picked in versions 1 and 2 alone.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [version] = useHomeVersion();
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      forcedTheme={version >= 3 ? "light" : undefined}
    >
      {children}
    </NextThemesProvider>
  );
}
