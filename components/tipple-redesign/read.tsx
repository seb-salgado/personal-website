import type { ReactNode } from "react";
import { CaseStudyCardList } from "@/components/case-study-card";
import { Navigation } from "@/components/home-studies/navigation";
import { SurfPair } from "@/components/home-studies/surf-pair";
import { letiCard } from "@/lib/case-study-cards";
import { cn } from "@/lib/utils";
import { Clip } from "./clip";
import * as c from "./content";
import { Change, Facts, Loops, Prose, periods } from "./parts";
import s from "./study.module.css";
import r from "./read.module.css";

// The second round (V6 to V8): the cover first, as on the home page, then one column of text
// all the way down, acknowledgments included. It ends on the next case study and the home footer.

/** `media` is how wide everything but the text gets. */
export function ReadPage({ version, media, children }: { version: string; media: "wide" | "medium"; children: ReactNode }) {
  return (
    <main id="top" tabIndex={-1} className={cn(s.page, r.page)} data-typography="montreal" data-font="neue-montreal" data-version={version} data-media={media}>
      <div className={r.sheet}>
        <Navigation study={15} minimal button="rounded-small" home="/" />
        {children}
        <Column title="Acknowledgments"><Prose text={[c.acknowledgments]} /></Column>
        <section className="study-width" aria-labelledby="next">
          <div className={r.next}>
            <h2 id="next" className={s.h2}>Next case study</h2>
            <CaseStudyCardList studies={[letiCard]} layout="zoom" />
          </div>
        </section>
      </div>
      <SurfPair blocked={false} parallax={false} />
    </main>
  );
}

/** natural: the whole 4:3 cover. screen: as tall as leaves the title in view. bleed: the same, edge to edge. */
export function Cover({ fit }: { fit: "natural" | "screen" | "bleed" }) {
  return (
    <div className={cn(fit !== "bleed" && "study-width")}>
      <div className={r.cover} data-fit={fit}><Clip {...c.cover} phone={false} /></div>
    </div>
  );
}

export function Column({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="study-width">
      <div className={cn(s.column, r.stack)}>
        {title && <h2 className={s.h2}>{title}</h2>}
        {children}
      </div>
    </section>
  );
}

export function Intro() {
  return <Column><h1 className={s.h1}>{c.title}</h1><Facts className={r.facts} /></Column>;
}

