import type { CaseStudyCardData } from "@/lib/case-study-cards";
import type { ExperienceItem } from "@/components/job-experience-modal";
export { VisibleCover as Cover } from "@/components/case-study-card";

export { testimonials } from "@/components/testimonials";

export interface HomeProps {
  experience: ExperienceItem[];
  socials: { label: string; href: string }[];
  studies: CaseStudyCardData[];
  onStudyClick: (study: CaseStudyCardData, event: React.MouseEvent<HTMLAnchorElement>) => void;
}
