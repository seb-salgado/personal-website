import { Clip } from "./clip";
import { Compare } from "./compare";
import * as c from "./content";
import { Change, Facts, LoopList, Loops, Page, Panel, Progress, Prose, Takeaways } from "./parts";
import s from "./study.module.css";

function Chapter({ chapter }: { chapter: c.Chapter }) {
  return (
    <section id={chapter.id} className={`study-width ${s.side}`}>
      <div className={s.sideText}>
        <h2 className={s.h2}>{chapter.title}</h2>
        <Prose text={chapter.text} />
        {chapter.results && <Compare results={chapter.results} />}
        {chapter.after && <Prose text={chapter.after} />}
      </div>
      <Panel className={s.sideMedia}><Clip {...chapter.clip} /></Panel>
    </section>
  );
}

export function SideStudy() {
  return (
    <Page version="2" emphasis="medium">
      <header className={`study-width ${s.side} ${s.sideHero}`}>
        <div className={s.sideText}>
          <h1 className={s.h1}>{c.title}</h1>
          <div><Prose text={[c.overview]} /><Facts /></div>
        </div>
        <Panel className={s.sideMedia}><Clip {...c.chat.clip} /></Panel>
      </header>
      <section className="study-width" aria-label="Outcomes">
        <div className={s.sideStats}>
          {c.outcomes.map((o) => (
            <div key={o.label}>
              <p className={s.big}><Change before={o.from} after={o.value} /></p>
              <div><p className={s.label}>{o.label}</p><p className={s.detail}>{o.detail}</p></div>
            </div>
          ))}
        </div>
      </section>
      <section className={`study-width ${s.side}`}>
        <h2 className={s.h2}>My Role</h2>
        <Prose text={c.role} />
      </section>
      <section className={`study-width ${s.loops}`}>
        <div className={s.side}><h2 className={s.h2}>{c.loops.title}</h2><Prose text={[c.loops.intro, c.loops.outro]} /></div>
        <Loops />
        <LoopList />
      </section>
      {[c.checkIn, c.chat, c.intention, c.recap, c.plan].map((chapter) => <Chapter key={chapter.id} chapter={chapter} />)}
      <section className={`study-width ${s.loops}`}>
        <div className={s.side}><h2 className={s.h2}>{c.together.title}</h2><Prose text={c.together.text} /></div>
        <Progress />
      </section>
      <Chapter chapter={c.underserved} />
      <Takeaways />
    </Page>
  );
}
