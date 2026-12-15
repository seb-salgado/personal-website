import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeControl } from "@/components/theme-control";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const umamiWebsiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

export const viewport: Viewport = {
  themeColor: process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview"
    ? "#ffffff"
    : [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#111213" },
      ],
};

export const metadata: Metadata = {
  title: "Sebastião Salgado",
  description: "Founding Product Designer",
  icons: {
    icon: [
      { url: "/favicon-light.svg", media: "(prefers-color-scheme: light)" },
      { url: "/favicon-dark.svg", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geist.variable} font-sans antialiased`}
        style={{
          fontFamily: "var(--font-geist), system-ui, sans-serif",
          backgroundColor: "var(--color-bg)",
        }}
      >
        <ThemeProvider>
          {children}
          <ThemeControl />
        </ThemeProvider>
        {umamiWebsiteId && (
          // Umami analytics (cookieless), loaded and sent through this domain (/u) so
          // ad blockers don't drop it: see next.config.ts and app/u/api/send/route.ts.
          // data-domains limits counting to the live site, so localhost and Vercel
          // previews never show up in stats.
          <Script
            src="/u/script.js"
            data-host-url="/u"
            data-website-id={umamiWebsiteId}
            data-domains="sebsalgado.com,www.sebsalgado.com"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
