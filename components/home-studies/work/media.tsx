import { useRef } from "react";
import { CaseStudyCover } from "@/components/case-study-card";
import type { Screen } from "@/components/screens-carousel";
import type { CaseStudyCardData } from "@/lib/case-study-cards";
import { usePlayback } from "./use-pinned-cover";
import s from "./work.module.css";

export function Cover({ study, active = true }: { study: CaseStudyCardData; active?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  usePlayback(ref, active);
  return <CaseStudyCover study={study} layout="horizontal" videoRef={ref} />;
}

/** A project without a case study cover: its carousel screen, centered on the cover's gray. */
export function ScreenCover({ screen, active = true }: { screen: Screen; active?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  usePlayback(ref, active);
  const { src, video, desktop, av1 } = screen;
  if (!video) return <img className={desktop ? s.desktop : s.phone} src={src} alt="" loading="lazy" draggable={false} />;
  return (
    <video ref={ref} className={s.desktop} poster={src} muted loop playsInline preload="none">
      <source src={`${video}.webm`} type={`video/webm; codecs="${av1 ? "av01.0.12M.10" : "vp09.01.51.08.03"}"`} media="(min-width: 640px)" />
      <source src={`${video}-mobile.mp4`} type="video/mp4" media="(max-width: 639px)" />
      <source src={`${video}.mp4`} type="video/mp4" />
    </video>
  );
}
