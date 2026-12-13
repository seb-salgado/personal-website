"use client";

import { Designs, type Design } from "@/components/home/designs";
import type { HomeVersion } from "@/components/home-version-switcher";
import { caseStudyCards } from "@/lib/case-study-cards";
import { experience, socials } from "@/lib/home-content";
import { useCaseStudyGate, type HomeIterationProps } from "./shared";

const studies = caseStudyCards.filter((study) => study.available);

// Codex's five designs (components/home). Their shared type styles are in globals.css,
// under [data-design].
export default function Codex({ version, onModalStateChange }: HomeIterationProps & { version: HomeVersion }) {
  const { onCardClick, modal } = useCaseStudyGate(onModalStateChange);
  return (
    <div className="pb-24">
      <Designs design={version as Design} studies={studies} onStudyClick={onCardClick} experience={experience} socials={socials} />
      {modal}
    </div>
  );
}
