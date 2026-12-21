import { useRef, type CSSProperties } from "react";
import { CaseStudyCover } from "@/components/case-study-card";
import { PHONE, PHONE_SCREEN, type Screen } from "@/components/screens-carousel";
import type { CaseStudyCardData } from "@/lib/case-study-cards";
import { usePlayback } from "./use-pinned-index";
import s from "./work.module.css";

export function Cover({ study, active = true }: { study: CaseStudyCardData; active?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  usePlayback(ref, active);
  return <CaseStudyCover study={study} layout="horizontal" videoRef={ref} />;
}

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;
const opening: CSSProperties = {
  left: percent(PHONE_SCREEN.x, PHONE.width),
  top: percent(PHONE_SCREEN.y, PHONE.height),
  width: percent(PHONE_SCREEN.width, PHONE.width),
  height: percent(PHONE_SCREEN.height, PHONE.height),
  borderRadius: `${percent(PHONE_SCREEN.radius, PHONE_SCREEN.width)} / ${percent(PHONE_SCREEN.radius, PHONE_SCREEN.height)}`,
};

/** A whole phone or desktop window, sized by its parent's height or width. Uses the carousel's files. */
export function Device({ screen, active = true }: { screen: Screen; active?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  usePlayback(ref, active);
  const { src, video, desktop, av1 } = screen;

  if (!video) return <img className={desktop ? s.desktop : s.phone} src={src} alt="" loading="lazy" draggable={false} />;

  const player = (
    <video ref={ref} className={desktop ? s.desktop : undefined} style={desktop ? undefined : opening} poster={src} muted loop playsInline preload="none">
      {desktop && (
        <>
          <source src={`${video}.webm`} type={`video/webm; codecs="${av1 ? "av01.0.12M.10" : "vp09.01.51.08.03"}"`} media="(min-width: 640px)" />
          <source src={`${video}-mobile.mp4`} type="video/mp4" media="(max-width: 639px)" />
        </>
      )}
      <source src={`${video}.mp4`} type="video/mp4" />
    </video>
  );
  if (desktop) return player;
  return (
    <div className={s.phone}>
      {player}
      <img src="/assets/carousel/bezel.webp" alt="" draggable={false} />
    </div>
  );
}
