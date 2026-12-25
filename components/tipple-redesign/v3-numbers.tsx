import { Clip } from "./clip";
import * as c from "./content";
import { Change, Facts, LoopList, Loops, Page, Panel, Progress, Prose, Takeaways, periods } from "./parts";
import s from "./study.module.css";

// These two have no table of their own. The figures come from their text.
const extra: Record<string, c.Metric[]> = {
  "check-in": [],
  underserved: [
    { metric: "Trial to paid, people who want to stop drinking", after: "29%" },
    { metric: "Trial to paid, moderators", after: "38%" },
  ],
};

function Chapter({ chapter }: { chapter: c.Chapter }) {
  const rows = chapter.results?.rows ?? extra[chapter.id];
  return (
    <section id={chapter.id} className={`study-width ${s.numbers}`}>
      <div className={s.numbersAside}>
        <h2 className={s.h2}>{chapter.title}</h2>
        {rows.length > 0 && (
          <dl>{rows.map((row) => <div key={row.metric}><dt>{row.metric}</dt><dd><Change {...row} /></dd></div>)}</dl>
        )}
        {chapter.results && <p className={s.note}>{periods(chapter.results)}</p>}
      </div>
      <div className={s.numbersBody}>
        <Prose text={chapter.text} />
        <Panel className={s.numbersMedia}><Clip {...chapter.clip} /></Panel>
        {chapter.after && <Prose text={chapter.after} />}
        {chapter.results && <p className={s.note}>{chapter.results.note}</p>}
      </div>
    </section>
  );
}

function Plain({ title, text }: { title: string; text: string[] }) {
  return (
    <section className={`study-width ${s.numbers}`}>
      <h2 className={`${s.h2} ${s.numbersAside}`}>{title}</h2>
      <Prose text={text} className={s.numbersBody} />
    </section>
  );
}

export function NumbersStudy() {
  return (
    <Page version="3">
      <header className={`study-width ${s.numbersHero}`}>
        <div><h1 className={s.h1}>{c.title}</h1><Facts /></div>
        <section className={s.board} aria-label="Outcomes">
          {c.outcomes.map((o) => (
            <div key={o.label}>
              <p className={s.big}><Change before={o.from} after={o.value} /></p>
              <p className={s.label}>{o.label}</p>
              <p className={s.detail}>{o.detail}</p>
            </div>
          ))}
        </section>
      </header>
      <Plain title="Overview" text={[c.overview]} />
      <Plain title="My Role" text={c.role} />
      <div className={s.loops}>
        <Plain title={c.loops.title} text={[c.loops.intro, c.loops.outro]} />
        <div className={`study-width ${s.loops}`}><Loops /><LoopList /></div>
      </div>
      {[c.checkIn, c.chat, c.intention, c.recap, c.plan].map((chapter) => <Chapter key={chapter.id} chapter={chapter} />)}
      <div className={s.loops}>
        <Plain title={c.together.title} text={c.together.text} />
        <div className={`study-width ${s.numbersProgress}`}><Progress /></div>
      </div>
      <Chapter chapter={c.underserved} />
      <Takeaways />
    </Page>
  );
}
