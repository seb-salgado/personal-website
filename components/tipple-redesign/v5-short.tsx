import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Clip } from "./clip";
import { Compare } from "./compare";
import * as c from "./content";
import { Change, Facts, LoopList, Loops, Page, Panel, Progress, Prose, Takeaways } from "./parts";
import s from "./study.module.css";

// The one sentence and the figures that stand for each chapter. The sentences are from its text.
const boards: Array<{ chapter: c.Chapter; line: string; stats: c.Metric[] }> = [
  { chapter: c.checkIn, line: c.checkIn.pull, stats: [] },
  {
    chapter: c.chat,
    line: "It could help users plan their drinking, give emotional support and answer questions about the game.",
    stats: c.chat.results!.rows.slice(0, 1),
  },
  { chapter: c.intention, line: c.intention.pull, stats: c.intention.results!.rows.slice(1, 2) },
  { chapter: c.recap, line: "We presented the report as a story users tap through.", stats: c.recap.results!.rows.slice(3) },
  { chapter: c.plan, line: c.plan.pull, stats: c.plan.results!.rows.slice(1) },
  {
    chapter: c.underserved,
    line: "We identified an opportunity to better serve users who wanted to take a break or stop drinking entirely.",
    stats: [],
  },
];

function More({ name, children }: { name: string; children: ReactNode }) {
  return (
    <details className={s.more}>
      <summary>Read more<span className="sr-only"> about {name}</span><Plus aria-hidden /></summary>
      <div className={s.moreBody}>{children}</div>
    </details>
  );
}

function Board({ chapter, line, stats }: (typeof boards)[number]) {
  return (
    <section id={chapter.id} className={s.short}>
      <Panel className={s.shortBoard}>
        <div className={s.shortText}>
          <div><h2 className={s.name}>{chapter.title}</h2><p className={s.h2}>{line}</p></div>
          {stats.length > 0 && (
            <dl className={s.shortStats}>{stats.map((row) => <div key={row.metric}><dt>{row.metric}</dt><dd><Change {...row} /></dd></div>)}</dl>
          )}
        </div>
        <div className={s.shortPhone}><Clip {...chapter.clip} /></div>
      </Panel>
      <More name={chapter.title}>
        <Prose text={[...chapter.text, ...(chapter.after ?? [])]} />
        {chapter.results && <div><Compare results={chapter.results} /></div>}
      </More>
    </section>
  );
}

export function ShortStudy() {
  return (
    <Page version="5">
      <header className={`study-width ${s.shortHero}`}>
        <div>
          <h1 className={s.h1}>{c.title}</h1>
          <div><Prose text={[c.overview]} /><Facts /></div>
        </div>
        <section className={s.bento} aria-label="Outcomes">
          {c.outcomes.map((o) => (
            <div key={o.label}>
              <p className={s.big}><Change before={o.from} after={o.value} /></p>
              <div><p className={s.label}>{o.label}</p><p className={s.detail}>{o.detail}</p></div>
            </div>
          ))}
        </section>
      </header>
      <section className={`study-width ${s.side}`}>
        <h2 className={s.h2}>My Role</h2>
        <Prose text={c.role} />
      </section>
      <section className={`study-width ${s.loops}`}>
        <div className={s.side}><h2 className={s.h2}>{c.loops.title}</h2><Prose text={[c.loops.intro, c.loops.outro]} /></div>
        <Loops />
        <LoopList />
      </section>
      <div className={`study-width ${s.boards}`}>
        {boards.map((board) => <Board key={board.chapter.id} {...board} />)}
      </div>
      <section className={`study-width ${s.loops}`}>
        <div className={s.side}><h2 className={s.h2}>{c.together.title}</h2><Prose text={c.together.text} /></div>
        <Progress />
      </section>
      <Takeaways />
    </Page>
  );
}
