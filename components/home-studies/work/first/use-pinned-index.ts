import { useEffect, useRef, useState, type RefObject } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";

/** Which of `count` items is showing while `pin` is stuck inside `track`. Each one gets an equal
    share of the distance `pin` travels, so the first and last always get their turn. */
export function usePinnedIndex(count: number) {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!track.current || !pin.current || !pin.current.offsetHeight) return;
      const box = track.current.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(pin.current).top) || 0;
      const progress = (top - box.top) / Math.max(1, box.height - pin.current.offsetHeight);
      setActive(Math.min(count - 1, Math.max(0, Math.floor(progress * count))));
    };
    const request = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [count]);

  return { track, pin, active };
}

/** Plays only the video being shown, and only on screen. Motion off keeps the poster. */
export function usePlayback(ref: RefObject<HTMLVideoElement | null>, active: boolean) {
  const reduced = useMotionPreference();
  useEffect(() => {
    const video = ref.current;
    if (!video || !active || reduced) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [ref, active, reduced]);
}
