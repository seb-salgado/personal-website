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
import { EngagementLoopsAnimatedA15 } from "./animated-a15"
import { EngagementLoopsAnimatedA16 } from "./animated-a16"
import { EngagementLoopsAnimatedA17 } from "./animated-a17"
import { EngagementLoopsAnimatedA18 } from "./animated-a18"
import { EngagementLoopsAnimatedA19 } from "./animated-a19"
import { EngagementLoopsAnimatedA20 } from "./animated-a20"
import { EngagementLoopsAnimatedA21 } from "./animated-a21"
import { EngagementLoopsAnimatedA22 } from "./animated-a22"
import { EngagementLoopsAnimatedA23 } from "./animated-a23"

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
  { id: "A15", note: "A14 with a day strip: the current day fills over the day and stays at the left as the strip slides", Component: EngagementLoopsAnimatedA15 },
  { id: "A16", note: "A15 with the strip still: the fill moves from day to day and the strip scrolls only at its edge", Component: EngagementLoopsAnimatedA16 },
  { id: "A17", note: "A15 with the current day kept in the middle of the strip as it slides", Component: EngagementLoopsAnimatedA17 },
  { id: "A18", note: "Day control as a dash track: one dash per day; the current day opens into its label", Component: EngagementLoopsAnimatedA18 },
  { id: "A19", note: "Day control as a counter wheel: \"Day\" once, numbers on a short wheel fading to the right", Component: EngagementLoopsAnimatedA19 },
  { id: "A20", note: "Day control as stroke-only \"Day n\" pills; the current one fills a little across the day", Component: EngagementLoopsAnimatedA20 },
  { id: "A21", note: "Quieter A20: plain \"Day n\" text, only the current day in a stroke-only pill that fills a little", Component: EngagementLoopsAnimatedA21 },
  { id: "A22", note: "A21 with a subtler pill, exactly 42 days, and the current day centred except near the ends", Component: EngagementLoopsAnimatedA22 },
  { id: "A23", note: "A22 with a fainter pill fill (4% instead of 8%)", Component: EngagementLoopsAnimatedA23 },
]
