import { useEffect, useRef } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import type { CaseStudyCardData } from "@/lib/case-study-cards";
import type { ExperienceItem } from "@/components/job-experience-modal";
import { CaseStudyCover } from "@/components/case-study-card";

export { testimonials } from "@/components/testimonials";

export interface HomeProps {
  experience: ExperienceItem[];
  socials: { label: string; href: string }[];
  studies: CaseStudyCardData[];
  onStudyClick: (study: CaseStudyCardData, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

// Keep the existing public poster when motion is reduced, and don't decode
// the case study loop while the reader is elsewhere on the page.
export function Cover({ study }: { study: CaseStudyCardData }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useMotionPreference();
  useEffect(() => {
    const video = ref.current;
    if (!video || reduced) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [reduced]);
  return <CaseStudyCover study={study} layout="horizontal" videoRef={ref} />;
}
