import { ArrowUpRight } from "lucide-react";
import { useCaseStudyGate, type PasswordModalState } from "@/components/selected-work-section";
import { Device } from "./media";
import { allProjects, type Project } from "./projects";
import { usePinnedIndex } from "./use-pinned-index";
import s from "./work.module.css";

// V38: enough projects for the cover to keep changing. The two case studies come first, then
// work that opens somewhere else.
export function IndexWork({ onModalStateChange }: { onModalStateChange: (state: PasswordModalState) => void }) {
  const { handleClick, modal } = useCaseStudyGate({ morph: false, onModalStateChange });
  const { track, pin, active } = usePinnedIndex(allProjects.length);
  const link = ({ study, href }: Project) => study
    ? { href, onClick: (e: React.MouseEvent<HTMLAnchorElement>) => handleClick(study, e) }
    : { href, target: "_blank", rel: "noopener noreferrer" };
  return (
    <section id="work" tabIndex={-1} className={`study-width ${s.section} ${s.index}`}>
      <h2 className="study-heading">Work</h2>
      <div className={s.columns} ref={track}>
        <ul>
          {allProjects.map((project, i) => (
            <li key={project.name} data-active={i === active}>
              <a className={s.item} {...link(project)}>
                <div className={`${s.tile} ${s.inlineCover}`} style={{ background: project.tint }}><Device screen={project.screen} /></div>
                <h3>{project.name}</h3>
                <p>{project.line}</p>
                <span className={s.action}>{project.action}<ArrowUpRight aria-hidden /></span>
              </a>
            </li>
          ))}
        </ul>
        <div className={s.rail}>
          <div className={s.pin} ref={pin}>
            {allProjects.map((project, i) => (
              <a key={project.name} className={`${s.layer} ${s.tile}`} data-active={i === active} style={{ background: project.tint }} tabIndex={-1} aria-hidden {...link(project)}>
                <Device screen={project.screen} active={i === active} />
              </a>
            ))}
          </div>
        </div>
      </div>
      {modal}
    </section>
  );
}
