import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { CaseStudyCardList } from "@/components/case-study-card";
import { Navigation } from "@/components/home-studies/navigation";
import { EngagementLoopsAnimatedA14 } from "@/components/tipple-engagement-loops/animated-a14";
import { letiCard } from "@/lib/case-study-cards";
import { cn } from "@/lib/utils";
import { Bezel } from "./clip";
import { acknowledgments, facts, loops, still, takeaways, together, type Metric } from "./content";
import s from "./study.module.css";

/** `emphasis` is how the ==marked== parts of the copy look: not at all, medium, or marker pen. */
export function Page({ version, emphasis = "none", children }: { version: string; emphasis?: "none" | "medium" | "marker"; children: ReactNode }) {
  return (
    <main id="top" tabIndex={-1} className={s.page} data-typography="montreal" data-font="neue-montreal" data-version={version} data-emphasis={emphasis}>
      <Navigation study={15} minimal button="rounded-small" home="/" />
      {children}
      <Ending />
    </main>
  );
}

export function Rich({ children }: { children: string }) {
  return children.split("==").map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export function Prose({ text, className }: { text: string[]; className?: string }) {
  return (
    <div className={cn(s.prose, className)}>
      {text.map((paragraph) => <p key={paragraph}><Rich>{paragraph}</Rich></p>)}
    </div>
  );
}

export function Facts({ className }: { className?: string }) {
  return (
    <dl className={cn(s.facts, className)}>
      {facts.map(({ label, value, href }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{href ? <a href={href} target="_blank" rel="noopener noreferrer">{value}<ArrowUpRight aria-hidden /></a> : value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn(s.panel, className)}>{children}</div>;
}

/** A still screen from the same recordings. */
export function Still({ name, alt, phone = true }: { name: string; alt: string; phone?: boolean }) {
  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={still(name)} alt={alt} width={514} height={1114} loading="lazy" className={phone ? s.screen : s.card} />
  );
  return phone ? <div className={s.phone}>{image}<Bezel /></div> : image;
}

export function Closeup({ name, alt, priority }: { name: string; alt: string; priority?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={still(name)} alt={alt} width={1178} height={785} loading={priority ? "eager" : "lazy"} className={s.closeup} />;
}

/** "5% → 18%", read out as "from 5% to 18%". */
export function Change({ before, after }: Pick<Metric, "before" | "after">) {
  if (!before) return after;
  return (
    <>
      <span className={s.before}><span className="sr-only">from </span>{before}</span>
      <span aria-hidden="true" className={s.arrow}>→</span>
      <span className="sr-only"> to </span>{after}
    </>
  );
}

export function Loops({ className }: { className?: string }) {
  return <EngagementLoopsAnimatedA14 className={cn("[&_text[font-weight='600']]:font-medium", className)} />;
}

export function LoopList() {
  return (
    <ul className={s.loopList}>
      {loops.items.map(({ name, length, text }) => (
        <li key={name}><h3 className={s.label}>{name}</h3><span>{length}</span><p>{text}</p></li>
      ))}
    </ul>
  );
}

/** "Before: June (before chat). After: July (with chat)." */
export function periods({ before, after }: { before: string; after: string }) {
  return `Before: ${before.replace(",", " (")}). After: ${after.replace(",", " (")}).`.replaceAll("( ", "(");
}

/** The four stages, the last word on the results. */
export function Progress({ className }: { className?: string }) {
  return (
    <div className={cn(s.progress, className)}>
      <table>
        <thead>
          <tr><th scope="col"><span className="sr-only">Stage</span></th>{together.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
        </thead>
        <tbody>
          {together.rows.map(({ stage, values }) => (
            <tr key={stage}><th scope="row">{stage}</th>{values.map((value, i) => <td key={i}>{value}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <p className={s.note}>{together.note}</p>
    </div>
  );
}

/** Takeaways side by side, so the three read as equals. */
export function Takeaways() {
  return (
    <section className="study-width">
      <h2 className={s.h2}>Takeaways</h2>
      <div className={s.takeaways}>
        {takeaways.map(({ title, text }) => (
          <div key={title}>
            <h3 className={s.h3}>{title}</h3>
            {text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        ))}
      </div>
    </section>
  );
}

function Ending() {
  return (
    <footer className={`study-width ${s.ending}`}>
      <div>
        <h2>Acknowledgments</h2>
        <p>{acknowledgments}</p>
      </div>
      <div>
        <h2>Next case study</h2>
        <CaseStudyCardList studies={[letiCard]} layout="zoom" />
      </div>
    </footer>
  );
}
