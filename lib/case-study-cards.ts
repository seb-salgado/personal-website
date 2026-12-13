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

export const tippleCard: CaseStudyCardData = {
  slug: "tipple",
  title: "Tipple: a gamified app for drinking less",
  description:
    "Designing the engagement loops and rewards behind a healthier relationship with alcohol.",
  coverVideo: "https://res.cloudinary.com/dcewfztrv/video/upload/v1797201224/cover-f6f7f6-2x_nm1xvm.mp4",
  available: true,
};

export const letiCard: CaseStudyCardData = {
  slug: "leti",
  title: "Leti: a voice-first conversation app",
  description:
    "Owning product design end to end, from system prompt to shipped App Store product.",
  coverVideo: "https://res.cloudinary.com/dcewfztrv/video/upload/v1784398182/voiced-voice-mode-chat_upbhjc.mp4",
  available: true,
};

export const caseStudyCards: CaseStudyCardData[] = [tippleCard, letiCard];
