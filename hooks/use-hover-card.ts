import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { animate, useMotionValue, type AnimationPlaybackControls } from "motion/react";
import { useMotionPreference } from "@/hooks/use-motion-preference";

const EASE = [0.23, 1, 0.32, 1] as const;
const GLIDE = { type: "spring", stiffness: 400, damping: 35 } as const;
const HIDE_DELAY = 200;

/** Crossfade between the contents of the card. */
export const cardSwap = { duration: 0.15, ease: EASE };

/** How the card itself appears and leaves. `snapped` hides it at once. */
export function cardMotion(visible: boolean, reduced: boolean, snapped = false) {
  const opacity = visible && !snapped ? 1 : 0;
  const duration = visible ? (reduced ? 0.2 : 0.25) : 0.12;
  return {
    initial: reduced ? { opacity: 0 } : { y: 20, opacity: 0, scale: 0.98, filter: "blur(4px)" },
    animate: reduced
      ? { y: 0, scale: 1, filter: "blur(0px)", opacity }
      : { y: visible ? 0 : 20, scale: visible ? 1 : 0.98, filter: visible ? "blur(0px)" : "blur(4px)", opacity },
    transition: snapped
      ? { duration: 0 }
      : reduced
        ? { duration, ease: EASE }
        : { duration, ease: EASE, scale: { duration: visible ? 0.18 : 0.12, ease: EASE } },
  };
}

// One card shared by several triggers. It stays up while the pointer goes from one to the
// next and glides there, so it doesn't leave and come back each time.
// `place` turns a trigger into the card's position, in whatever space the card is laid out.
export function useHoverCard<Id extends string>(place: (trigger: HTMLElement) => { x: number; y: number }) {
  // `shown` keeps the last content in place while the card fades out
  const [card, setCard] = useState<{ active: Id | null; shown: Id | null; entering: boolean }>({ active: null, shown: null, entering: true });
  const reduced = useMotionPreference();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const showFrame = useRef(0);
  const springs = useRef<AnimationPlaybackControls[]>([]);

  const controls = useMemo(() => {
    const stop = () => {
      springs.current.forEach((spring) => spring.stop());
      springs.current = [];
    };
    const stay = () => clearTimeout(hideTimer.current);
    const cancel = () => {
      stay();
      cancelAnimationFrame(showFrame.current);
    };
    const clear = () => setCard((card) => ({ ...card, active: null }));
    return {
      /** Keep the card up, such as when the pointer reaches the card itself. */
      stay,
      /** Drop anything about to show or hide the card. */
      cancel,
      /** Hide it now. */
      clear,
      /** Start the exit where the card is, even mid-glide or before the first frame. */
      dismiss() {
        cancel();
        stop();
        clear();
      },
      /** Hide it unless the pointer reaches another trigger first. */
      hide(onHide?: () => void) {
        cancel();
        stop();
        hideTimer.current = setTimeout(() => {
          onHide?.();
          clear();
        }, HIDE_DELAY);
      },
      /** Put it somewhere without gliding. */
      jump(to: { x: number; y: number }) {
        stop();
        x.set(to.x);
        y.set(to.y);
      },
      reset() {
        cancel();
        stop();
        x.set(0);
        y.set(0);
        clear();
      },
      dispose() {
        cancel();
        stop();
      },
    };
  }, [x, y]);

  const { cancel, jump, dispose } = controls;
  const { active } = card;
  const show = useCallback((id: Id, trigger: HTMLElement) => {
    cancel();
    const to = place(trigger);
    if (active === null) {
      jump(to);
      // Measure again a frame later, in case a font that just loaded moved the trigger
      showFrame.current = requestAnimationFrame(() => {
        jump(place(trigger));
        setCard({ active: id, shown: id, entering: true });
      });
      return;
    }
    if (reduced) jump(to);
    else springs.current = [animate(x, to.x, GLIDE), animate(y, to.y, GLIDE)];
    setCard({ active: id, shown: id, entering: false });
  }, [active, cancel, jump, place, reduced, x, y]);

  useEffect(() => dispose, [dispose]);

  return { ...card, ...controls, show, x, y, reduced };
}
