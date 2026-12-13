import type { NextConfig } from "next";
import { existsSync } from "node:fs";

// Only offer the typeface trial on machines with both local font files.
const hasNeueMontreal =
  process.env.NODE_ENV === "development" &&
  ["Regular", "Semibold"].every((weight) =>
    existsSync(`public/fonts/pp-neue-montreal/PPNeueMontreal-${weight}.otf`)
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
    ];
  },
};

export default nextConfig;
