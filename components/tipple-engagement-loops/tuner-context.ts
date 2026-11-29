"use client"

import { createContext, useContext } from "react"

// Live values from the dev preview's tuning panel (app/preview/engagement-loops).
// Versions that read a value fall back to their own default outside the preview.
export type LoopsTuning = {
  // Ellipse height as a share of its width: 1 is a circle (v48 and later).
  ellipseRatio?: number
}

export const LoopsTuningContext = createContext<LoopsTuning>({})

export function useLoopsTuning() {
  return useContext(LoopsTuningContext)
}
