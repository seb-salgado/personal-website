export type CaseStudySection =
  | { type: "text"; heading: string; content: string }
  | { type: "image"; src?: string; alt: string; width: number; height: number; caption?: string }
  | {
      type: "image-grid";
      items: Array<{ src?: string; alt: string; caption: string }>;
    };

export interface CaseStudy {
  slug: string;
  title: string;
  client: string;
  product: string;
  platform: string;
  year: string;
  readTime: string;
  description: string;
  coverImage?: string;
  coverVideo?: string;
  available: boolean;
  sections: CaseStudySection[];
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "tipple",
    title: "Tipple",
    client: "Sounding",
    product: "Tipple",
    platform: "iOS",
    year: "2026",
    readTime: "8 min read",
    description:
      "Tipple helps people build healthier drinking habits without having to give up alcohol entirely.",
    coverImage: "/assets/tipple/cover.jpg",
    available: true,
    sections: [],
  },
  {
    slug: "leti",
    title: "Leti: a voice-first conversation app",
    client: "Sounding",
    product: "Leti",
    platform: "iOS",
    year: "2025",
    readTime: "4 min read",
    description:
      "Owning product design end to end, from system prompt to shipped App Store product.",
    coverVideo: "https://res.cloudinary.com/dcewfztrv/video/upload/v1784398182/voiced-voice-mode-chat_upbhjc.mp4",
    available: true,
    sections: [],
  },
];
