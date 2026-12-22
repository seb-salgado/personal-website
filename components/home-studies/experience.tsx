"use client";

import { motion } from "motion/react";
import { TextShimmer } from "@/components/motion-primitives/text-shimmer";
import { cardMotion, cardSwap, useHoverCard } from "@/hooks/use-hover-card";
import { experience } from "@/lib/home-content";
import s from "./experience.module.css";

// The card is laid out inside the list, so it scrolls with the rows.
const besideRow = (row: HTMLElement) => ({ x: 0, y: row.offsetTop + row.offsetHeight / 2 });

export function ExperienceList() {
  const card = useHoverCard<string>(besideRow);
  return (
    <section id="experience" tabIndex={-1} aria-labelledby="experience-heading">
      <div className="study-width">
        <h2 className={`study-heading ${s.heading}`} id="experience-heading">Experience</h2>
        <div className={s.list}>
          <ul>
            {experience.map(({ company, role, period }) => (
              <li
                key={company}
                className={s.row}
                onMouseEnter={(event) => card.show(company, event.currentTarget)}
                onMouseLeave={() => card.hide()}
              >
                <span className={s.period}>{period.replace(/(\d\d)'$/, "20$1")}</span>
                <span className={s.company}>{company}</span>
                <span className={s.role}>{role}</span>
              </li>
            ))}
          </ul>
          <motion.div className={s.anchor} style={{ x: card.x, y: card.y }} aria-hidden>
            <motion.div className={s.card} {...cardMotion(card.active !== null, card.reduced)}>
              {experience.map(({ company, image }) => (
                <motion.div
                  key={company}
                  className={s.cover}
                  initial={false}
                  animate={{ opacity: card.shown === company ? 1 : 0 }}
                  transition={card.entering ? { duration: 0 } : cardSwap}
                >
                  {image ? <img src={image} alt="" loading="lazy" /> : <TextShimmer>Coming soon</TextShimmer>}
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
