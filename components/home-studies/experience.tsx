"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cardMotion, cardSwap, useHoverCard } from "@/hooks/use-hover-card";
import { experience } from "@/lib/home-content";
import { StealthCover, type Treatment } from "./stealth-cover";
import s from "./experience.module.css";

// The card is laid out inside the list, so it scrolls with the rows.
const besideRow = (row: HTMLElement) => ({ x: 0, y: row.offsetTop + row.offsetHeight / 2 });

export function ExperienceList({ treatment, pinned = false }: { treatment?: Treatment; pinned?: boolean }) {
  const card = useHoverCard<string>(besideRow);
  const first = useRef<HTMLLIElement>(null);
  const startup = experience[0].company;
  const note = treatment === "private" && card.shown === startup;
  const { active, show, clear } = card;
  const [staticRow, setStaticRow] = useState(false);
  const fadeInPlace = staticRow && !active;
  const motionProps = cardMotion(active !== null && !note, card.reduced || fadeInPlace);

  // The comparison page can keep the first preview visible between hovers.
  useEffect(() => {
    if (pinned && !active && first.current) show(startup, first.current);
  }, [pinned, active, show, startup]);
  useEffect(() => {
    if (!pinned) clear();
  }, [pinned, clear]);

  return (
    <section id="experience" tabIndex={-1} aria-labelledby="experience-heading">
      <div className="study-width">
        <h2 className={`study-heading ${s.heading}`} id="experience-heading">Experience</h2>
        <div className={s.list}>
          <ul onMouseLeave={() => {
            if (pinned && first.current) card.show(startup, first.current);
            else card.hide();
          }}>
            {experience.map(({ company, role, period, image }) => (
              <li
                key={company}
                ref={company === startup ? first : undefined}
                className={s.row}
                onMouseEnter={(event) => {
                  setStaticRow(!image && !treatment);
                  if (image || treatment) card.show(company, event.currentTarget);
                  else card.dismiss();
                }}
              >
                <span className={s.period}>{period.replace(/(\d\d)'$/, "20$1")}</span>
                <span className={s.company}>{company}</span>
                <span className={s.role}>{role}</span>
              </li>
            ))}
          </ul>
          <motion.div className={s.anchor} style={{ x: card.x, y: card.y }} aria-hidden>
            <motion.div
              className={s.card}
              {...motionProps}
              transition={fadeInPlace ? { duration: 0.18, ease: "easeOut" } : motionProps.transition}
            >
              {experience.map(({ company, image }) => (image || treatment) && (
                <motion.div
                  key={company}
                  className={s.cover}
                  initial={false}
                  animate={{ opacity: card.shown === company ? 1 : 0 }}
                  transition={card.entering ? { duration: 0 } : cardSwap}
                >
                  {image ? <img src={image} alt="" loading="lazy" /> : treatment && treatment !== "private" && (
                    <StealthCover treatment={treatment} active={active === company} />
                  )}
                </motion.div>
              ))}
            </motion.div>
            {treatment === "private" && (
              <motion.div className={s.note} {...cardMotion(active !== null && note, card.reduced)}>
                <StealthCover treatment="private" />
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
