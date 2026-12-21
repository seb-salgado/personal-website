import { useEffect, useRef, type RefObject } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";

/** Calls `onScroll` with the scrolling `track` and the `pin` that stays put inside it, once per
    frame while the page moves. Skipped on small windows, where nothing is pinned. */
export function usePinnedCover(onScroll: (track: HTMLElement, pin: HTMLElement) => void) {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const callback = useRef(onScroll);
  useEffect(() => { callback.current = onScroll; });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (track.current && pin.current?.offsetHeight) callback.current(track.current, pin.current);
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
  }, []);

  return { track, pin };
}

/** Plays only the video being shown, and only on screen. Reduced motion keeps the poster. */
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
