import { screens } from "@/components/screens-carousel";
import { letiCard, tippleCard, type CaseStudyCardData } from "@/lib/case-study-cards";

const screen = (caption: string) => screens.find((item) => item.caption === caption)!;

// "Leti: a voice-first conversation app" is a name and a line everywhere in these layouts.
export function splitTitle(study: CaseStudyCardData) {
  const [name, line] = study.title.split(": ");
  return { name, line: line.charAt(0).toUpperCase() + line.slice(1) };
}

// The color comes from each product's own screens.
const caseStudies = [
  { study: letiCard, tint: "#f58a63", screen: screen("Leti") },
  { study: tippleCard, tint: "#f2ab0c", screen: screen("Tipple") },
].map((item) => ({ ...item, ...splitTitle(item.study), href: `/case-studies/${item.study.slug}`, action: "Case study" }));

export const stageProjects = caseStudies;

export interface Project {
  name: string;
  line: string;
  action: string;
  href: string;
  tint: string;
  screen: (typeof screens)[number];
  study?: CaseStudyCardData;
}

const elsewhere = (name: string, line: string, action: string, tint: string): Project => {
  const item = screen(name);
  return { name, line, action, tint, screen: item, href: item.href };
};

// TODO(Seb): the lines for the last four are placeholders until he writes them.
export const allProjects: Project[] = [
  ...caseStudies,
  elsewhere("HYBRD", "Training app", "Visit site", "#d9f66f"),
  elsewhere("Padmé", "Edge AI platform", "Read on Medium", "#c9d6ff"),
  elsewhere("UI Sound Lab", "Side project", "Open", "#e4e4e1"),
  elsewhere("Shader Playground", "Side project", "Open", "#f4bfd3"),
];
