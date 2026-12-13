"use client";

import { Cover, testimonials, type HomeProps } from "./shared";
import styles from "./cinema.module.css";

export function Cinema({ experience, socials, studies, onStudyClick }: HomeProps) {
  return (
    <div className={styles.cinema}>
      <section id="work" aria-label="Work" tabIndex={-1} className={styles.reel}>
        {studies.map((study) => (
          <article key={study.slug} className={styles.shot}>
            <a
              className={styles.study}
              href={`/case-studies/${study.slug}`}
              onClick={(event) => onStudyClick(study, event)}
            >
              <div className={styles.caption}>
                <h2><span>{study.title}</span></h2>
                <p>{study.description}</p>
              </div>
              <div className={styles.frame}>
                <Cover study={study} />
              </div>
            </a>
          </article>
        ))}
      </section>

      <section id="experience" tabIndex={-1} aria-labelledby="cinema-credits" className={styles.credits}>
        <h2 id="cinema-credits">Experience</h2>
        <ul>
          {experience.map(({ company, role, period, logo }) => (
            <li key={company} className={styles.credit}>
              <h3>{company}</h3>
              <img src={logo} alt="" width={44} height={44} />
              <p>{role}<span>{period}</span></p>
            </li>
          ))}
        </ul>
      </section>

      <section id="testimonials" aria-label="Testimonials" tabIndex={-1} className={styles.quotes}>
        {testimonials.map(({ name, quote, role, company }) => (
          <figure key={name}>
            <blockquote>“{quote}”</blockquote>
            <figcaption>{name}<span>{role} {company}</span></figcaption>
          </figure>
        ))}
      </section>

      <footer className={styles.footer}>
        {socials.map(({ label, href }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noopener noreferrer"
          >
            <span>{label}</span>
          </a>
        ))}
      </footer>
    </div>
  );
}
