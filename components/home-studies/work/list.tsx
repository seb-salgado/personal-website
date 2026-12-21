import { useState, type CSSProperties, type MouseEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { useCaseStudyGate, type PasswordModalState } from "@/components/selected-work-section";
import { Cover, ScreenCover } from "./media";
import { projects, type Project } from "./projects";
import { usePinnedCover } from "./use-pinned-cover";
import s from "./work.module.css";

const Media = ({ project: { study, screen }, active }: { project: Project; active?: boolean }) =>
  study ? <Cover study={study} active={active} /> : <ScreenCover screen={screen!} active={active} />;

// V41: cover and list both stay put, and scrolling steps through all six projects. Pointing at
// a name shows it too, until the next scroll.
export function ListWork({ onModalStateChange }: { onModalStateChange: (state: PasswordModalState) => void }) {
  const { handleClick, modal } = useCaseStudyGate({ morph: false, onModalStateChange });
  const [active, setActive] = useState(0);
  const { track, pin } = usePinnedCover((trackEl, pinEl) => {
    const box = trackEl.getBoundingClientRect();
    const progress = (pinEl.getBoundingClientRect().top - box.top) / Math.max(1, box.height - pinEl.offsetHeight);
    setActive(Math.min(projects.length - 1, Math.max(0, Math.floor(progress * projects.length))));
  });
  const link = ({ study, href }: Project) => study
    ? { href, onClick: (e: MouseEvent<HTMLAnchorElement>) => handleClick(study, e) }
    : { href, target: "_blank", rel: "noopener noreferrer" };

  return (
    <section id="work" tabIndex={-1} className={`study-width ${s.section} ${s.list}`}>
      <h2 className="study-heading">Work</h2>
      <div className={s.runway} ref={track} style={{ "--count": projects.length } as CSSProperties}>
        <div className={s.stage} ref={pin}>
          <div className={s.pin}>
            {projects.map((project, i) => (
              <a key={project.name} className={s.layer} data-hidden={i !== active || undefined} tabIndex={-1} aria-hidden {...link(project)}>
                <Media project={project} active={i === active} />
              </a>
            ))}
          </div>
          <ul className={s.names}>
            {projects.map((project, i) => (
              <li key={project.name} data-active={i === active || undefined}>
                <a {...link(project)} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                  <div className={s.inlineCover}><Media project={project} /></div>
                  <h3>{project.name}</h3>
                  <span>{project.kind}<ArrowUpRight aria-hidden /></span>
                  {project.study && <p className={s.inlineText}>{project.study.description}</p>}
                </a>
              </li>
            ))}
          </ul>
          <div className={s.notes} aria-hidden>
            {projects.map(({ name, study }, i) => study && (
              <p key={name} data-hidden={i !== active || undefined}>{study.description}</p>
            ))}
          </div>
        </div>
      </div>
      {modal}
    </section>
  );
}
