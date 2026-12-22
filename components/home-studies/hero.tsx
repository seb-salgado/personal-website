import type { ReactNode, RefObject } from "react";
import { ArrowDown } from "lucide-react";
import { ScreensCarousel } from "@/components/screens-carousel";
import { useHomeReveal } from "@/components/home-reveal/use-home-reveal";
import { Words } from "@/components/home-reveal/words";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import { Swell } from "./swell";
import type { Study } from "./types";
import s from "./study.module.css";

// Small stand-ins for a future portrait. The illustration links the byline to the surf reel.
function Byline({ etching, revealing }: { etching: boolean; revealing: boolean }) {
  return (
    <a className={s.byline} href="#about" data-home={revealing ? "byline" : undefined}>
      <svg data-reveal-word={revealing || undefined} viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">
        <g>
          <circle cx="24" cy="24" r="24" fill={etching ? "#e4dcca" : "#c3deef"} />
          {etching ? (
            <g stroke="currentColor" fill="none" strokeWidth="1.25">
              <circle cx="17" cy="17" r="6" fill="currentColor" />
              {Array.from({ length: 10 }, (_, i) => (
                <path key={i} d={`M-2 ${29+i*2.7} Q17 ${34+i*2.6} 29 ${21+i*3} T53 ${15+i*3.4}`} />
              ))}
            </g>
          ) : (
            <g stroke="#192634" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 51q1-11 13-13h12q11 3 12 13" fill="#192634" />
              <path d="M17 37v-6c-7 0-7-10-2-9l2-10 17 2 1 11q4 11-7 11v3q-7 3-11-2Z" fill="#fffdf5" />
              <path d="M15 24Q4 19 11 15Q6 10 16 10Q15 4 22 8Q28 1 31 8Q40 6 36 13Q39 18 32 17L23 14Q23 19 18 18v6Z" fill="#192634" />
              <path d="M25 21v2m7-3v2m-3 0 1 4h-2m-4 2q2 4 6 2" fill="none" />
            </g>
          )}
        </g>
      </svg>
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
        {centered && <Byline etching={study === 16} revealing={revealing} />}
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
