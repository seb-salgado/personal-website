import { useCaseStudyGate, type PasswordModalState } from "@/components/selected-work-section";
import { caseStudyCards } from "@/lib/case-study-cards";
import { Cover } from "./media";
import { usePinnedIndex } from "./use-pinned-index";
import s from "./work.module.css";

// V42: V36 with V35's title and description, and nothing else next to the cover.
export function StickyPlainWork({ onModalStateChange }: { onModalStateChange: (state: PasswordModalState) => void }) {
  const { handleClick, modal } = useCaseStudyGate({ morph: false, onModalStateChange });
  const { track, pin, active } = usePinnedIndex(caseStudyCards.length);
  return (
    <section id="work" tabIndex={-1} className={`study-width ${s.section} ${s.sticky} ${s.plain}`}>
      <h2 className="study-heading">Work</h2>
      <div className={s.columns} ref={track}>
        <div>
          {caseStudyCards.map((study) => (
            <a key={study.slug} className={s.entry} href={`/case-studies/${study.slug}`} onClick={(e) => handleClick(study, e)}>
              <div className={s.inlineCover}><Cover study={study} /></div>
              <h3>{study.title}</h3>
              <p>{study.description}</p>
            </a>
          ))}
        </div>
        <div className={s.rail}>
          <div className={s.pin} ref={pin}>
            {caseStudyCards.map((study, i) => (
              <a key={study.slug} className={s.layer} data-active={i === active} href={`/case-studies/${study.slug}`} tabIndex={-1} aria-hidden onClick={(e) => handleClick(study, e)}>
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
