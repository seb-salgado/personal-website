"use client";

import dynamic from "next/dynamic";
import type { HomeVersion } from "@/components/home-version-switcher";
import type { HomeIterationProps } from "./shared";

type Props = HomeIterationProps & { version: HomeVersion };

const Codex = dynamic(() => import("./codex"), { ssr: false });
const V9 = dynamic<Props>(() => import("./v9"), { ssr: false });

// Each one is its own chunk: only the version on screen is downloaded, and Three.js and
// GSAP stay out of the versions that don't use them.
const iterations: Partial<Record<HomeVersion, React.ComponentType<Props>>> = {
  4: dynamic<Props>(() => import("./v4"), { ssr: false }),
  5: dynamic<Props>(() => import("./v5"), { ssr: false }),
  6: dynamic<Props>(() => import("./v6"), { ssr: false }),
  7: dynamic<Props>(() => import("./v7"), { ssr: false }),
  8: dynamic<Props>(() => import("./v8"), { ssr: false }),
  9: V9,
  11: Codex,
  12: Codex,
  13: Codex,
  14: Codex,
  15: Codex,
  16: V9,
};

export function HomeIteration(props: Props) {
  const Iteration = iterations[props.version];
  return Iteration ? <Iteration key={props.version} {...props} /> : null;
}
