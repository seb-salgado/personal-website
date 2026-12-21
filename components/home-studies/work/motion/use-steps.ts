import { useState, type FocusEvent } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import { usePinnedCover } from "../use-pinned-cover";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Splits the distance `pin` travels inside `track` evenly between `count` projects, and writes
    where we are to `--pos` on the pin: 0 is the first project, 1 the second, 0.5 halfway. It
    rests on each project and moves during `share` of the distance around every change. */
export function useSteps(count: number, share: number, onMove?: (pin: HTMLElement) => void) {
  const reduced = useMotionPreference();
  const [pos, setPos] = useState({ active: 0, from: 0, to: 0 });
  const { track, pin } = usePinnedCover((trackEl, pinEl) => {
    const travel = Math.max(1, trackEl.offsetHeight - pinEl.offsetHeight);
    const raw = clamp((pinEl.getBoundingClientRect().top - trackEl.getBoundingClientRect().top) / travel) * count;
    let value = 0;
    for (let change = 1; change < count; change++) value += clamp((raw - change) / share + 0.5);
    if (reduced) value = Math.round(value);
    pinEl.style.setProperty("--pos", String(value));
    onMove?.(pinEl);
    const next = { active: Math.round(value), from: Math.floor(value), to: Math.ceil(value) };
    setPos((last) => last.active === next.active && last.from === next.from && last.to === next.to ? last : next);
  });

  // Text that's out of sight can still get keyboard focus, so bring its project in.
  const show = (index: number) => (event: FocusEvent<HTMLElement>) => {
    if (index === pos.active || !event.currentTarget.matches(":focus-visible")) return;
    // After the browser's own scroll to the focused link
    requestAnimationFrame(() => {
      if (!track.current || !pin.current) return;
      const travel = track.current.offsetHeight - pin.current.offsetHeight;
      const top = track.current.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(pin.current).top);
      window.scrollTo({ top: top + (index / Math.max(1, count - 1)) * travel, behavior: "instant" });
    });
  };

  return { track, pin, active: pos.active, isPlaying: (i: number) => i === pos.from || i === pos.to, show };
}
