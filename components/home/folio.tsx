"use client";

import { Cover, testimonials, type HomeProps } from "./shared";
import styles from "./folio.module.css";

export function Folio({ studies, onStudyClick, experience, socials }: HomeProps) {
  return (
    <div className={styles.folio}>
      <section id="work" aria-label="Work" tabIndex={-1} className={styles.spread}>
        {studies.map((study) => (
          <a
            key={study.slug}
            className={styles.project}
            href={`/case-studies/${study.slug}`}
            onClick={(event) => onStudyClick(study, event)}
          >
            <div className={styles.plate}>
              <div className={styles.crop}>
                <Cover study={study} />
              </div>
            </div>
            <div className={styles.caption}>
              <h2><span className={styles.ink}>{study.title}</span></h2>
              <p>{study.description}</p>
            </div>
          </a>
        ))}
      </section>

      <section id="experience" tabIndex={-1} aria-labelledby="folio-roles" className={styles.chapter}>
        <h2 id="folio-roles">Experience</h2>
        <ol className={styles.roles}>
          {experience.map(({ period, role, company }) => (
            <li key={company}>
              <p>{period}</p>
              <h3>{company}</h3>
              <p>{role}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="testimonials" tabIndex={-1} aria-labelledby="folio-notes" className={styles.chapter}>
        <h2 id="folio-notes">Testimonials</h2>
        <div className={styles.notes}>
          {testimonials.map(({ name, quote, role, company }) => (
            <figure key={name}>
              <figcaption>
                <strong>{name}</strong>
                <span>{role}</span>
                <span>{company}</span>
              </figcaption>
              <blockquote>“{quote}”</blockquote>
            </figure>
          ))}
        </div>
      </section>

      <footer className={styles.chapter}>
        <h2>Contact</h2>
        <div className={styles.contacts}>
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
        </div>
      </footer>
    </div>
  );
}
