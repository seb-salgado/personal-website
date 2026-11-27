import type { ComponentType } from "react"
import { EngagementLoopsV1 } from "./v1"
import { EngagementLoopsV2 } from "./v2"
import { EngagementLoopsV3 } from "./v3"
import { EngagementLoopsV4 } from "./v4"
import { EngagementLoopsV5 } from "./v5"
import { EngagementLoopsV6 } from "./v6"
import { EngagementLoopsV7 } from "./v7"
import { EngagementLoopsV8 } from "./v8"
import { EngagementLoopsV9 } from "./v9"
import { EngagementLoopsV10 } from "./v10"
import { EngagementLoopsV11 } from "./v11"
import { EngagementLoopsV12 } from "./v12"
import { EngagementLoopsV13 } from "./v13"
import { EngagementLoopsV14 } from "./v14"
import { EngagementLoopsV15 } from "./v15"
import { EngagementLoopsV16 } from "./v16"
import { EngagementLoopsV17a, EngagementLoopsV17b, EngagementLoopsV17c } from "./v17"
import { EngagementLoopsV18 } from "./v18"
import { EngagementLoopsV19 } from "./v19"
import { EngagementLoopsV20 } from "./v20"

// Every iteration of the diagram is kept as its own file. New versions are added
// as copies; earlier ones are never edited or removed.
export const ENGAGEMENT_LOOP_VERSIONS: Array<{
  id: string
  note: string
  Component: ComponentType<{ className?: string }>
}> = [
  { id: "1", note: "Four rows, pill labels, days as points", Component: EngagementLoopsV1 },
  { id: "2", note: "Names above tracks, days as 24h blocks, loops chain without gaps", Component: EngagementLoopsV2 },
  { id: "3", note: "One shared timeline, colour per loop, legend below", Component: EngagementLoopsV3 },
  { id: "4", note: "v3 with days as points on ticks, everything opens on day 0, no fade, one arrowhead size", Component: EngagementLoopsV4 },
  { id: "5", note: "v4 with days numbered 1–42 (settlements on 7, 14, 21, 28, 35, 42)", Component: EngagementLoopsV5 },
  { id: "6", note: "v5 with half-ellipse loops, line arrowheads touching the dots, a tick under every day", Component: EngagementLoopsV6 },
  { id: "7", note: "v6 back to geometric brackets, with a bigger corner radius", Component: EngagementLoopsV7 },
  { id: "8", note: "v7 without the card, one tick colour, loops at 1 : 2 : 3 rhythm units above the axis", Component: EngagementLoopsV8 },
  { id: "9", note: "v8 with 1px strokes throughout, Inter in title case", Component: EngagementLoopsV9 },
  { id: "10", note: "v9 with all text at 14px in one colour, 12px legend dots", Component: EngagementLoopsV10 },
  { id: "11", note: "v10 with 1.5px loops over a 1px axis, 6px check-ins, legend markers drawn as the chart's marks", Component: EngagementLoopsV11 },
  { id: "12", note: "v11 with the legend back to plain 8px dots", Component: EngagementLoopsV12 },
  { id: "13", note: "v12 with 1.25px loops and arrowheads", Component: EngagementLoopsV13 },
  { id: "14", note: "v13 with 10px legend dots", Component: EngagementLoopsV14 },
  { id: "15", note: "v14 in Geist, 12px muted day numbers, 8px legend dots, deeper amber", Component: EngagementLoopsV15 },
  { id: "16", note: "v15 with day numbers in the main text colour", Component: EngagementLoopsV16 },
  { id: "17a", note: "v16 in Linear status colours: yellow, green, blue, indigo", Component: EngagementLoopsV17a },
  { id: "17b", note: "v16 in one hue: Linear indigo, light for short loops, deep for long", Component: EngagementLoopsV17b },
  { id: "17c", note: "v16 in Linear label colours: orange, teal, indigo, violet", Component: EngagementLoopsV17c },
  { id: "18", note: "v17a with dark-mode colours, smaller mobile arrowheads, 16px mobile side margin", Component: EngagementLoopsV18 },
  { id: "19", note: "v18 with day numbers in a tertiary text colour", Component: EngagementLoopsV19 },
  { id: "20", note: "v19 using the site's --color-fg-tertiary token", Component: EngagementLoopsV20 },
]

export { EngagementLoopsV1, EngagementLoopsV2, EngagementLoopsV3, EngagementLoopsV4, EngagementLoopsV5, EngagementLoopsV6, EngagementLoopsV7, EngagementLoopsV8, EngagementLoopsV9, EngagementLoopsV10, EngagementLoopsV11, EngagementLoopsV12, EngagementLoopsV13, EngagementLoopsV14, EngagementLoopsV15, EngagementLoopsV16, EngagementLoopsV17a, EngagementLoopsV17b, EngagementLoopsV17c, EngagementLoopsV18, EngagementLoopsV19, EngagementLoopsV20 }
