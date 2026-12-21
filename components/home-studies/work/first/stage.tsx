import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { useCaseStudyGate, type PasswordModalState } from "@/components/selected-work-section";
import { Device } from "./media";
import { stageProjects as projects } from "./projects";
import { usePinnedIndex } from "./use-pinned-index";
import s from "./work.module.css";

// V37: one panel, wider than the grid and as tall as the window, that stays put while the
// project in it changes: the color, the phone and the text. Its content stays on the grid.
export function StageWork({ onModalStateChange }: { onModalStateChange: (state: PasswordModalState) => void }) {
  const { handleClick, modal } = useCaseStudyGate({ morph: false, onModalStateChange });
  const { track, pin, active } = usePinnedIndex(projects.length);
  return (
    <section id="work" tabIndex={-1} className={`${s.section} ${s.stageSection}`}>
      <h2 className="study-heading study-width">Work</h2>
      <div className={s.track} ref={track} style={{ "--count": projects.length } as CSSProperties}>
        <div className={s.stage} ref={pin} style={{ "--tint": projects[active].tint } as CSSProperties}>
          <ul className={s.names}>
            {projects.map(({ study, name, href }, i) => (
              <li key={name} data-active={i === active}>
                <h3><a href={href} aria-label={study.title} onClick={(e) => handleClick(study, e)}>{name}</a></h3>
              </li>
            ))}
          </ul>
          <div className={s.phones}>
            {projects.map(({ study, name, href, screen }, i) => (
              <a key={name} data-place={i === active ? "here" : i < active ? "above" : "below"} href={href} tabIndex={-1} aria-hidden onClick={(e) => handleClick(study, e)}>
                <Device screen={screen} active={i === active} />
              </a>
            ))}
          </div>
          <div className={s.notes}>
            {projects.map(({ study, name, line, href }, i) => (
              <div key={name} data-active={i === active}>
                <h4>{line}</h4>
                <p>{study.description}</p>
                <a className={s.button} href={href} onClick={(e) => handleClick(study, e)}>Read case study<ArrowUpRight aria-hidden /></a>
              </div>
            ))}
          </div>
        </div>
      </div>
      <ul className={`study-width ${s.stacked}`}>
        {projects.map(({ study, name, href, screen, tint }) => (
          <li key={name}>
            <a href={href} onClick={(e) => handleClick(study, e)}>
              <div className={s.tile} style={{ background: tint }}><Device screen={screen} /></div>
              <h3>{study.title}</h3>
              <p>{study.description}</p>
            </a>
          </li>
        ))}
      </ul>
      {modal}
    </section>
  );
}
