import { letiCard, tippleCard, type CaseStudyCardData } from "@/lib/case-study-cards";

export type CaseStudySection =
  | { type: "text"; heading: string; content: string }
  | { type: "image"; src?: string; alt: string; width: number; height: number; caption?: string }
  | {
      type: "image-grid";
      items: Array<{ src?: string; alt: string; caption: string }>;
    };

export interface CaseStudy extends CaseStudyCardData {
  client: string;
  product: string;
  platform: string;
  year: string;
  readTime: string;
  sections: CaseStudySection[];
}

export const caseStudies: CaseStudy[] = [
  {
    ...tippleCard,
    client: "Sounding",
    product: "Tipple",
    platform: "iOS",
    year: "2026",
    readTime: "8 min read",
    sections: [],
  },
  {
    ...letiCard,
    client: "Sounding",
    product: "Leti",
    platform: "iOS",
    year: "2025",
    readTime: "4 min read",
    sections: [],
  },
];
