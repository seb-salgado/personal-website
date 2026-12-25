import type { ReactNode, RefObject } from "react";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { ScreensCarousel } from "@/components/screens-carousel";
import { useHomeReveal } from "@/components/home-reveal/use-home-reveal";
import { Words } from "@/components/home-reveal/words";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import { Swell } from "./swell";
import type { Study } from "./types";
import s from "./study.module.css";

function Byline({ revealing }: { revealing: boolean }) {
  return (
    <a className={s.byline} href="#about" data-home={revealing ? "byline" : undefined}>
      <Image data-reveal-word={revealing || undefined} src="/assets/about/sebastiao-salgado-portrait.webp" alt=""
        width={38} height={38} loading="eager" />
      <span><Words on={revealing}>Sebastião Salgado</Words></span>
    </a>
  );
}

function Heart() {
  return (
    <svg aria-hidden="true" viewBox="0 0 170 120" className={s.heart} fill="none">
      <path pathLength="1" d="M90 105C53 90 -7 60 8 25C21 -5 72 8 86 31C111 -6 166 -1 163 34C161 64 108 95 78 114" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

const scales = { 15: 0.85, 16: 0.8, 17: 1, 18: 0.88, 19: 0.9 };

// The homepage timeline measures every marked word inside its root. Keep the
// testimonial timeline outside this boundary so it can play independently.
export function RiseHero({ header }: { header?: ReactNode }) {
  const reduced = useMotionPreference();
  const reveal = useHomeReveal(reduced ? null : "v30");
  return (
    // Not a section, which would stop the header from being the page's banner
    <div ref={reveal.root as RefObject<HTMLDivElement | null>} data-reveal={reveal.id ? "pending" : undefined}>
      {header}
      <Hero study={16} reveal={reveal} />
    </div>
  );
}

export function Hero({ study, reveal }: { study: Study; reveal?: ReturnType<typeof useHomeReveal> }) {
  const revealing = Boolean(reveal?.id);
  const centered = study === 16 || study === 19;
  return (
    <>
      <div className={`study-width ${s.hero}`}>
        {centered && <Byline revealing={revealing} />}
        <h1>
          <span>
            <Words on={revealing}>Building products</Words>{" "}
            <span className={s.phrase}>
              <Words on={revealing}>people</Words>{" "}
              <span className={s.love}><Words on={revealing}>love</Words>{study === 17 && <Heart />}</span>
            </span>
          </span>{" "}
          <span>
            <Words on={revealing}>and businesses</Words>{" "}
            <span className={s.phrase}><Words on={revealing}>grow with.</Words></span>
          </span>
        </h1>
        {study === 15 && <a className={s.skip} href="#work">Case studies <ArrowDown size={16} aria-hidden /></a>}
        {study === 18 && <Swell />}
      </div>
      <div className={s.rail} data-home={revealing ? "carousel" : undefined}>
        <ScreensCarousel scale={scales[study]} mobileScale={study === 17 ? 0.73 : 0.62} holdDrift={reveal?.holdDrift} />
      </div>
    </>
  );
}
