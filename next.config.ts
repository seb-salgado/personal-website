import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
