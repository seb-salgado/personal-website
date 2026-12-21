"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Plus } from "lucide-react";
import { useInView } from "motion/react";
import { testimonials } from "@/components/testimonials";
import { playReveal } from "@/components/home-reveal/variants";
import { Words } from "@/components/home-reveal/words";
import { experience } from "@/lib/home-content";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import styles from "./people.module.css";
import type { Study } from "./types";

type Props = { study: Study };

export function Experience({ study }: Props) {
  return (
    <section id="experience" tabIndex={-1} aria-labelledby="experience-heading" className={styles.jobs} data-look={study}>
      <div className="study-width">
        <h2 className="study-heading" id="experience-heading">Experience</h2>
        <ul className={styles.table}>
          {experience.map(({ company, period, role, logo, image, description }) => {
            const expandable = Boolean(description || image);
            const cells = (
              <>
                <span className={styles.company}>
                  {(study === 18 || study === 19) && <img src={logo} alt="" width="32" height="32" />}
                  {company}
                </span>
                <span className={styles.role}>{role}</span>
                <span className={styles.period}>{period.replace(/(\d\d)'$/, "20$1")}</span>
                {expandable
                  ? <Plus className={styles.plus} size={18} strokeWidth={1.5} aria-hidden />
                  : <span className={styles.current} aria-hidden />}
              </>
            );
            return (
              <li key={company}>
                {expandable ? (
                  <details>
                    <summary className={styles.row}>
                      {cells}
                      {(study === 15 || study === 17) && image && (
                        <img className={styles.preview} alt="" src={image} loading="lazy" />
                      )}
                    </summary>
                    <div className={styles.detail}>
                      {image && <img alt={company + " design work"} src={image} loading="lazy" />}
                      <p>{description}</p>
                    </div>
                  </details>
                ) : <div className={styles.row}>{cells}</div>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Credit({ person }: { person: (typeof testimonials)[number] }) {
  const { name, company, role } = person;
  const words = name.split(" ");
  return (
    <span className={styles.credit}>
      <span className={styles.initials} aria-hidden>{words[0][0]}{words[words.length - 1][0]}</span>
      <span>
        <strong>{name}</strong>
        {role} · {company.replace(/^@ /, "")}
      </span>
    </span>
  );
}

function QuoteSlider({ study, rise }: Props & { rise: boolean }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const visible = useInView(stage, { amount: 0.5 });
  const reduced = useMotionPreference();
  const timed = !reduced && study === 15;
  const current = useRef<HTMLElement>(null);
  const previous = useRef(active);
  useLayoutEffect(() => {
    const changed = previous.current !== active;
    previous.current = active;
    if (!changed || !rise || reduced || !current.current) return;
    const reveal = playReveal(current.current, 1, { reduced, rate: 1, quick: false });
    // A swipe or another click can replace the quote mid-reveal.
    reveal.hero.catch(() => {});
    return reveal.stop;
  }, [active, rise, reduced]);
  const count = testimonials.length;
  const start = useRef<number | null>(null);
  const choose = (index: number) => {
    setPaused(true);
    setActive((index + count) % count);
  };

  return (
    <div className={styles.slider} ref={stage}>
      {study === 18 && (
        <div className={styles.authors}>
          {testimonials.map((person, i) => (
            <button type="button" key={person.name} aria-pressed={i === active} onClick={() => choose(i)}>
              <Credit person={person} />
            </button>
          ))}
        </div>
      )}
      {/* Overlay the slides so the tallest quote reserves space even when hidden. */}
      <div
        className={styles.slides}
        aria-live={timed && !paused ? "off" : "polite"}
        aria-atomic="true"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          start.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerCancel={() => { start.current = null; }}
        onPointerUp={(event) => {
          const delta = event.clientX - (start.current ?? event.clientX);
          if (Math.abs(delta) > 48) choose(active - Math.sign(delta));
          start.current = null;
        }}
      >
        {testimonials.map((person, i) => (
          <figure key={person.name} aria-hidden={i !== active} ref={i === active ? current : undefined}>
            {rise && <figcaption data-reveal-word><Credit person={person} /></figcaption>}
            <blockquote><Words on={rise}>{`“${person.quote}”`}</Words></blockquote>
            {!rise && <figcaption><Credit person={person} /></figcaption>}
          </figure>
        ))}
      </div>
      {study !== 18 && (
        <div className={styles.controls}>
          {study === 15 && testimonials.map(({ name }, i) => (
            <button
              type="button"
              key={name}
              aria-pressed={active === i}
              aria-label={`Show testimonial from ${name}`}
              className={styles.marker}
              onClick={() => choose(i)}
              onFocus={(event) => { if (event.target.matches(":focus-visible")) setPaused(true); }}
            >
              <span>
                {i === active && (
                  <span
                    style={{ animationPlayState: visible && !paused ? "running" : "paused" }}
                    onAnimationEnd={() => setActive((i + 1) % count)}
                  />
                )}
              </span>
            </button>
          ))}
          {timed && (
            <button type="button" className={styles.round} aria-label={paused ? "Play testimonials" : "Pause testimonials"} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
            </button>
          )}
          <button type="button" className={styles.round} aria-label="Previous testimonial" onClick={() => choose(active - 1)}>
            <ArrowLeft size={18} strokeWidth={1.5} />
          </button>
          {study === 16 && <span className={styles.counter}>{active + 1} / {count}</span>}
          <button type="button" className={styles.round} aria-label="Next testimonial" onClick={() => choose(active + 1)}>
            <ArrowRight size={18} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}

export function Quotes({ study, plain }: Props & { plain: boolean }) {
  return (
    <section id="testimonials" tabIndex={-1} aria-labelledby="testimonials-heading" className={styles.quotes} data-look={study} data-plain={plain || undefined}>
      <div className="study-width">
        <h2 className="study-heading" id="testimonials-heading">Testimonials</h2>
        {study === 17 || study === 19 ? (
          <div className={styles.collection}>
            {testimonials.map((person) => (
              <figure key={person.name}>
                <blockquote>“{person.quote}”</blockquote>
                <figcaption><Credit person={person} /></figcaption>
              </figure>
            ))}
          </div>
        ) : <QuoteSlider study={study} rise={plain} />}
      </div>
    </section>
  );
}
