import type { NextConfig } from "next";
import { existsSync } from "node:fs";

// Only offer the typeface trial on machines with the local font files.
const hasNeueMontreal =
  process.env.NODE_ENV === "development" &&
  ["Regular.woff2", "Medium.woff2", "Semibold.otf", "Italic.otf"].every((file) =>
    existsSync(`public/fonts/pp-neue-montreal/PPNeueMontreal-${file}`)
  );

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_HAS_NEUE_MONTREAL: String(hasNeueMontreal) },
  devIndicators: false,
  async redirects() {
    return [
      // The case study was renamed from "Voiced" to "Leti"; keep old links working.
      {
        source: "/case-studies/voiced",
        destination: "/case-studies/leti",
        permanent: true,
      },
      // The Tempest case study was removed; send old links to the index.
      {
        source: "/case-studies/tempest-browser-privacy-panel",
        destination: "/case-studies",
        permanent: false,
      },
      {
        source: "/work/tempest-privacy-panel",
        destination: "/case-studies",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
