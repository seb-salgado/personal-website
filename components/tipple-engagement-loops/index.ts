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
import { EngagementLoopsV21 } from "./v21"
import { EngagementLoopsV22a, EngagementLoopsV22b, EngagementLoopsV22c } from "./v22"
import { EngagementLoopsV23a, EngagementLoopsV23b, EngagementLoopsV23c } from "./v23"
import { EngagementLoopsV24 } from "./v24"
import { EngagementLoopsV25 } from "./v25"
import { EngagementLoopsV26 } from "./v26"
import { EngagementLoopsV27 } from "./v27"
import { EngagementLoopsV28 } from "./v28"
import { EngagementLoopsV29 } from "./v29"
import { EngagementLoopsV30 } from "./v30"
import { EngagementLoopsV31 } from "./v31"
import { EngagementLoopsV32 } from "./v32"
import { EngagementLoopsV33 } from "./v33"
import { EngagementLoopsV34 } from "./v34"
import { EngagementLoopsV35 } from "./v35"
import { EngagementLoopsV36 } from "./v36"
import { EngagementLoopsV37 } from "./v37"
import { EngagementLoopsV38 } from "./v38"
import { EngagementLoopsV39 } from "./v39"
import { EngagementLoopsV40 } from "./v40"
import { EngagementLoopsV41 } from "./v41"
import { EngagementLoopsV42 } from "./v42"
import { EngagementLoopsV43 } from "./v43"
import { EngagementLoopsV44 } from "./v44"
import { EngagementLoopsV45 } from "./v45"
import { EngagementLoopsV46 } from "./v46"
import { EngagementLoopsV47 } from "./v47"
import { EngagementLoopsV48 } from "./v48"
import { EngagementLoopsV49 } from "./v49"
import { EngagementLoopsV50 } from "./v50"
import { EngagementLoopsV51 } from "./v51"
import { EngagementLoopsV52 } from "./v52"
import { EngagementLoopsV53 } from "./v53"
import { EngagementLoopsV54 } from "./v54"
import { EngagementLoopsV55 } from "./v55"
import { EngagementLoopsV56 } from "./v56"
import { EngagementLoopsV57 } from "./v57"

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
  { id: "21", note: "v20 without the legend: names sit next to their strokes", Component: EngagementLoopsV21 },
  { id: "22a", note: "Arc-diagram direction: semicircles, one line colour, accent dot on day 1", Component: EngagementLoopsV22a },
  { id: "22b", note: "Arc-diagram direction: full loops, solid above the axis and dotted below", Component: EngagementLoopsV22b },
  { id: "22c", note: "Arc-diagram direction: colour, first occurrence solid, repeats dotted", Component: EngagementLoopsV22c },
  { id: "23a", note: "22a with Daily Check-in read first, naming the axis from its left end", Component: EngagementLoopsV23a },
  { id: "23b", note: "22b with Daily Check-in read first, naming the axis from its left end", Component: EngagementLoopsV23b },
  { id: "23c", note: "22c with Daily Check-in read first, naming the axis from its left end", Component: EngagementLoopsV23c },
  { id: "24", note: "Linear-style flowchart: pills out to calendar cards and back, loops nested", Component: EngagementLoopsV24 },
  { id: "25", note: "v20 with circular strokes: half circles, the plan a half ellipse", Component: EngagementLoopsV25 },
  { id: "26", note: "22a with Daily Check-in named above the day-1 check-in, like the other names", Component: EngagementLoopsV26 },
  { id: "27", note: "v26 with every line and dot in one solid, subtler grey; no accent dot", Component: EngagementLoopsV27 },
  { id: "28", note: "v27 with colours you can tune from the picker (bottom-left)", Component: EngagementLoopsV28 },
  { id: "29", note: "v28 with taller intentions: a straight leg under each half circle", Component: EngagementLoopsV29 },
  { id: "30", note: "v29 with the straight leg on every loop, weeks and plan too", Component: EngagementLoopsV30 },
  { id: "31", note: "v30 with the horizontal timeline colour tunable on its own", Component: EngagementLoopsV31 },
  { id: "32", note: "v31 with every dashed week line the same height, up to the weekly arcs' top", Component: EngagementLoopsV32 },
  { id: "33", note: "v32 with every dashed week line as tall as v31's day-21 line", Component: EngagementLoopsV33 },
  { id: "34", note: "v33 with dashed lines at day 1 and day 42 too", Component: EngagementLoopsV34 },
  { id: "35", note: "v34 with the dashed lines rising to the top of the 6-Week Plan name", Component: EngagementLoopsV35 },
  { id: "36", note: "v35 with Daily Check-in left-aligned to day 1 instead of centred on it", Component: EngagementLoopsV36 },
  { id: "37", note: "v36 with the colours picked in the panel as its defaults", Component: EngagementLoopsV37 },
  { id: "38", note: "v37 with each name's own mark drawn in the name's colour", Component: EngagementLoopsV38 },
  { id: "39", note: "v38 with Daily Check-in below the axis on an L-shaped leader; Intention back in week 1", Component: EngagementLoopsV39 },
  { id: "40", note: "v39 with the highlights spread apart (weeks 1, 2, 3, plan) and a straight pin for Daily Check-in", Component: EngagementLoopsV40 },
  { id: "41", note: "v40 without the dashed week lines; Daily Check-in's pin is dashed instead", Component: EngagementLoopsV41 },
  { id: "42", note: "v41 highlighting one moment, day 11: its check-in, intention, week and the plan, names in one column", Component: EngagementLoopsV42 },
  { id: "43", note: "New approach from the wireframe: nested circles on a time arrow, name above and length below in each band", Component: EngagementLoopsV43 },
  { id: "44", note: "v43 with the circles flattened into half-height ellipses", Component: EngagementLoopsV44 },
  { id: "45", note: "v43 capped at 560px wide and centred, every name on one line", Component: EngagementLoopsV45 },
  { id: "46", note: "v45 with every name on one baseline (wrapping together when tight) and dashed rings", Component: EngagementLoopsV46 },
  { id: "47", note: "v46 with an equal 12px gap from the arrow to the names above and the lengths below", Component: EngagementLoopsV47 },
  { id: "48", note: "v47 with ellipses whose height you set from the Shape slider (bottom-left)", Component: EngagementLoopsV48 },
  { id: "49", note: "v48 at up to 792px wide", Component: EngagementLoopsV49 },
  { id: "50", note: "v49 with semibold names and a tick mark on the arrow under each name", Component: EngagementLoopsV50 },
  { id: "51", note: "v50 with 16px between the arrow and the labels either side", Component: EngagementLoopsV51 },
  { id: "52", note: "v51 with the panel picks as defaults: grey rings, dark arrow and names, 56% tall ellipses", Component: EngagementLoopsV52 },
  { id: "53", note: "v52 with the arrow running 24px past the largest ellipse", Component: EngagementLoopsV53 },
  { id: "54", note: "v53 with the arrow running 16px past the largest ellipse on mobile", Component: EngagementLoopsV54 },
  { id: "55", note: "v54 with perfect circles on mobile", Component: EngagementLoopsV55 },
  { id: "56", note: "v55 with 50% tall ellipses on desktop, circles on mobile", Component: EngagementLoopsV56 },
  { id: "57", note: "v56 with 65% tall ellipses on desktop, circles on mobile", Component: EngagementLoopsV57 },
]

