"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { useReducedMotion } from "motion/react";
import { BlossomCarousel, type BlossomCarouselHandle } from "@blossom-carousel/react";
import "@blossom-carousel/react/style.css";
import { DirectionalUnderline } from "@/components/ui/directional-underline";
import { cn } from "@/lib/utils";

export type Screen = { caption: string; src: string; video?: string; href: string; desktop?: boolean; av1?: boolean };

// Each `src` is a phone mockup on a transparent background, exported at 1800×3680.
// With a `video` (a path without its extension) both are only what's on the phone's screen,
// and the bezel image goes on top. Don't bake the bezel into a transparent video: Safari
// on iPhone draws the color hidden in its transparent parts.
// A `desktop` screen is a bare 8:5 screenshot, shown as tall as the phones. Its
// `video` comes in three files: the .webm keeps full color detail (4:4:4) so small text on
// color stays sharp, the .mp4 is for Safari, and the -mobile.mp4 is smaller, for phones.
// Every .mp4 has to be H.264 level 5.2 or lower: iPhones may not play anything above. With `av1` the .webm is AV1
// instead, which can redraw film grain while playing: as real pixels it's 10× the size.
export const screens: Screen[] = [
  {
    caption: "Leti",
    src: "/assets/carousel/leti.webp",
    video: "/assets/carousel/leti",
    href: "https://apps.apple.com/us/app/leti-talk-reflect-grow/id6748580304",
  },
  { caption: "HYBRD", src: "/assets/carousel/hybrd.webp", href: "https://www.hybrd.com/" },
  {
    caption: "UI Sound Lab",
    src: "/assets/carousel/ui-sound-lab.webp",
    video: "/assets/carousel/ui-sound-lab",
    href: "https://ui-sound-lab.sebsalgado.com/",
    desktop: true,
  },
  {
    caption: "Tipple",
    src: "/assets/carousel/tipple.webp",
    video: "/assets/carousel/tipple",
    href: "https://apps.apple.com/us/app/tipple-alcohol-moderation-pet/id6762130998",
  },
  {
    caption: "Padmé",
    src: "/assets/carousel/padme.webp",
    href: "https://medium.com/@sebastiaosalgado/redesigning-padm%C3%A9s-edge-ai-platform-83e4a6e38398",
    desktop: true,
  },
  {
    caption: "Shader Playground",
    src: "/assets/carousel/shader-playground.webp",
    video: "/assets/carousel/shader-playground",
    href: "https://shader-playground.sebsalgado.com/",
    desktop: true,
    av1: true,
  },
];

export const PHONE = { width: 1800, height: 3680 };
// The part of the mockup the video covers: the bezel's opening plus a bit, so its edge is
// always behind the solid ring.
export const PHONE_SCREEN = { x: 80, y: 80, width: 1640, height: 3520, radius: 240 };
const DESKTOP = { width: 7680, height: 4800 };
const DESKTOP_FRAME = "rounded-xl outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10";

// Whole pixels, because Blossom measures the slides in whole pixels.
const screenWidth = (scale: number, desktop?: boolean) => {
  const phone = Math.round(393 * scale);
  return desktop ? Math.round(((phone * PHONE.height) / PHONE.width) * (DESKTOP.width / DESKTOP.height)) : phone;
};

const GAP = 16; // px between slides, half on each side (px-2)
const LOOPS = 20; // how many times the slides fit in the track

const SPEED = 30; // px per second
const RAMP = 400; // ms, how gently it picks up speed
const REST = 150; // ms without movement before it takes over again

