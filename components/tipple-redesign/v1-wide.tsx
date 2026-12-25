import { Clip } from "./clip";
import * as c from "./content";
import { Change, Facts, LoopList, Loops, Page, Panel, Progress, Prose, Still, Takeaways, periods } from "./parts";
import s from "./study.module.css";

type Frame = [name: string, alt: string];

// Two moments from each flow, after the recording. Pausing the video isn't needed to see them.
const frames: Record<string, Frame[]> = {
  "check-in": [
    ["check-in-log", "Asking how many drinks you had yesterday, with a counter for each type"],
    ["check-in-reply", "Tipple replying that you barely drank anything, and asking what made it possible"],
  ],
  chat: [
    ["chat-middle", "Replying to Tipple about yesterday"],
    ["chat-end", "The conversation a few messages in, with the campsite still visible"],
  ],
  intention: [
    ["intention-set", "Choosing today’s drinking limit in Tipple’s scene"],
    ["intention-committed", "The intention committed, after holding the button"],
  ],
  "weekly-settlement": [
    ["recap-drinks", "Recap slide: this week you only had 6 drinks"],
    ["recap-benefits", "Recap slide: the benefits that are harder to measure, as colored circles"],
  ],
  plan: [["recap-plan", "Recap slide: progress over the first 6 weeks"]],
  underserved: [
    ["streak-claim", "A two-day dry streak, with coins to claim"],
    ["streak-after", "Back on the calendar with the coins added"],
  ],
};

function Chapter({ chapter }: { chapter: c.Chapter }) {
  return (
    <section id={chapter.id} className={`study-width ${s.wide}`}>
      <div className={s.column}>
        <h2 className={s.h2}>{chapter.title}</h2>
        <Prose text={chapter.text} />
      </div>
      <Panel className={frames[chapter.id].length > 1 ? s.trio : `${s.trio} ${s.duo}`}>
        <Clip {...chapter.clip} />
        {frames[chapter.id].map(([name, alt]) => <Still key={name} name={name} alt={alt} />)}
      </Panel>
      {chapter.results && (
        <div className={s.stripBlock}>
          <dl className={s.strip}>
            {chapter.results.rows.map((row) => <div key={row.metric}><dt>{row.metric}</dt><dd><Change {...row} /></dd></div>)}
          </dl>
          <p className={s.note}>{periods(chapter.results)} {chapter.results.note}</p>
        </div>
      )}
      {chapter.after && <Prose text={chapter.after} className={s.column} />}
    </section>
  );
}

export function WideStudy() {
  return (
    <Page version="1">
      <header className={`study-width ${s.wideHero}`}>
        <h1 className={s.h1}>{c.title}</h1>
        <Facts />
        <Panel><Clip {...c.cover} phone={false} /></Panel>
      </header>
      <section className={`study-width ${s.wideStats}`} aria-label="Outcomes">
        {c.outcomes.map((o) => (
          <div key={o.label}>
            <p className={s.big}><Change before={o.from} after={o.value} /></p>
            <p className={s.label}>{o.label}</p>
            <p className={s.detail}>{o.detail}</p>
          </div>
        ))}
      </section>
      <section className={`study-width ${s.wide}`}>
        <div className={s.column}><h2 className={s.h2}>Overview</h2><Prose text={[c.overview]} /></div>
        <div className={s.column}><h2 className={s.h2}>My Role</h2><Prose text={c.role} /></div>
      </section>
      <section className={`study-width ${s.loops}`}>
        <div className={`${s.column} ${s.stripBlock}`}><h2 className={s.h2}>{c.loops.title}</h2><Prose text={[c.loops.intro]} /></div>
        <Loops />
        <LoopList />
        <Prose text={[c.loops.outro]} className={s.column} />
      </section>
      {[c.checkIn, c.chat, c.intention, c.recap, c.plan].map((chapter) => <Chapter key={chapter.id} chapter={chapter} />)}
      <section className={`study-width ${s.wide}`}>
        <div className={s.column}><h2 className={s.h2}>{c.together.title}</h2><Prose text={c.together.text} /></div>
        <Progress />
      </section>
      <Chapter chapter={c.underserved} />
      <Takeaways />
    </Page>
  );
}
