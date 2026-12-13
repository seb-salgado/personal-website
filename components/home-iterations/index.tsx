"use client";

import dynamic from "next/dynamic";
import type { HomeVersion } from "@/components/home-version-switcher";
import type { HomeIterationProps } from "./shared";

// Each one is its own chunk: only the version on screen is downloaded, and Three.js and
// GSAP stay out of the versions that don't use them.
const iterations: Partial<Record<HomeVersion, React.ComponentType<HomeIterationProps>>> = {
  4: dynamic(() => import("./v4"), { ssr: false }),
  5: dynamic(() => import("./v5"), { ssr: false }),
  6: dynamic(() => import("./v6"), { ssr: false }),
  7: dynamic(() => import("./v7"), { ssr: false }),
  8: dynamic(() => import("./v8"), { ssr: false }),
  9: dynamic(() => import("./v9"), { ssr: false }),
};

export function HomeIteration({ version, ...props }: HomeIterationProps & { version: HomeVersion }) {
  const Iteration = iterations[version];
  return Iteration ? <Iteration key={version} {...props} /> : null;
}
