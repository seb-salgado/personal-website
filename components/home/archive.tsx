"use client";

import { useState } from "react";
import { Cover, testimonials, type HomeProps } from "./shared";
import styles from "./archive.module.css";

function Position({ job }: { job: HomeProps["experience"][number] }) {
  const label = (
    <>
      <img className={styles.logo} src={job.logo} alt="" width={38} height={38} />
      <span>
        <strong>{job.company}</strong>
        <span className={styles.role}>{job.role}</span>
      </span>
      <span className={styles.leader} />
      <span className={styles.period}>{job.period}</span>
    </>
  );

  if (!job.image) return <div className={styles.row}>{label}</div>;

  return (
    <details className={styles.job} name="archive-job">
      <summary className={styles.row}>{label}</summary>
      <img className={styles.sample} loading="lazy" src={job.image} alt={job.company} />
    </details>
  );
}

function Notes() {
  const [active, setActive] = useState(0);

  return (
    <section id="testimonials" tabIndex={-1} aria-labelledby="archive-testimonials">
      <h2 id="archive-testimonials">Testimonials</h2>
      <div className={styles.stack} style={{ paddingBottom: `calc(${testimonials.length - 1} * var(--tab))` }}>
        {testimonials.map(({ name, role, company, quote }, index) => {
          const selected = index === active;
          const panel = `archive-note-${index}`;
          return (
            <div
              key={name}
              className={styles.note}
              data-after={index > active}
              style={{ top: `calc(${index} * var(--tab))` }}
            >
              <button
                type="button"
                aria-expanded={selected}
                aria-disabled={selected}
                aria-controls={panel}
                onClick={() => setActive(index)}
              >
                <strong>{name}</strong>
                <span>{role} {company}</span>
              </button>
              <blockquote id={panel} aria-hidden={!selected}>{quote}</blockquote>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Archive({ studies, onStudyClick, experience, socials }: HomeProps) {
  return (
    <div className={styles.archive}>
      <section id="work" aria-label="Work" tabIndex={-1}>
        {studies.map((study) => (
          <a
            key={study.slug}
            className={styles.project}
            href={`/case-studies/${study.slug}`}
            onClick={(event) => onStudyClick(study, event)}
          >
            <div className={styles.caption}>
              <h2>{study.title}</h2>
              <p>{study.description}</p>
            </div>
            <div className={styles.thumb}>
              <div className={styles.print}>
                <Cover study={study} />
              </div>
            </div>
          </a>
        ))}
      </section>

      <section id="experience" tabIndex={-1} aria-labelledby="archive-experience">
        <h2 id="archive-experience">Experience</h2>
        <ul>
          {experience.map((job) => (
            <li key={job.company}><Position job={job} /></li>
          ))}
        </ul>
      </section>

      <Notes />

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
