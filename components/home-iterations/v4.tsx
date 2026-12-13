"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DirectionalUnderline } from "@/components/ui/directional-underline";
import { testimonials } from "@/components/testimonials";
import type { ExperienceItem } from "@/components/job-experience-modal";
import { caseStudyCards, type CaseStudyCardData } from "@/lib/case-study-cards";
import { experience, socials } from "@/lib/home-content";
import { cn } from "@/lib/utils";
import { useCaseStudyGate, type HomeIterationProps } from "./shared";

// "The Index". One 12 column grid (1200px, 24px gutters) carries everything. Each section
// is a ruled row: its title holds columns 1 to 3 and sticks under the top of the window
// while its content passes in columns 4 to 12, which are split again in three (4, 7, 10).
// Those three verticals are shared by the covers, the table, the quotes and the footer.

const EASE = [0.23, 1, 0.32, 1] as const;
const IN_VIEW = { once: true, margin: "0px 0px -8% 0px" } as const;

const css = `
.v4-line {
  position: absolute; left: 0; right: 0; bottom: 0; height: 1px;
  background: var(--color-fg); pointer-events: none;
  transform: scaleX(0); transform-origin: right center;
  transition: transform 450ms cubic-bezier(0.23, 1, 0.32, 1);
}
.v4-cover { transition: transform 700ms cubic-bezier(0.23, 1, 0.32, 1); }
.v4-quiet { transition: color 200ms cubic-bezier(0.23, 1, 0.32, 1); }
.v4-item:has(.v4-trigger:focus-visible) .v4-line { transform: scaleX(1); transform-origin: left center; }
.v4-item:has(.v4-trigger:focus-visible) .v4-quiet { color: var(--color-fg); }
@media (hover: hover) {
  .v4-item:has(.v4-trigger:hover) .v4-line { transform: scaleX(1); transform-origin: left center; }
  .v4-item:has(.v4-trigger:hover) .v4-cover { transform: scale(1.02); }
  .v4-item:has(.v4-trigger:hover) .v4-quiet { color: var(--color-fg); }
}
.v4-item[data-open="true"] .v4-quiet { color: var(--color-fg); }
.v4-plus::before, .v4-plus::after {
  content: ""; position: absolute; left: 0; top: 50%; width: 100%; height: 1.25px; margin-top: -0.625px;
  background: currentColor; transition: transform 300ms cubic-bezier(0.23, 1, 0.32, 1);
}
.v4-plus::after { transform: rotate(90deg); }
.v4-item[data-open="true"] .v4-plus::after { transform: rotate(0deg); }
@media (prefers-reduced-motion: reduce) {
  .v4-line, .v4-cover, .v4-quiet, .v4-plus::before, .v4-plus::after { transition: none; }
  .v4-item:has(.v4-trigger:hover) .v4-cover { transform: none; }
}
`;