/** V2's outcomes: the number, then what it means. */
export function Outcomes({ className }: { className?: string }) {
  return (
    <section className="study-width" aria-label="Outcomes">
      <div className={cn(r.outcomes, className)}>
        {c.outcomes.map((o) => (
          <div key={o.label}>
            <p className={s.big}><Change before={o.from} after={o.value} /></p>
            <div><p className={s.label}>{o.label}</p><p className={s.detail}>{o.detail}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Opening() {
  return (
    <>
      <Column title="Overview"><Prose text={[c.overview]} /></Column>
      <Column title="My Role"><Prose text={c.role} /></Column>
      <section className={`study-width ${r.chapter}`}>
        <div className={cn(s.column, r.stack)}><h2 className={s.h2}>{c.loops.title}</h2><Prose text={[c.loops.intro]} /></div>
        <div className={r.media}><Loops /></div>
        <div className={cn(s.column, r.chapter)}>
          <dl className={r.loopList}>
            {c.loops.items.map(({ name, length, text }) => (
              <div key={name}><dt>{name}<span>{length}</span></dt><dd>{text}</dd></div>
            ))}
          </dl>
          <Prose text={[c.loops.outro]} />
        </div>
      </section>
    </>
  );
}

// This chapter has no table of its own. The figures come from its text.
const underserved: c.Metric[] = [
  { metric: "Trial to paid, people who want to stop drinking", after: "29%" },
  { metric: "Trial to paid, moderators", after: "38%" },
];

/** lead: the first number large, the rest smaller in a row. rows: like the outcomes. */
export function Results({ chapter, look }: { chapter: c.Chapter; look?: "lead" | "rows" }) {
  const rows = chapter.results?.rows ?? (chapter.id === "underserved" ? underserved : []);
  if (!rows.length) return null;
  return (
    <div className={r.results}>
      {/* Without a before and after the figures are a comparison, so they keep the same size */}
      <dl data-look={look === "lead" && !chapter.results ? undefined : look}>
        {rows.map((row) => <div key={row.metric}><dt>{row.metric}</dt><dd><Change {...row} /></dd></div>)}
      </dl>
      {chapter.results && <p className={s.note}>{periods(chapter.results)} {chapter.results.note}</p>}
    </div>
  );
}

/** Where a chapter's numbers go is the main difference between the three. */
export function Chapter({ chapter, numbers }: { chapter: c.Chapter; numbers: "before" | "after" | "beside" }) {
  const results = <Results chapter={chapter} look={({ before: "lead", after: "rows", beside: undefined } as const)[numbers]} />;
  const beside = numbers === "beside" && chapter.id !== "check-in";
  return (
    <section id={chapter.id} className={`study-width ${r.chapter}`}>
      <div className={cn(s.column, r.stack)}>
        <h2 className={s.h2}>{chapter.title}</h2>
        {numbers === "before" && results}
        <Prose text={chapter.text} />
      </div>
      <div className={cn(s.panel, r.media, r.panel)} data-beside={beside || undefined}>
        <Clip {...chapter.clip} />
        {beside && results}
      </div>
      {(chapter.after || (numbers === "after" && chapter.results)) && (
        <div className={cn(s.column, r.chapter)}>
          {numbers === "after" && results}
          {chapter.after && <Prose text={chapter.after} />}
        </div>
      )}
    </section>
  );
}

/** The four stages. Every figure has the same size, weight and color. `flip` puts the stages
    across the top, so time runs left to right and the table fits the text column. */
export function Together({ flip }: { flip?: boolean }) {
  const { columns, rows } = c.together;
  const stages = rows.map(({ stage }) => stage);
  const head = flip ? stages : columns;
  const body = flip
    ? columns.map((name, i) => ({ name, values: rows.map(({ values }) => values[i]) }))
    : rows.map(({ stage, values }) => ({ name: stage, values }));
  return (
    <section className={`study-width ${r.chapter}`}>
      <div className={cn(s.column, r.stack)}><h2 className={s.h2}>{c.together.title}</h2><Prose text={c.together.text} /></div>
      <div className={cn(flip ? s.column : r.table, r.stack)}>
        <table className={r.stages} data-flip={flip}>
          <thead><tr><th scope="col"><span className="sr-only">{flip ? "Metric" : "Stage"}</span></th>{head.map((name) => <th key={name} scope="col">{name.replace("+ ", "+\u00a0")}</th>)}</tr></thead>
          <tbody>
            {body.map(({ name, values }) => <tr key={name}><th scope="row">{name}</th>{values.map((value, i) => <td key={i}>{value}</td>)}</tr>)}
          </tbody>
        </table>
        <p className={s.note}>{c.together.note}</p>
      </div>
    </section>
  );
}

// One or two of his own sentences per takeaway, for the shorter version.
const SHORT = [
  "I was surprised by how invested users became in Tipple’s world, from requesting new locations to caring deeply about their coins.",
  "Having a clear understanding of what made Tipple different gave us a framework for deciding what belonged in the MVP, where to invest and what could wait.",
  "Rather than trying to perfect the entire experience at once, we focused our efforts on the most consequential bottlenecks at each stage.",
];

export function Takeaways({ short }: { short?: boolean }) {
  return (
    <Column title="Takeaways">
      <div className={r.takeaways}>
        {c.takeaways.map(({ title, text }, i) => (
          <div key={title}><h3 className={s.label}>{title}</h3><Prose text={short ? [SHORT[i]] : text} /></div>
        ))}
      </div>
    </Column>
  );
}

export const FEATURES = [c.checkIn, c.chat, c.intention, c.recap, c.plan];
