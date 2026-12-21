import { screens, type Screen } from "@/components/screens-carousel";
import { caseStudyCards, type CaseStudyCardData } from "@/lib/case-study-cards";

export interface Project {
  name: string;
  kind: string;
  href: string;
  study?: CaseStudyCardData;
  screen?: Screen;
}

const elsewhere = (name: string, kind: string): Project => {
  const screen = screens.find(({ caption }) => caption === name)!;
  return { name, kind, href: screen.href, screen };
};

export const projects: Project[] = [
  ...caseStudyCards.map((study) => ({
    name: study.title.split(":")[0],
    kind: "Case study",
    href: `/case-studies/${study.slug}`,
    study,
  })),
  elsewhere("HYBRD", "Website"),
  elsewhere("Padmé", "Article"),
  elsewhere("UI Sound Lab", "Side project"),
  elsewhere("Shader Playground", "Side project"),
];
