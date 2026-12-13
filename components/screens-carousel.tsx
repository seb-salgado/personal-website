"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { BlossomCarousel, type BlossomCarouselHandle } from "@blossom-carousel/react";
import "@blossom-carousel/react/style.css";

// Placeholders until the real screens are in: give an item a `src` and it replaces the gray.
const screens: { caption: string; src?: string }[] = Array.from({ length: 10 }, () => ({
  caption: "Placeholder",
}));

const SPEED = 30; // px per second
const RAMP = 400; // ms, how gently it picks up speed
const REST = 150; // ms without movement before it takes over again

// Blossom owns the drag, the throw and the endless `repeat`; it has no autoplay, so the
// drift is added here through native scrolling, which is what Blossom is built on.
//
// The screens are rendered twice and the drift jumps back by exactly one set whenever it
// has moved half a set too far. That keeps it away from Blossom's own seam, which skips a
// few pixels: fine in the middle of a fast throw, visible at this speed.
//
// `scale` is relative to a 393×852 phone screen, and `mobileScale` replaces it below 640px.
// Remount (key) to change them: Blossom only measures the slides again when the carousel
// itself resizes, which crossing 640px does.
export function ScreensCarousel({ scale, mobileScale = scale }: { scale: number; mobileScale?: number }) {
  const carousel = useRef<BlossomCarouselHandle>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const el = carousel.current?.element;
    if (!el) return;

    const setWidth = () =>
      (el.children[screens.length] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;

    if (el.scrollLeft === 0) el.scrollTo({ left: setWidth(), behavior: "instant" });
    if (prefersReducedMotion) return;

    let raf = 0;
    let last = 0;
    let lastX = el.scrollLeft;
    let pos = lastX;
    let speed = 0;
    let movedAt = -Infinity;
    let pressed = false;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(now - last, 50);
      last = now;

      // Anything that isn't the drift (drag, throw, swipe, trackpad, arrow keys) wins.
      const x = el.scrollLeft;
      if (pressed || Math.abs(x - lastX) > 0.1) movedAt = now;
      lastX = x;
      if (now - movedAt < REST) {
        speed = 0;
        return;
      }

      const set = setWidth();
      if (set <= 0) return;
      if (speed === 0) pos = x;
      speed += (SPEED - speed) * (1 - Math.exp(-dt / RAMP));
      pos += (speed * dt) / 1000;
      if (pos >= set * 1.5) pos -= set;
      else if (pos < set * 0.5) pos += set;
      el.scrollTo({ left: pos, behavior: "instant" });
      lastX = el.scrollLeft;
    };

    const press = () => { pressed = true; };
    const release = () => { pressed = false; };
    // Touch reports through touch events: pointer events end as soon as a swipe scrolls.
    const onPointerDown = (e: PointerEvent) => { if (e.pointerType !== "touch") press(); };
    const onTouchEnd = (e: TouchEvent) => { if (e.touches.length === 0) release(); };

    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    el.addEventListener("touchstart", press, { passive: true });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);

    // Nothing to animate while it's off screen
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      speed = 0;
      lastX = el.scrollLeft;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    });
    visibility.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      visibility.disconnect();
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      el.removeEventListener("touchstart", press);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [prefersReducedMotion]);

  return (
    <section aria-label="Selected screens">
      {/* The 50% padding is what `repeat` sets once it loads; having it from the start
          avoids a jump. The ! is there because Blossom's styles load after Tailwind's. */}
      <BlossomCarousel
        ref={carousel}
        as="ul"
        repeat
        load="always"
        tabIndex={0}
        className="flex! scroll-auto! px-[50%] focus-visible:-outline-offset-2"
      >
        {[...screens, ...screens].map((screen, i) => (
          // The gap is padding so every slide is the same exact width for the loop
          <li key={i} aria-hidden={i >= screens.length || undefined} className="shrink-0 px-2">
            <figure
              className="flex w-(--screen-mobile) flex-col gap-3 sm:w-(--screen)"
              style={{ "--screen": `${Math.round(393 * scale)}px`, "--screen-mobile": `${Math.round(393 * mobileScale)}px` } as CSSProperties}
            >
              <div className="aspect-[393/852] w-full overflow-hidden rounded-xl bg-[var(--color-border)] dark:bg-[var(--color-surface)]">
                {screen.src && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={screen.src} alt={screen.caption} draggable={false} className="size-full object-cover" />
                )}
              </div>
              <figcaption className="text-sm leading-[1.3] text-[var(--color-fg-muted)]">{screen.caption}</figcaption>
            </figure>
          </li>
        ))}
      </BlossomCarousel>
    </section>
  );
}
