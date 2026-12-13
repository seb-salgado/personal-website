"use client";

import { useMotionPreference } from "@/hooks/use-motion-preference";
import { motion, useSpring } from "motion/react";
import { useState, type PointerEvent } from "react";
import { Cover, testimonials, type HomeProps } from "./shared";
import styles from "./diptych.module.css";

const glide = { stiffness: 220, damping: 29 };
const ease = [0.23, 1, 0.32, 1] as const;

function Plate({ study, onStudyClick }: Pick<HomeProps, "onStudyClick"> & {
  study: HomeProps["studies"][number];
}) {
  const reduced = useMotionPreference();
  const x = useSpring(0, glide);
  const y = useSpring(0, glide);
  const zoom = useSpring(1, glide);

  // The image moves inside a fixed aperture. All three springs share the same
  // response, keeping the image edges outside the aperture even on a quick exit.
  function inspect(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    zoom.set(1.09);
    x.set((rect.left + rect.width / 2 - event.clientX) * 0.08);
    y.set((rect.top + rect.height / 2 - event.clientY) * 0.08);
  }

  function reset() {
    zoom.set(1);
    x.set(0);
    y.set(0);
  }

  return (
    <a
      href={`/case-studies/${study.slug}`}
      className={styles.project}
      onClick={(event) => onStudyClick(study, event)}
    >
      <div
        className={styles.frame}
        onPointerMove={inspect}
        onPointerLeave={reset}
        onPointerCancel={reset}
      >
        <motion.div className={styles.print} style={reduced ? undefined : { x, y, scale: zoom }}>
          <Cover study={study} />
        </motion.div>
      </div>
      <h2><span className={styles.ink}>{study.title}</span></h2>
      <p>{study.description}</p>
    </a>
  );
}

function Voices() {
  const [active, setActive] = useState(0);
  const reduced = useMotionPreference();

  return (
    <section id="testimonials" tabIndex={-1} aria-labelledby="voices-heading">
      <h2 id="voices-heading">Testimonials</h2>
      <div className={styles.authors} role="group" aria-labelledby="voices-heading">
        {testimonials.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            onClick={() => setActive(index)}
            aria-pressed={active === index}
            aria-controls="diptych-quote"
          >
            {name}
            {active === index && (
              <motion.span
                className={styles.marker}
                layoutId="diptych-marker"
                transition={{ duration: reduced ? 0 : 0.28, ease }}
              />
            )}
          </button>
        ))}
      </div>
      {/* Stacking at one grid coordinate reserves exactly the tallest text
          across breakpoints, keeping the footer still while reading. */}
      <div className={styles.quotes} id="diptych-quote" aria-live="polite" aria-atomic="true">
        {testimonials.map((item, index) => (
          <figure key={item.name} aria-hidden={active !== index}>
            <blockquote>{item.quote}</blockquote>
            <figcaption>{item.role} {item.company}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Diptych({ experience, socials, studies, onStudyClick }: HomeProps) {
  return (
    <div className={styles.sheet}>
      <section id="work" aria-label="Work" tabIndex={-1} className={styles.pair}>
        {studies.map((study) => (
          <Plate key={study.slug} study={study} onStudyClick={onStudyClick} />
        ))}
      </section>

      <div className={styles.pair}>
        <section id="experience" tabIndex={-1} aria-labelledby="experience-heading">
          <h2 id="experience-heading">Experience</h2>
          <ul className={styles.positions}>
            {experience.map(({ company, role, period }) => (
              <li key={company}>
                <span>{company}</span>
                <span>{role}</span>
                <span>{period}</span>
              </li>
            ))}
          </ul>
        </section>

        <Voices />
      </div>

      <footer className={styles.footer}>
        {socials.map(({ label, href }) => (
          <a
            key={href}
            href={href}
            target={href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noopener noreferrer"
          >
            <span className={styles.ink}>{label}</span>
          </a>
        ))}
      </footer>
    </div>
  );
}