/** A hairline that draws from the left the first time it scrolls into view. */
function Rule({ delay = 0, className }: { delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  const base = cn("h-px w-full origin-left bg-[var(--color-border)]", className);
  if (reduced) return <div aria-hidden="true" className={base} />;
  return (
    <motion.div
      aria-hidden="true"
      className={base}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={IN_VIEW}
      transition={{ duration: 0.9, ease: EASE, delay }}
    />
  );
}

/** Content that comes up 10px, once, as its row enters. */
function Rise({ delay = 0, className, children }: { delay?: number; className?: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={IN_VIEW}
      transition={{ duration: 0.6, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

// `nudge` lowers the title a hair so it sits optically level with what starts beside it
// (a cover's top edge, a quote's first baseline).
function Row({ id, title, nudge, children }: { id: string; title: string; nudge?: string; children: ReactNode }) {
  const headingId = `v4-${id}-title`;
  return (
    <section id={id} tabIndex={-1} aria-labelledby={headingId} className="scroll-mt-20 pb-20 outline-none! lg:pb-32">
      <Rule />
      <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Rise className="lg:sticky lg:top-0">
            <h2 id={headingId} className={cn("pt-6 text-base font-medium leading-[1.3] text-[var(--color-fg)]", nudge)}>
              {title}
            </h2>
          </Rise>
        </div>
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}

function Cover({ study }: { study: CaseStudyCardData }) {
  // Twice the widest cover (894px)
  const width = "w_1800";
  if (study.coverVideo) {
    return (
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={study.coverVideo
          .replace("/upload/", `/upload/so_0,q_auto:best,${width},c_limit,f_jpg/`)
          .replace(/\.mp4$/, ".jpg")}
        className="v4-cover h-full w-full object-cover"
      >
        <source
          src={study.coverVideo.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_webm/`).replace(/\.mp4$/, ".webm")}
          type="video/webm"
        />
        <source src={study.coverVideo.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_mp4/`)} type="video/mp4" />
      </video>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={study.coverImage} alt="" className="v4-cover h-full w-full object-cover" />;
}

const frame = "aspect-[3/2] w-full overflow-hidden bg-[var(--color-surface)]";
const studyTitle = "text-base font-medium leading-[1.3] text-[var(--color-fg)]";
const studyText = "v4-quiet text-sm leading-[1.5] text-[var(--color-fg-muted)]";

function ExperienceRow({ exp, index }: { exp: ExperienceItem; index: number }) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const expandable = Boolean(exp.description || exp.image);

  // Role, company and period start on the three shared verticals. On phones the role and
  // the period share a line and the company sits under the role.
  const cells = (
    <>
      <span className="text-base font-medium leading-[1.3] text-[var(--color-fg)] md:col-span-3">{exp.role}</span>
      <span className="v4-quiet flex items-center gap-3 text-base leading-[1.3] text-[var(--color-fg-muted)] max-md:col-start-1 max-md:row-start-2 md:col-span-3">
        <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-[var(--color-surface)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={exp.logo} alt="" width={24} height={24} className="h-full w-full object-contain" />
        </span>
        {exp.company}
      </span>
      <span className="flex items-center justify-between gap-4 md:col-span-3">
        <span className="v4-quiet text-base leading-[1.3] text-[var(--color-fg-muted)] [font-variant-numeric:tabular-nums]">
          {exp.period}
        </span>
        <span aria-hidden="true" className={cn("v4-plus relative block size-[11px] text-[var(--color-fg)]", !expandable && "invisible")} />
      </span>
    </>
  );
  const cellGrid = "grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1.5 py-6 text-left md:grid-cols-9";

  return (
    <li className="v4-item relative" data-open={open}>
      <Rise delay={index * 0.06}>
        {expandable ? (
          <h3>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((o) => !o)}
              className={cn("v4-trigger cursor-pointer", cellGrid)}
            >
              {cells}
            </button>
          </h3>
        ) : (
          <h3 className={cellGrid}>{cells}</h3>
        )}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={panelId}
              role="region"
              aria-label={`${exp.role}, ${exp.company}`}
              className="overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={reduced ? { duration: 0 } : { height: { duration: 0.45, ease: EASE }, opacity: { duration: 0.3, ease: EASE } }}
            >
              <div className="grid grid-cols-1 gap-x-6 gap-y-5 pb-8 pt-2 md:grid-cols-9">
                {exp.image && (
                  <div className="aspect-[4/3] overflow-hidden bg-[var(--color-surface)] md:col-span-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={exp.image} alt="" className="h-full w-full object-cover" />
                  </div>
                )}
                <p className="text-sm leading-[1.5] text-[var(--color-fg-muted)] [text-wrap:pretty] md:col-span-6 md:-mt-[5px] lg:col-span-5">
                  {exp.description}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Rise>
      <Rule delay={index * 0.06} className="absolute inset-x-0 bottom-0" />
      {expandable && <span aria-hidden="true" className="v4-line" />}
    </li>
  );
}

const arrow = (
  <svg className="ml-[0.3em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function V4({ onModalStateChange }: HomeIterationProps) {
  const reduced = useReducedMotion();
  const { onCardClick, modal } = useCaseStudyGate(onModalStateChange);
  const [first, second] = caseStudyCards.filter((s) => s.available);
  const email = socials.find((s) => s.href.startsWith("mailto:"));
  const links = socials.filter((s) => !s.href.startsWith("mailto:"));

  return (
    <div className="mx-auto mt-20 w-full max-w-[1248px] px-6 lg:mt-32">
      <style>{css}</style>

      <Row id="work" title="Work" nudge="lg:-mt-[5px]">
        <ul className="pt-6">
          {/* The first cover takes all nine columns, its caption below on the 4 and 7 verticals */}
          {first && (
            <li className="v4-item relative pb-6">
              <Rise>
                <Link
                  href={`/case-studies/${first.slug}`}
                  prefetch={false}
                  onClick={(e) => onCardClick(first, e)}
                  className="v4-trigger grid grid-cols-1 gap-x-6 md:grid-cols-9"
                >
                  <div className={cn(frame, "md:col-span-9")}>
                    <Cover study={first} />
                  </div>
                  <h3 className={cn(studyTitle, "pt-4 md:col-span-3")}>{first.title}</h3>
                  <p className={cn(studyText, "pt-1 md:col-span-6 md:pt-4 lg:col-span-5")}>{first.description}</p>
                </Link>
              </Rise>
              <Rule className="absolute inset-x-0 bottom-0" />
              <span aria-hidden="true" className="v4-line" />
            </li>
          )}
          {/* The second steps in: caption on the 4 vertical, cover from the 7 vertical */}
          {second && (
            <li className="v4-item relative py-6">
              <Rise>
                <Link
                  href={`/case-studies/${second.slug}`}
                  prefetch={false}
                  onClick={(e) => onCardClick(second, e)}
                  className="v4-trigger grid grid-cols-1 gap-x-6 md:grid-cols-9"
                >
                  <div className={cn(frame, "md:order-2 md:col-span-6")}>
                    <Cover study={second} />
                  </div>
                  <div className="flex flex-col gap-1 pt-4 md:col-span-3 md:-mt-[5px] md:pt-0">
                    <h3 className={studyTitle}>{second.title}</h3>
                    <p className={studyText}>{second.description}</p>
                  </div>
                </Link>
              </Rise>
              <Rule className="absolute inset-x-0 bottom-0" />
              <span aria-hidden="true" className="v4-line" />
            </li>
          )}
        </ul>
      </Row>

      <Row id="experience" title="Experience">
        <ul>
          {experience.map((exp, i) => (
            <ExperienceRow key={exp.company} exp={exp} index={i} />
          ))}
        </ul>
      </Row>

      <Row id="testimonials" title="Testimonials" nudge="lg:mt-0.5">
        <ul className="grid grid-cols-1 gap-x-6 lg:grid-cols-9">
          {testimonials.map((t, i) => (
            <li key={t.name} className="relative lg:col-span-3">
              {i > 0 && (
                <>
                  {/* Stacked: a rule between quotes. Side by side: one down the middle of the gutter. */}
                  <Rule className="lg:hidden" />
                  {reduced ? (
                    <span aria-hidden="true" className="absolute -left-3 bottom-0 top-6 w-px bg-[var(--color-border)] max-lg:hidden" />
                  ) : (
                    <motion.span
                      aria-hidden="true"
                      className="absolute -left-3 bottom-0 top-6 w-px origin-top bg-[var(--color-border)] max-lg:hidden"
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={IN_VIEW}
                      transition={{ duration: 0.9, ease: EASE, delay: i * 0.08 }}
                    />
                  )}
                </>
              )}
              <Rise delay={i * 0.08} className="h-full">
                <figure className="flex h-full flex-col justify-between gap-6 py-6 lg:pb-0">
                  <blockquote className="text-base leading-[1.5] text-[var(--color-fg)] [text-wrap:pretty]">{t.quote}</blockquote>
                  <figcaption className="text-sm leading-[1.5]">
                    <span className="block font-medium text-[var(--color-fg)]">{t.name}</span>
                    <span className="block text-[var(--color-fg-muted)]">
                      {t.role} {t.company}
                    </span>
                  </figcaption>
                </figure>
              </Rise>
            </li>
          ))}
        </ul>
      </Row>

      <footer>
        <Rule />
        <Rise className="grid grid-cols-1 gap-x-6 gap-y-8 pb-16 pt-6 lg:grid-cols-12 lg:pb-24">
          <div className="lg:col-span-3">
            <p className="text-base font-medium leading-[1.3] text-[var(--color-fg)]">Get in touch</p>
            {email && (
              <a href={email.href} className="-mb-2 inline-flex min-h-10 items-center">
                <DirectionalUnderline className="text-base leading-[1.5] text-[var(--color-fg-muted)]">hi@sebsalgado.com</DirectionalUnderline>
              </a>
            )}
          </div>
          <ul className="grid grid-cols-1 gap-x-6 md:grid-cols-9 lg:col-span-9">
            {links.map((s) => (
              <li key={s.label} className="max-md:border-t max-md:border-[var(--color-border)] max-md:last:border-b md:col-span-3">
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center md:-mt-2 md:inline-flex md:min-h-10"
                >
                  <DirectionalUnderline className="flex items-center text-base font-medium leading-[1.5] text-[var(--color-fg)]">
                    {s.label}
                    {arrow}
                  </DirectionalUnderline>
                </a>
              </li>
            ))}
          </ul>
        </Rise>
      </footer>

      {modal}
    </div>
  );
}
