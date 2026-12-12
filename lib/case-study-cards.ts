// The public, card-level fields of each case study. Kept apart from
// case-studies-data.ts because the homepage is a client component: importing that
// file there would ship the password-protected copy in the public bundle.

export interface CaseStudyCardData {
  slug: string;
  title: string;
  description: string;
  coverImage?: string;
  coverVideo?: string;
  available: boolean;
}

export const letiCard: CaseStudyCardData = {
  slug: "leti",
  title: "Leti: a voice-first conversation app",
  description:
    "Owning product design end to end, from system prompt to shipped App Store product.",
  coverVideo: "https://res.cloudinary.com/dcewfztrv/video/upload/v1784398182/voiced-voice-mode-chat_upbhjc.mp4",
  available: true,
};

export const tempestCard: CaseStudyCardData = {
  slug: "tempest-browser-privacy-panel",
  title: "Tempest Browser Privacy Panel",
  description:
    "A privacy-focused browser experience for balancing tracking protection and usability.",
  coverImage: "/assets/tempest/hero.jpg",
  available: true,
};

export const caseStudyCards: CaseStudyCardData[] = [letiCard, tempestCard];