// Plays only while it's on screen, or about to be, so it has time to load: every screen is
// in the page twice.
function ScreenVideo({ video, poster, label, desktop, av1 }: { video: string; poster?: string; label: string; desktop?: boolean; av1?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;
    const rail = el.closest("ul");
    let near = false;
    let onPage = false;
    const update = () => {
      if (near && onPage) el.play().catch(() => {});
      else el.pause();
    };
    // A quick swipe can report several changes at once; only the last one counts
    const slide = new IntersectionObserver(
      (entries) => { near = entries[entries.length - 1].isIntersecting; update(); },
      { root: rail, rootMargin: "0px 50%" }
    );
    const page = new IntersectionObserver(
      (entries) => { onPage = entries[entries.length - 1].isIntersecting; update(); },
      { rootMargin: "50% 0px" }
    );
    slide.observe(el);
    if (rail) page.observe(rail);
    // In case the first try came too early
    el.addEventListener("canplay", update);
    return () => {
      slide.disconnect();
      page.disconnect();
      el.removeEventListener("canplay", update);
      el.pause();
    };
  }, [prefersReducedMotion]);

  const player = (
    <video
      ref={ref}
      aria-label={label}
      poster={poster}
      width={(desktop ? DESKTOP : PHONE_SCREEN).width}
      height={(desktop ? DESKTOP : PHONE_SCREEN).height}
      muted
      loop
      playsInline
      preload="metadata"
      className={desktop ? cn("h-auto w-full", DESKTOP_FRAME) : "absolute max-w-none"}
      style={
        desktop
          ? undefined
          : {
              left: `${(PHONE_SCREEN.x / PHONE.width) * 100}%`,
              top: `${(PHONE_SCREEN.y / PHONE.height) * 100}%`,
              width: `${(PHONE_SCREEN.width / PHONE.width) * 100}%`,
              height: `${(PHONE_SCREEN.height / PHONE.height) * 100}%`,
              borderRadius: `${(PHONE_SCREEN.radius / PHONE_SCREEN.width) * 100}% / ${(PHONE_SCREEN.radius / PHONE_SCREEN.height) * 100}%`,
            }
      }
    >
      {desktop && (
        <>
          <source
            src={`${video}.webm`}
            type={`video/webm; codecs="${av1 ? "av01.0.12M.10" : "vp09.01.51.08.03"}"`}
            media="(min-width: 640px)"
          />
          <source src={`${video}-mobile.mp4`} type="video/mp4" media="(max-width: 639px)" />
        </>
      )}
      <source src={`${video}.mp4`} type="video/mp4" />
    </video>
  );

  if (desktop) return player;
  return (
    <div className="relative">
      {player}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/carousel/bezel.webp" alt="" {...PHONE} draggable={false} className="relative h-auto w-full" />
    </div>
  );
}

// The length of the track after the slides, which are in it twice
const runway = (scale: number) =>
  (LOOPS - 1) * 2 * screens.reduce((sum, screen) => sum + screenWidth(scale, screen.desktop) + GAP, 0);

