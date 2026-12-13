import { DirectionalUnderline } from "@/components/ui/directional-underline";
import type { ExperienceItem } from "@/components/job-experience-modal";

// The homepage's copy, shared by every version of it.
export const experience: ExperienceItem[] = [
  {
    company: "Stealth AI Startup",
    role: "Founding Designer",
    period: "2025 – Current",
    logo: "/assets/stealth-startup.svg",
    description: "",
    highlights: [],
  },
  {
    company: "HOP Design",
    role: "Sr. Product Designer",
    period: "2023 – 25'",
    logo: "/assets/hop-design.svg",
    image: "/assets/sr-product-designer-hop-design.webp",
    description: (
      <>
        Led end to end design across mobile and web for multiple clients. Mentored two designers and contributed to product direction. Selected work includes{" "}
        <DirectionalUnderline as="a" href="https://apps.apple.com/us/app/allstays-camp-rv-camping/id370820516" target="_blank" rel="noopener noreferrer" className="inline-flex items-center font-medium whitespace-nowrap" style={{ color: "var(--color-fg)" }}>AllStays<svg className="ml-[0.3em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></DirectionalUnderline>,{" "}
        <DirectionalUnderline as="a" href="https://apps.apple.com/us/app/fitness-ai-gym-workout-planner/id1446224156" target="_blank" rel="noopener noreferrer" className="inline-flex items-center font-medium whitespace-nowrap" style={{ color: "var(--color-fg)" }}>Fitness AI<svg className="ml-[0.3em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></DirectionalUnderline>,{" "}
        <DirectionalUnderline as="a" href="https://www.padme.ai/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center font-medium whitespace-nowrap" style={{ color: "var(--color-fg)" }}>Padmé<svg className="ml-[0.3em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></DirectionalUnderline>, and{" "}
        <DirectionalUnderline as="a" href="https://infinity-browsers.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center font-medium whitespace-nowrap" style={{ color: "var(--color-fg)" }}>Infinity Browsers<svg className="ml-[0.3em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></DirectionalUnderline>.
      </>
    ),
    highlights: [],
  },
  {
    company: "Tempest",
    role: "Sr. Product Designer",
    period: "2022 – 23'",
    logo: "/assets/tempest.svg",
    image: "/assets/sr-product-designer-tempest.webp",
    description:
      "Designed and shipped a privacy focused search engine and browser across iOS and desktop. Worked end to end from concept to launch. Led the design system across the product portfolio.",
    highlights: [],
  },
  {
    company: "44 Studio",
    role: "UX/UI Designer",
    period: "2020 – 22'",
    logo: "/assets/44-studio.svg",
    image: "/assets/ux-ui-designer-44-studio.webp",
    description:
      "Shipped multiple products across mobile and web, including 7 iOS apps and 4 dashboards. Operated across the full design process in fast moving startup environments. Team later acquired by Tempest.",
    highlights: [],
  },
];

export const socials = [
  { label: "X/Twitter", href: "https://x.com/sebsalgado2" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/sebastiao-salgado/" },
  { label: "GitHub", href: "https://github.com/seb-salgado" },
  { label: "Email", href: "mailto:hi@sebsalgado.com" },
];
