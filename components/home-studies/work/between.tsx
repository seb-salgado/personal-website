import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useCaseStudyGate, type PasswordModalState } from "@/components/selected-work-section";
import { caseStudyCards } from "@/lib/case-study-cards";
import { Cover } from "./media";
import { usePinnedCover } from "./use-pinned-cover";
import s from "./work.module.css";

// V40: a 1440px container with the cover pinned in the middle 6 columns. Titles scroll past on
// its left and descriptions on its right, and it cuts to whichever project is closest.
export function BetweenWork({ onModalStateChange }: { onModalStateChange: (state: PasswordModalState) => void }) {
  const { handleClick, modal } = useCaseStudyGate({ morph: false, onModalStateChange });
  const [active, setActive] = useState(0);
  const { track, pin } = usePinnedCover((trackEl, pinEl) => {
    const middle = (el: Element) => { const box = el.getBoundingClientRect(); return box.top + box.height / 2; };
    const target = middle(pinEl);
    const distances = [...trackEl.querySelectorAll("[data-entry]")].map((entry) => Math.abs(middle(entry) - target));
    setActive(distances.indexOf(Math.min(...distances)));
  });

  return (
    <section id="work" tabIndex={-1} className={`${s.section} ${s.between}`}>
      <h2 className="study-heading">Work</h2>
      <div className={s.grid} ref={track}>
        <ul className={s.entries}>
          {caseStudyCards.map((study) => (
            <li key={study.slug} data-entry>
              <a className={s.text} href={`/case-studies/${study.slug}`} onClick={(e) => handleClick(study, e)}>
                <div className={s.inlineCover}><Cover study={study} /></div>
                <h3>{study.title}</h3>
                <div>
                  <p>{study.description}</p>
                  <span className={s.action}>Read case study<ArrowUpRight aria-hidden /></span>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <div className={s.rail}>
          <div className={s.pin} ref={pin}>
            {caseStudyCards.map((study, i) => (
              <a key={study.slug} className={s.layer} data-hidden={i !== active || undefined} href={`/case-studies/${study.slug}`} tabIndex={-1} aria-hidden onClick={(e) => handleClick(study, e)}>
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