// Blossom owns the drag and the throw; it has no autoplay, so the drift is added here
// through native scrolling, which is what Blossom is built on.
//
// The endless loop is ours too. Blossom's `repeat` jumps back when a swipe gets to the end,
// and places the slides a frame later, so the carousel went blank for a moment; on iPhone
// the jump also stopped the swipe. Here the track is many loops long and starts in the
// middle, and every slide moves to the spot closest to what's on screen. They move while
// they're far out of view, and nothing has to jump during a swipe.
//
// `scale` is relative to a 393px wide phone, and `mobileScale` replaces it below 640px.
// Remount (key) to change them: Blossom only measures the slides again when the carousel
// itself resizes, which crossing 640px does.
//
// It doesn't drift while `holdDrift` is true: that's for a reveal that places the slides itself.
export function ScreensCarousel({ scale, mobileScale = scale, holdDrift }: { scale: number; mobileScale?: number; holdDrift?: RefObject<boolean> }) {
  const carousel = useRef<BlossomCarouselHandle>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const el = carousel.current?.element;
    if (!el) return;

    const slides = Array.from(el.children) as HTMLElement[];
    let centers: number[] = []; // of the slides, before they're moved
    let loops: number[] = []; // how many loops each slide is moved
    let loop = 0; // px, both sets of slides
    let width = 0;

    const place = () => {
      const center = el.scrollLeft + width / 2;
      slides.forEach((slide, i) => {
        const n = Math.round((center - centers[i]) / loop);
        if (n === loops[i]) return;
        loops[i] = n;
        slide.style.translate = `${n * loop}px 0`;
      });
    };

    const measure = () => {
      const start = slides[0].offsetLeft;
      const newLoop = (slides[screens.length].offsetLeft - start) * 2;
      if (newLoop <= 0 || (newLoop === loop && el.clientWidth === width)) return;
      // Keeps the same spot in the middle when the size changes
      const at = loop ? (el.scrollLeft + width / 2) / loop : LOOPS / 2;
      loop = newLoop;
      width = el.clientWidth;
      centers = slides.map((slide) => slide.offsetLeft - start + slide.offsetWidth / 2);
      loops = [];
      el.scrollTo({ left: at * loop - width / 2, behavior: "instant" });
      place();
    };

    measure();
    const size = new ResizeObserver(measure);
    size.observe(el);
    el.addEventListener("scroll", place, { passive: true });
    const stopLoop = () => {
      size.disconnect();
      el.removeEventListener("scroll", place);
    };
    if (prefersReducedMotion) return stopLoop;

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
      if (now - movedAt < REST || holdDrift?.current) {
        speed = 0;
        return;
      }

      if (!loop) return;
      if (speed === 0) pos = x;
      speed += (SPEED - speed) * (1 - Math.exp(-dt / RAMP));
      pos += (speed * dt) / 1000;
      // Back to the middle of the track long before it ends. It's whole loops, so the same
      // slides end up in the same place.
      const away = Math.round((pos + width / 2) / loop - LOOPS / 2);
      const recenter = Math.abs(away) > LOOPS / 4;
      if (recenter) pos -= away * loop;
      el.scrollTo({ left: pos, behavior: "instant" });
      if (recenter) place();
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
      stopLoop();
      cancelAnimationFrame(raf);
      visibility.disconnect();
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      el.removeEventListener("touchstart", press);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [prefersReducedMotion, holdDrift]);

  return (
    <section aria-label="Selected screens">
      {/* The ::after makes the track long enough for every loop. The ! is there because
          Blossom's styles load after Tailwind's. The bottom padding keeps the captions'
          hover underline from being clipped. */}
      <BlossomCarousel
        ref={carousel}
        as="ul"
        load="always"
        tabIndex={0}
        className="-mb-2 flex! scroll-auto! pb-2 after:w-(--runway-mobile) after:shrink-0 after:content-[''] focus-visible:-outline-offset-2 sm:after:w-(--runway)"
        style={{ "--runway": `${runway(scale)}px`, "--runway-mobile": `${runway(mobileScale)}px` } as CSSProperties}
      >
        {[...screens, ...screens].map((screen, i) => (
          // The gap is padding so the slides add up to the exact width of the loop
          <li key={i} aria-hidden={i >= screens.length || undefined} className="shrink-0 px-2">
            <figure
              className="flex w-(--screen-mobile) flex-col gap-3 sm:w-(--screen)"
              style={{ "--screen": `${screenWidth(scale, screen.desktop)}px`, "--screen-mobile": `${screenWidth(mobileScale, screen.desktop)}px` } as CSSProperties}
            >
              {screen.video ? (
                <ScreenVideo video={screen.video} poster={screen.src} label={`${screen.caption} app screen`} desktop={screen.desktop} av1={screen.av1} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={screen.src}
                  alt={`${screen.caption} app screen`}
                  {...(screen.desktop ? DESKTOP : PHONE)}
                  draggable={false}
                  className={cn("h-auto w-full", screen.desktop && DESKTOP_FRAME)}
                />
              )}
              <figcaption className="text-sm leading-[1.3] text-[var(--color-fg-muted)]">
                <DirectionalUnderline
                  as="a"
                  href={screen.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  draggable={false}
                  tabIndex={i >= screens.length ? -1 : undefined}
                >
                  {screen.caption}
                </DirectionalUnderline>
              </figcaption>
            </figure>
          </li>
        ))}
      </BlossomCarousel>
    </section>
  );
}
