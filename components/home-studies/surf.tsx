"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import SurfDevice, { surfClipCount, surfStill, type SurfDeviceHandle } from "@/components/surf-device";
import type { Study } from "./types";
import s from "./surf.module.css";

const treatments = { 15: s.sky, 16: s.margin, 17: s.prints, 18: s.night, 19: s.ocean };

export function Surf({ study, blocked }: { study: Study; blocked: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const player = useRef<SurfDeviceHandle>(null);
  const near = useInView(box, { margin: "320px 0px", once: true });
  const visible = useInView(box);
  const [hidden, setHidden] = useState(false);
  const [clip, setClip] = useState(0);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 420));
    observer.observe(box.current!);
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <section id="surf" aria-label="Surf videos" tabIndex={-1}
      className={`${s.section} ${treatments[study]}`} data-visible={visible}>
      {study === 15 && <h2><span>Gone</span>{" "}<span>surfing.</span></h2>}
      {study === 17 && <h2>Just one more wave.</h2>}
      {study === 19 && <>
        {near && <img className={s.backdrop} src={surfStill(3, 1920)} alt="" />}
        <h2>When I’m not designing,<br />I’m out here.</h2>
      </>}
      <div className={s.box} ref={box}>
        {study === 17 && near && [-1, 1].map(step => {
          const index = (clip + step + surfClipCount) % surfClipCount;
          return (
            <button type="button" className={step < 0 ? s.left : s.right} key={step}
              aria-label={step < 0 ? "Watch previous surf clip" : "Watch next surf clip"}
              onClick={() => player.current?.selectClip(index)}>
              <img src={surfStill(index, 640)} alt="" />
              <span>0{index + 1}</span>
            </button>
          );
        })}
        <div className={s.device}>
          <div className={s.scale} style={{ transform: `scale(${scale})` }}>
            {near && <SurfDevice ref={player} active={visible && !hidden && !blocked} onClipChange={setClip} />}
          </div>
        </div>
      </div>
      {study === 16 && <p>Where you’ll find me on a good swell.</p>}
      {study === 18 && <p>Off duty, on a board <span>0{clip + 1} / 0{surfClipCount}</span></p>}
    </section>
  );
}
