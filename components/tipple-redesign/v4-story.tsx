import type { ReactNode } from "react";
import { Clip } from "./clip";
import { Compare } from "./compare";
import * as c from "./content";
import { Change, Closeup, Facts, LoopList, Loops, Page, Panel, Progress, Prose, Still, Takeaways } from "./parts";
import s from "./study.module.css";

// Lifts one sentence out of the running text and sets it large where it was, so nothing repeats
// and a screen reader hears the story in order.
function Told({ text, pull }: { text: string[]; pull: string }) {
  const at = text.findIndex((paragraph) => paragraph.includes(pull));
  if (at < 0) return <Prose text={text} />;
  const [start, end] = text[at].split(pull).map((part) => part.trim());
  const before = [...text.slice(0, at), start].filter(Boolean);
  const after = [end, ...text.slice(at + 1)].filter(Boolean);
  return (
    <>
      {before.length > 0 && <Prose text={before} />}
      <p className={s.quote}>
        {/* Keeps "check-in" on one line */}
        {pull.split(/(\w+-\w+)/).map((part, i) => (i % 2 ? <span key={i}>{part}</span> : part))}
      </p>
      {after.length > 0 && <Prose text={after} />}
    </>
  );
}

function Pair({ chapter, still, alt }: { chapter: c.Chapter; still: string; alt: string }) {
  return (
    <div className={s.pair}>
      <Panel><Still name={still} alt={alt} /></Panel>
      <Panel><Clip {...chapter.clip} /></Panel>
    </div>
  );
}

function Chapter({ chapter, children }: { chapter: c.Chapter; children: ReactNode }) {
  return (
    <section id={chapter.id} className={`study-width ${s.story}`}>
      <h2 className={s.h2}>{chapter.title}</h2>
      <Told text={chapter.text} pull={chapter.pull} />
      {children}
      {chapter.results && <div className={s.storyResults}><Compare results={chapter.results} /></div>}
      {chapter.after && <Told text={chapter.after} pull={chapter.pull} />}
    </section>
  );
}

export function StoryStudy() {
  return (
    <Page version="4" emphasis="marker">
      <header className={`study-width ${s.storyHero}`}>
        <h1 className={s.h1}>{c.title}</h1>
        <Facts />
        <Closeup name="scene" alt="Tipple, a fox, toasting a marshmallow by the campfire" priority />
      </header>
      <section className={`study-width ${s.storyStats}`} aria-label="Outcomes">
        {c.outcomes.map((o) => (
          <div key={o.label}>
            <p className={s.big}>{o.from && <Change before={o.from} after="" />}<mark>{o.value}</mark></p>
            <p className={s.label}>{o.label}</p>
            <p className={s.detail}>{o.detail}</p>
          </div>
        ))}
      </section>
      <section className={`study-width ${s.story}`}><h2 className={s.h2}>Overview</h2><Prose text={[c.overview]} /></section>
      <section className={`study-width ${s.story}`}><h2 className={s.h2}>My Role</h2><Prose text={c.role} /></section>
      <section className={`study-width ${s.story}`}>
        <h2 className={s.h2}>{c.loops.title}</h2>
        <Prose text={[c.loops.intro]} />
        <Loops />
        <LoopList />
        <Prose text={[c.loops.outro]} />
      </section>
      <Chapter chapter={c.checkIn}>
        <Closeup name="close-log" alt="Tipple peeking over the card that asks how many drinks you had yesterday" />
        <Pair chapter={c.checkIn} still="check-in-reply" alt="Tipple replying that you barely drank anything, and asking what made it possible" />
      </Chapter>
      <Chapter chapter={c.chat}><Pair chapter={c.chat} still="chat-end" alt="A conversation with Tipple, with the campsite still visible behind it" /></Chapter>
      <Chapter chapter={c.intention}><Pair chapter={c.intention} still="intention-set" alt="Choosing today’s drinking limit in Tipple’s scene" /></Chapter>
      <Chapter chapter={c.recap}>
        <Closeup name="close-benefits" alt="Benefits from the weekly recap as colored circles: less bloating and more energy" />
        <div className={s.cards}>
          <Still phone={false} name="recap-drinks" alt="Recap slide: this week you only had 6 drinks" />
          <Still phone={false} name="recap-calories" alt="Recap slide: which equates to 1,680 calories" />
          <Still phone={false} name="recap-sleep" alt="Recap slide: you got up to 2 extra hours of REM sleep" />
          <Still phone={false} name="recap-money" alt="Recap slide: you saved around $84" />
        </div>
        <Pair chapter={c.recap} still="recap-usual" alt="Recap slide: you usually have 20 drinks" />
      </Chapter>
      <Chapter chapter={c.plan}><Pair chapter={c.plan} still="recap-plan" alt="Recap slide: progress over the first 6 weeks" /></Chapter>
      <section className={`study-width ${s.story}`}>
        <h2 className={s.h2}>{c.together.title}</h2>
        <Told text={c.together.text} pull={c.together.pull} />
        <Progress />
      </section>
      <Chapter chapter={c.underserved}><Pair chapter={c.underserved} still="streak-claim" alt="A two-day dry streak, with coins to claim" /></Chapter>
      <Takeaways />
    </Page>
  );
}
