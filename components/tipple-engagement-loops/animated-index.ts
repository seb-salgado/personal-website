import type { ComponentType } from "react"
import { EngagementLoopsAnimatedA1 } from "./animated-a1"
import { EngagementLoopsAnimatedA2 } from "./animated-a2"
import { EngagementLoopsAnimatedA3 } from "./animated-a3"
import { EngagementLoopsAnimatedA4 } from "./animated-a4"
import { EngagementLoopsAnimatedA5 } from "./animated-a5"
import { EngagementLoopsAnimatedA6 } from "./animated-a6"
import { EngagementLoopsAnimatedA7 } from "./animated-a7"
import { EngagementLoopsAnimatedA8 } from "./animated-a8"
import { EngagementLoopsAnimatedA9 } from "./animated-a9"
import { EngagementLoopsAnimatedA10 } from "./animated-a10"
import { EngagementLoopsAnimatedA11 } from "./animated-a11"
import { EngagementLoopsAnimatedA12 } from "./animated-a12"
import { EngagementLoopsAnimatedA13 } from "./animated-a13"
import { EngagementLoopsAnimatedA14 } from "./animated-a14"

// Every animated iteration of the diagram (built on static v57) is its own file.
// New versions are added as copies; earlier ones are never edited or removed.
export const ENGAGEMENT_LOOP_ANIMATIONS: Array<{
  id: string
  note: string
  Component: ComponentType<{ className?: string }>
}> = [
  { id: "A1", note: "A beam of light loops each ring clockwise; laps of 2s, 4s, 14s and 84s", Component: EngagementLoopsAnimatedA1 },
  { id: "A2", note: "A1 with thicker, solid beams and no fade", Component: EngagementLoopsAnimatedA2 },
  { id: "A3", note: "A2 with a triangle arrowhead leading each beam", Component: EngagementLoopsAnimatedA3 },
  { id: "A4", note: "A3 with just the triangle arrowhead, no stroke", Component: EngagementLoopsAnimatedA4 },
  { id: "A5", note: "A4 with a line arrowhead, the timeline's own chevron, instead of the triangle", Component: EngagementLoopsAnimatedA5 },
  { id: "A6", note: "A4 at half speed: laps of 4s, 8s, 28s and 168s", Component: EngagementLoopsAnimatedA6 },
  { id: "A7", note: "A6 with the arrowheads no longer clipped at the figure's edges", Component: EngagementLoopsAnimatedA7 },
  { id: "A8", note: "A7 with \"Check-in\" in place of \"Daily Check-in\"", Component: EngagementLoopsAnimatedA8 },
  { id: "A9", note: "A8 with the timeline ending in the loops' filled triangle", Component: EngagementLoopsAnimatedA9 },
  { id: "A10", note: "A9 with the timeline running 16px past the largest ellipse on every screen", Component: EngagementLoopsAnimatedA10 },
  { id: "A11", note: "A10 with square tick ends, the timeline over the loops, and dashes centred where the loops cross it", Component: EngagementLoopsAnimatedA11 },
  { id: "A12", note: "A11 with 8px ticks, twice the length of a dash", Component: EngagementLoopsAnimatedA12 },
  { id: "A13", note: "A12 without the tick marks", Component: EngagementLoopsAnimatedA13 },
  { id: "A14", note: "A13 with 12px between the timeline and the labels either side", Component: EngagementLoopsAnimatedA14 },
]
