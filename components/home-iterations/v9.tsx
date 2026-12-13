"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaseStudyCardList } from "@/components/case-study-card";
import type { HomeVersion } from "@/components/home-version-switcher";
import { DirectionalUnderline } from "@/components/ui/directional-underline";
import type { ExperienceItem } from "@/components/job-experience-modal";
import { testimonials } from "@/components/testimonials";
import { caseStudyCards } from "@/lib/case-study-cards";
import { experience, socials } from "@/lib/home-content";
import { block, REVEAL_EASE } from "@/lib/reveal";
import { cn } from "@/lib/utils";
import { useCaseStudyGate, type HomeIterationProps } from "./shared";

// One 12 column grid (1200px, 24px gutters). Every section has its title in columns 1 to 3
// and its content in the other 9, which split again in three: the experience cells and the
// testimonials start on the same verticals. Below 1024px the title goes above the content.

interface SectionProps {
  id: string;
  title: string;
  delay: number;
  titleClassName?: string;
  children: ReactNode;
}

function Section({ id, title, delay, titleClassName, children }: SectionProps) {
  const reduced = useReducedMotion();
  const titleId = `${id}-title`;
  return (
    <section id={id} tabIndex={-1} aria-labelledby={titleId} className="scroll-mt-20 outline-none!">
      <motion.div {...block(delay, reduced)} className="flex flex-col gap-8 lg:grid lg:grid-cols-12 lg:gap-x-6">
        <h2
          id={titleId}
          className={cn("text-base font-medium leading-[1.3] text-[var(--color-fg)] lg:col-span-3", titleClassName)}
        >
          {title}
        </h2>
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </motion.div>
    </section>
  );
}

const quiet =
  "text-base leading-[1.3] text-[var(--color-fg-muted)] transition-colors duration-150 group-hover:text-[var(--color-fg)] group-aria-expanded:text-[var(--color-fg)]";

