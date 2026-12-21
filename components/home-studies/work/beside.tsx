import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useCaseStudyGate, type PasswordModalState } from "@/components/selected-work-section";
import { caseStudyCards } from "@/lib/case-study-cards";
import { Cover } from "./media";
import { usePinnedCover } from "./use-pinned-cover";
import s from "./work.module.css";

// V39: text on 4 columns, cover on 8, both staying put. The line above the next project
// carries its cover up over the last one, so the two always change together.
export function BesideWork({ onModalStateChange }: { onModalStateChange: (state: PasswordModalState) => void }) {
  const { handleClick, modal } = useCaseStudyGate({ morph: false, onModalStateChange });
  const [active, setActive] = useState(0);
  const { track, pin } = usePinnedCover((trackEl, pinEl) => {
    const box = pinEl.getBoundingClientRect();
    let current = 0;
    trackEl.querySelectorAll("[data-entry]").forEach((entry, i) => {
      const edge = Math.min(box.height, Math.max(0, entry.getBoundingClientRect().top - box.top));
      if (i > 0) (pinEl.children[i] as HTMLElement).style.clipPath = `inset(${edge}px 0 0)`;
      if (edge < box.height / 2) current = i;
    });
    setActive(current);
  });

  return (
    <section id="work" tabIndex={-1} className={`study-width ${s.section} ${s.beside}`}>
      <h2 className="study-heading">Work</h2>
      <div className={s.grid} ref={track}>
        <ul className={s.entries}>
          {caseStudyCards.map((study) => (
            <li key={study.slug} data-entry>
              <a className={s.text} href={`/case-studies/${study.slug}`} onClick={(e) => handleClick(study, e)}>
                <div className={s.inlineCover}><Cover study={study} /></div>
                <h3>{study.title}</h3>
                <p>{study.description}</p>
                <span className={s.action}>Read case study<ArrowUpRight aria-hidden /></span>
              </a>
            </li>
          ))}
        </ul>
        <div className={s.rail}>
          <div className={s.pin} ref={pin}>
            {caseStudyCards.map((study, i) => (
              <a key={study.slug} className={s.layer} href={`/case-studies/${study.slug}`} tabIndex={-1} aria-hidden onClick={(e) => handleClick(study, e)}>
                <Cover study={study} active={i === active} />
              </a>
            ))}
          </div>
        </div>
      </div>
      {modal}
    </section>
  );
}
