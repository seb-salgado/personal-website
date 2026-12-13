"use client";

import { useMotionPreference } from "@/hooks/use-motion-preference";
import { useState } from "react";
import { motion } from "motion/react";
import { Cover, testimonials, type HomeProps } from "./shared";
import styles from "./deck.module.css";

const ease = [0.23, 1, 0.32, 1] as const;

function Prints({ studies, onStudyClick }: Pick<HomeProps, "studies" | "onStudyClick">) {
  const [active, setActive] = useState(0);
  const reduced = useMotionPreference();

  return (
    <section className={styles.work} id="work" aria-label="Work" tabIndex={-1}>
      <div className={styles.fan}>
        {studies.map((study, index) => {
          const front = active === index;
          const side = index === 0 ? -1 : 1;
          return (
            <motion.a
              className={styles.print}
              key={study.slug}
              href={`/case-studies/${study.slug}`}
              aria-label={study.title}
              tabIndex={-1}
              draggable={false}
              initial={false}
              animate={{
                rotate: side * (front ? 0 : 8),
                scale: front ? 1 : 0.86,
                x: side * (front ? 14 : 22) + "%",
                y: front ? "3%" : "-9%",
                zIndex: front ? 2 : 1,
              }}
              transition={{
                duration: reduced ? 0 : 0.46, ease,
                zIndex: { delay: reduced ? 0 : 0.08, duration: 0 },
              }}
              onClick={(event) => {
                if (front || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                  onStudyClick(study, event);
                } else {
                  event.preventDefault();
                  setActive(index);
                }
              }}
              drag={reduced || !front ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.24}
              dragSnapToOrigin
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 46) setActive((active + 1) % studies.length);
              }}
            >
              <div><Cover study={study} /></div>
            </motion.a>
          );
        })}
      </div>
      <div className={styles.list}>
        {studies.map((study, index) => (
          <a
            key={study.slug}
            href={`/case-studies/${study.slug}`}
            data-active={index === active}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setActive(index);
            }}
            onFocus={() => setActive(index)}
            onClick={event => onStudyClick(study, event)}
          >
            {index === active && (
              <motion.span
                layoutId="active-study"
                className={styles.marker}
                transition={{ duration: reduced ? 0 : 0.32, ease }}
              />
            )}
            <h2>{study.title}</h2>
            <p>{study.description}</p>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Deck({ experience, socials, studies, onStudyClick }: HomeProps) {
  const reduced = useMotionPreference();
  return (
    <div className={styles.deck}>
      <Prints studies={studies} onStudyClick={onStudyClick} />
      <section id="experience" tabIndex={-1} aria-labelledby="deck-experience">
        <h2 id="deck-experience">Experience</h2>
        <ol className={styles.timeline}>
          {experience.map(({ role, company, period, logo }) => (
            <li key={company}>
              <img src={logo} alt="" width={52} height={52} />
              <h3>{company}</h3>
              <p>{role}</p>
              <p>{period}</p>
            </li>
          ))}
        </ol>
      </section>
      <section id="testimonials" tabIndex={-1} aria-labelledby="deck-testimonials">
        <h2 id="deck-testimonials">Testimonials</h2>
        <div className={styles.letters}>
          {testimonials.map(({ name, quote, role, company }, index) => (
            <motion.figure
              key={name}
              initial={false}
              whileInView={reduced ? undefined : { rotate: (index - 1) * 2.5, y: index === 1 ? -10 : 4 }}
              transition={{ duration: 0.6, ease }}
              viewport={{ once: true, amount: 0.35 }}
            >
              <blockquote>{quote}</blockquote>
              <figcaption><h3>{name}</h3>{role} {company}</figcaption>
            </motion.figure>
          ))}
        </div>
      </section>
      <footer className={styles.footer}>
        {socials.map(({ label, href }) => (
          <a
            key={href}
            href={href}
            target={href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noopener noreferrer"
          >
            {label}
          </a>
        ))}
      </footer>
    </div>
  );
}