export { EngagementLoopsV1, EngagementLoopsV2, EngagementLoopsV3, EngagementLoopsV4, EngagementLoopsV5, EngagementLoopsV6, EngagementLoopsV7, EngagementLoopsV8, EngagementLoopsV9, EngagementLoopsV10, EngagementLoopsV11, EngagementLoopsV12, EngagementLoopsV13, EngagementLoopsV14, EngagementLoopsV15, EngagementLoopsV16, EngagementLoopsV17a, EngagementLoopsV17b, EngagementLoopsV17c, EngagementLoopsV18, EngagementLoopsV19, EngagementLoopsV20, EngagementLoopsV21, EngagementLoopsV22a, EngagementLoopsV22b, EngagementLoopsV22c, EngagementLoopsV23a, EngagementLoopsV23b, EngagementLoopsV23c, EngagementLoopsV24, EngagementLoopsV25, EngagementLoopsV26, EngagementLoopsV27, EngagementLoopsV28, EngagementLoopsV29, EngagementLoopsV30, EngagementLoopsV31, EngagementLoopsV32, EngagementLoopsV33, EngagementLoopsV34, EngagementLoopsV35, EngagementLoopsV36, EngagementLoopsV37, EngagementLoopsV38, EngagementLoopsV39, EngagementLoopsV40, EngagementLoopsV41, EngagementLoopsV42, EngagementLoopsV43, EngagementLoopsV44, EngagementLoopsV45, EngagementLoopsV46, EngagementLoopsV47, EngagementLoopsV48, EngagementLoopsV49, EngagementLoopsV50, EngagementLoopsV51, EngagementLoopsV52, EngagementLoopsV53, EngagementLoopsV54, EngagementLoopsV55, EngagementLoopsV56, EngagementLoopsV57 }
