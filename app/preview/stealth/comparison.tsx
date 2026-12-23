"use client";

import { useState } from "react";
import { ExperienceList } from "@/components/home-studies/experience";
import { StealthCover, halftones, originals, palettes, type Treatment } from "@/components/home-studies/stealth-cover";
import study from "@/components/home-studies/study.module.css";
import s from "./comparison.module.css";

const groups = {
  colors: { title: "Corner drift", treatments: palettes },
  light: { title: "Light halftones", treatments: halftones },
  original: { title: "Stealth Startup", treatments: originals },
};

export function Comparison({ group }: { group: keyof typeof groups }) {
  const { title, treatments } = groups[group];
  const options = Object.entries(treatments) as [Treatment, string][];
  const [selected, setSelected] = useState<Treatment | undefined>(group === "colors" ? undefined : options[0][0]);
  const [pinned, setPinned] = useState(true);

  return (
    <main className={`${study.page} ${s.page}`} data-study="30" data-footer="paired-still" data-typography="montreal" data-font="neue-montreal" data-sections="stacked">
      <div className={s.example}>
        <ExperienceList treatment={selected} pinned={!!selected && pinned} />
      </div>
      <section className={`study-width ${s.options}`} aria-label="Stealth Startup hover previews">
        <div className={s.header}>
          <h1>{title}</h1>
          <button type="button" className={s.none} aria-pressed={!selected} onClick={() => setSelected(undefined)}>
            No hover
          </button>
          <label>
            <input type="checkbox" disabled={!selected} checked={!!selected && pinned} onChange={(event) => setPinned(event.target.checked)} />
            Keep preview open
          </label>
        </div>
        <div className={s.gallery} data-original={group === "original"}>
          {options.map(([id, name], i) => (
            <button type="button" key={id} aria-pressed={selected === id} onClick={() => {
              setSelected(id);
              setPinned(true);
            }}>
              <span className={s.sample} aria-hidden>
                <StealthCover treatment={id} />
              </span>
              <span className={s.caption}><span>0{i + 1}</span> {name}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