function ExperienceRow({ exp, staticRow }: { exp: ExperienceItem; staticRow: boolean }) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const expandable = !staticRow && Boolean(exp.description || exp.image);
  const logoSize = staticRow ? 36 : 24;

  // On phones, the date stays beside the first column and the second stacks below.
  const row = cn(
    "grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 text-left md:grid-cols-3 md:gap-x-6",
    !staticRow && "py-6"
  );
  const role = (
    <span className={cn(
      "text-base leading-[1.3] text-[var(--color-fg)]",
      staticRow ? "max-md:col-span-2 max-md:row-start-2 max-md:pl-12" : "font-medium"
    )}>{exp.role}</span>
  );
  const cells = (
    <>
      {!staticRow && role}
      <span className={cn("flex items-center gap-3", !staticRow && "max-md:col-start-1 max-md:row-start-2", quiet)}>
        <span
          className="shrink-0 overflow-hidden rounded-[6px] bg-[var(--color-surface)]"
          style={{ width: logoSize, height: logoSize }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={exp.logo} alt="" width={logoSize} height={logoSize} className="h-full w-full object-contain" />
        </span>
        {staticRow && exp.company === "Stealth AI Startup" ? "Stealth Startup" : exp.company}
      </span>
      {staticRow && role}
      <span className={cn("flex items-center gap-4", staticRow ? "justify-end text-right" : "justify-between")}>
        <span className={cn("tabular-nums", quiet)}>{exp.period}</span>
        {/* Turns into a minus */}
        {expandable && (
          <span aria-hidden="true" className="relative size-3 shrink-0 text-[var(--color-fg)]">
            <span className="absolute inset-x-0 top-1/2 h-[1.25px] -translate-y-1/2 bg-current" />
            <span className="absolute inset-x-0 top-1/2 h-[1.25px] -translate-y-1/2 rotate-90 bg-current transition-[rotate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-aria-expanded:rotate-0 motion-reduce:transition-none" />
          </span>
        )}
      </span>
    </>
  );

  if (staticRow) {
    return (
      <li className="py-6 first:pt-0 last:pb-0">
        <h3 className={row}>{cells}</h3>
      </li>
    );
  }

  return (
    // The first row starts level with the section title
    <li className="border-b border-[var(--color-border)] lg:first:-mt-6">
      {expandable ? (
        <h3>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className={cn("group cursor-pointer", row)}
          >
            {cells}
          </button>
        </h3>
      ) : (
        <h3 className={row}>{cells}</h3>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            className="overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.3, ease: REVEAL_EASE }}
          >
            {/* The image takes the role's column, the text the other two */}
            <div className="grid gap-x-6 gap-y-5 pb-8 pt-2 md:grid-cols-3">
              {exp.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={exp.image} alt="" className="aspect-[4/3] w-full rounded-lg bg-[var(--color-surface)] object-cover" />
              )}
              <p className="max-w-[486px] text-pretty text-sm leading-[1.5] text-[var(--color-fg-muted)] md:col-span-2 md:-mt-1">
                {exp.description}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export default function V9({ version, onModalStateChange }: HomeIterationProps & { version: HomeVersion }) {
  const isV16 = version === 16;
  const reduced = useReducedMotion();
  const { onCardClick, modal } = useCaseStudyGate(onModalStateChange);

  return (
    <div className={cn(
      "mx-auto mt-20 flex w-full max-w-[1248px] flex-col gap-20 px-6 pb-10 md:pb-[60px] lg:pb-[80px]",
      isV16 ? "md:mt-40 md:gap-40" : "md:mt-32 md:gap-32"
    )}>
      <Section id="work" title="Work" delay={0.38}>
        {/* No prefetch: while locked it would cache the gate's redirect back to "/". */}
        <CaseStudyCardList studies={caseStudyCards} layout={isV16 ? "spacious-column" : "column"} prefetch={false} onCardClick={onCardClick} />
      </Section>

      <Section id="experience" title="Experience" delay={0.44}>
        <ul className={isV16 ? "divide-y divide-[var(--color-border)]" : "max-lg:-mt-6"}>
          {experience.map((exp) => (
            <ExperienceRow key={exp.company} exp={exp} staticRow={isV16} />
          ))}
        </ul>
      </Section>

      {/* The title drops 2px to share a baseline with the looser first line of the quotes */}
      <Section id="testimonials" title="Testimonials" delay={0.52} titleClassName="lg:pt-0.5">
        <ul className="grid gap-x-6 md:grid-cols-3">
          {testimonials.map((t) => (
            // The line runs down the middle of the gutter, or between the quotes once they stack
            <li
              key={t.name}
              className="relative max-md:border-b max-md:border-[var(--color-border)] max-md:py-6 max-md:first:pt-0 max-md:last:border-0 max-md:last:pb-0 md:not-first:before:absolute md:not-first:before:inset-y-0 md:not-first:before:-left-3 md:not-first:before:w-px md:not-first:before:bg-[var(--color-border)]"
            >
              <figure className="flex h-full flex-col justify-between gap-6">
                <blockquote className="text-pretty text-base leading-[1.5] text-[var(--color-fg)]">{t.quote}</blockquote>
                <figcaption className="text-sm leading-[1.5] text-[var(--color-fg-muted)]">
                  <span className="block font-medium text-[var(--color-fg)]">{t.name}</span>
                  {t.role} {t.company}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Section>

      <motion.div data-home="socials" {...block(0.56, reduced)} className="mx-auto flex w-full max-w-[588px] flex-wrap justify-between gap-2 sm:gap-x-6">
        {socials.map((s) => (
          <DirectionalUnderline
            as="a"
            key={s.label}
            href={s.href}
            target={s.href.startsWith("mailto:") ? undefined : "_blank"}
            // Stays at 16px on phones: at 18px the four links no longer fit on one line
            className="group flex items-center text-base font-medium leading-[1.5] text-[var(--color-fg)] max-sm:text-[1rem]"
          >
            {s.label}
            <svg className="ml-[0.3em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </DirectionalUnderline>
        ))}
      </motion.div>

      {modal}
    </div>
  );
}
