import { TippleCaseStudy } from "@/components/tipple-case-study";
import { VersionSwitcher } from "./version-switcher";
import { WideStudy } from "./v1-wide";
import { SideStudy } from "./v2-side";
import { NumbersStudy } from "./v3-numbers";
import { StoryStudy } from "./v4-story";
import { ShortStudy } from "./v5-short";
import { GalleryStudy } from "./v6-gallery";
import { ColumnStudy } from "./v7-column";
import { BoardsStudy } from "./v8-boards";

// Takes on the case study with the redesign's 1200px grid and type: V1 to V5, then V6 to V8 from
// the feedback on those. Visitors keep getting the live one; localhost and Vercel previews open
// on V8 and can switch.
const VERSIONS = [
  { id: "live", name: "Live", Component: TippleCaseStudy },
  { id: "1", name: "V1 Wide", Component: WideStudy },
  { id: "2", name: "V2 Side by side", Component: SideStudy },
  { id: "3", name: "V3 Numbers first", Component: NumbersStudy },
  { id: "4", name: "V4 Story", Component: StoryStudy },
  { id: "5", name: "V5 Short read", Component: ShortStudy },
  { id: "6", name: "V6 Under titles", Component: GalleryStudy },
  { id: "7", name: "V7 One column", Component: ColumnStudy },
  { id: "8", name: "V8 Boards", Component: BoardsStudy },
];
const CAN_SWITCH = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";

export function TippleStudies({ version }: { version?: string }) {
  if (!CAN_SWITCH) return <TippleCaseStudy />;
  const { id, Component } = VERSIONS.find((v) => v.id === version) ?? VERSIONS.find((v) => v.id === "8")!;
  return (
    <>
      <Component />
      <VersionSwitcher current={id} versions={VERSIONS.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}
