import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    return [
      // Umami's tracker served from this domain, so ad blockers that block umami.is don't
      // stop it. Its events go to app/u/api/send/route.ts.
      { source: "/u/script.js", destination: "https://cloud.umami.is/script.js" },
    ];
  },
  async redirects() {
    return [
      // The case study was renamed from "Voiced" to "Leti"; keep old links working.
      {
        source: "/case-studies/voiced",
        destination: "/case-studies/leti",
        permanent: true,
      },
      // The case studies index and the Tempest case study were removed; the home page
      // has the case study cards.
      ...["/case-studies", "/case-studies/tempest-browser-privacy-panel", "/work/tempest-privacy-panel"].map((source) => ({
        source,
        destination: "/",
        permanent: false,
      })),
    ];
  },
};

export default nextConfig;
