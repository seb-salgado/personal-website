"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import type { Clip as ClipData } from "./content";
import s from "./study.module.css";

/** A looping recording, in the phone or on its own. It plays while it's near the screen and has a
    pause button, since motion next to text gets in the way of reading. With reduced motion it
    waits for the button. The button sits in the corner of the nearest panel. */
export function Clip({ src, poster, label, phone = true }: ClipData & { phone?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useMotionPreference();
  // null until the reader picks
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const wanted = choice ? choice === "play" : !reduced;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!wanted) {
      video.pause();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [wanted]);

  const video = (
    <video ref={ref} muted loop playsInline preload="none" poster={poster} aria-label={label} className={phone ? s.screen : s.film}>
      <source src={src} type="video/mp4" />
    </video>
  );
  return (
    <>
      {phone ? <div className={s.phone}>{video}<Bezel /></div> : video}
      <button type="button" className={s.pause} aria-label={`${wanted ? "Pause" : "Play"} video: ${label}`} onClick={() => setChoice(wanted ? "pause" : "play")}>
        {wanted ? <Pause aria-hidden /> : <Play aria-hidden />}
      </button>
    </>
  );
}

export function Bezel() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/assets/tipple/bezel.png" alt="" draggable={false} className={s.bezel} />;
}
