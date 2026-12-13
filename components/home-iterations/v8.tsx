"use client";

// Version 8, "Quiet". One reading column, the same measure as the bio above it, so the
// page reads as one letter. The page is a list of words and the images live behind the
// words: on pointer devices a single floating preview hangs off the cursor, under the row
// being read. On touch and narrow screens the covers sit inline above their text.

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { DirectionalUnderline } from "@/components/ui/directional-underline";
import { testimonials } from "@/components/testimonials";
import { caseStudyCards, type CaseStudyCardData } from "@/lib/case-study-cards";
import { experience, socials } from "@/lib/home-content";
import { REVEAL_EASE } from "@/lib/reveal";
import { cn } from "@/lib/utils";
import { useCaseStudyGate, type HomeIterationProps } from "./shared";

const EASE_CSS = "cubic-bezier(0.23, 1, 0.32, 1)";
const FG = "var(--color-fg)";
const MUTED = "var(--color-fg-muted)";

// The floating preview needs a real pointer and room to float in.
const HOVER_QUERY = "(hover: hover) and (pointer: fine) and (min-width: 768px)";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/* ───────────────────────── Reveal: the house blur-fade, once, on entry ───────────────────────── */

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? { opacity: 0, filter: "blur(0px)" } : { opacity: 0, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: reduced ? 0.2 : 0.4, ease: REVEAL_EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ───────────────────────── Media ───────────────────────── */

// Same Cloudinary recipe as the case study card's cover. 1120 = twice the widest it is shown.
function StudyMedia({ study }: { study: CaseStudyCardData }) {
  const width = "w_1120";
  if (study.coverVideo) {
    return (
      <video
        data-cover
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={study.coverVideo
          .replace("/upload/", `/upload/so_0,q_auto:best,${width},c_limit,f_jpg/`)
          .replace(/\.mp4$/, ".jpg")}
        className="block h-full w-full object-cover"
      >
        <source
          src={study.coverVideo.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_webm/`).replace(/\.mp4$/, ".webm")}
          type="video/webm"
        />
        <source src={study.coverVideo.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_mp4/`)} type="video/mp4" />
      </video>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img data-cover src={study.coverImage} alt="" className="block h-full w-full object-cover" />;
}

interface PreviewItem {
  key: string;
  node: ReactNode;
}

/* ───────────────────────── The floating preview ───────────────────────── */

const EDGE = 24; // kept clear of the viewport's edges
const GAP = 8; // between the row's box and the preview
const CURSOR_OFFSET = 28; // the preview's near edge sits this far right of the cursor
// Stiff and slightly over-damped: it trails the hand by a few frames and never overshoots.
const FOLLOW = { stiffness: 520, damping: 44, mass: 0.7 };
const TILT = { stiffness: 220, damping: 26, mass: 0.6 };
const MAX_TILT = 3.5; // degrees

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));

type Side = "below" | "above";

function useFloatingPreview(enabled: boolean, reduced: boolean) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, FOLLOW);
  const sy = useSpring(y, FOLLOW);
  const sideSign = useMotionValue(1);
  const vx = useVelocity(sx);
  // Hangs from the corner nearest the cursor, so it swings back a little as it is pulled along.
  const tiltTarget = useTransform(() => clamp((vx.get() / 1600) * MAX_TILT, -MAX_TILT, MAX_TILT) * sideSign.get());
  const tilt = useSpring(tiltTarget, TILT);

  const [active, setActive] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [crossfade, setCrossfade] = useState(false);
  const [side, setSide] = useState<Side>("below");
  const [width, setWidth] = useState(520);

  const visibleRef = useRef(false);
  const sideRef = useRef<Side>("below");
  const widthRef = useRef(520);
  const lastRef = useRef<{ el: HTMLElement; cx: number; cy: number } | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      const w = Math.round(clamp(document.documentElement.clientWidth * 0.36, 360, 540));
      widthRef.current = w;
      setWidth(w);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [enabled]);

  const place = useCallback(
    (el: HTMLElement, cx: number, cy: number, fresh: boolean) => {
      const w = widthRef.current;
      const h = (w * 3) / 4;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      const fitsBelow = r.bottom + GAP + h <= vh - EDGE;
      const fitsAbove = r.top - GAP - h >= EDGE;
      // Under the row by default (what's below isn't being read yet); above when there's no
      // room. Sticky while it's up, so it doesn't hop sides as the page scrolls.
      let next = sideRef.current;
      if (fresh) next = fitsBelow || (!fitsAbove && vh - r.bottom >= r.top) ? "below" : "above";
      else if (next === "below" && !fitsBelow && fitsAbove) next = "above";
      else if (next === "above" && !fitsAbove && fitsBelow) next = "below";
      if (next !== sideRef.current) {
        sideRef.current = next;
        setSide(next);
      }
      sideSign.set(next === "below" ? 1 : -1);

      // Follows the cursor fully across, and by a fifth down, so it never slides over the row.
      const drift = (cy - (r.top + r.height / 2)) * 0.2;
      const tx = clamp(cx + CURSOR_OFFSET, EDGE, vw - EDGE - w);
      const ty = clamp(next === "below" ? r.bottom + GAP + drift : r.top - GAP - h + drift, EDGE, vh - EDGE - h);

      x.set(tx);
      y.set(ty);
      if (fresh || reduced) {
        // Appears where the cursor is rather than flying in from where it last was.
        sx.jump(tx);
        sy.jump(ty);
        tilt.jump(0);
      }
    },
    [reduced, sideSign, sx, sy, tilt, x, y]
  );

  const show = useCallback(
    (key: string, el: HTMLElement, cx: number, cy: number) => {
      if (!enabled) return;
      clearTimeout(hideTimer.current);
      const wasVisible = visibleRef.current;
      place(el, cx, cy, !wasVisible);
      visibleRef.current = true;
      lastRef.current = { el, cx, cy };
      setCrossfade(wasVisible);
      setShown(key);
      setActive(key);
    },
    [enabled, place]
  );

  const move = useCallback(
    (el: HTMLElement, cx: number, cy: number) => {
      if (!visibleRef.current) return;
      lastRef.current = { el, cx, cy };
      place(el, cx, cy, false);
    },
    [place]
  );

  const hide = useCallback((now?: boolean) => {
    clearTimeout(hideTimer.current);
    const run = () => {
      visibleRef.current = false;
      lastRef.current = null;
      setActive(null);
    };
    // A beat of grace, so crossing from one row to the next swaps the picture instead of
    // closing and reopening it.
    if (now) run();
    else hideTimer.current = setTimeout(run, 60);
  }, []);

  // The row moves under a still cursor when the page scrolls.
  useEffect(() => {
    if (!enabled) return;
    const onScroll = () => {
      const last = lastRef.current;
      if (last && visibleRef.current) place(last.el, last.cx, last.cy, false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(hideTimer.current);
    };
  }, [enabled, place]);

  useEffect(() => {
    if (!enabled) hide(true);
  }, [enabled, hide]);

  return { active, shown, crossfade, side, width, show, move, hide, x: reduced ? x : sx, y: reduced ? y : sy, tilt };
}

type Preview = ReturnType<typeof useFloatingPreview>;

function FloatingPreview({ preview, items, reduced }: { preview: Preview; items: PreviewItem[]; reduced: boolean }) {
  const visible = preview.active !== null;
  const corner = preview.side === "below" ? "0% 0%" : "0% 100%";
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-30"
      style={{ x: preview.x, y: preview.y, rotate: reduced ? 0 : preview.tilt, width: preview.width, transformOrigin: corner }}
    >
      <motion.div
        initial={false}
        animate={
          reduced
            ? { opacity: visible ? 1 : 0 }
            : visible
              ? { opacity: 1, scale: 1, filter: "blur(0px)" }
              : { opacity: 0, scale: 0.96, filter: "blur(4px)" }
        }
        // Leaves faster than it arrives
        transition={visible ? { duration: 0.3, ease: REVEAL_EASE } : { duration: 0.14, ease: REVEAL_EASE }}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px]"
        style={{
          transformOrigin: corner,
          backgroundColor: "var(--color-surface)",
          boxShadow:
            "0 1px 2px rgba(24,25,28,0.04), 0 6px 16px rgba(24,25,28,0.06), 0 24px 56px rgba(24,25,28,0.12)",
        }}
      >
        {items.map((item) => (
          <div
            key={item.key}
            className="absolute inset-0"
            style={{
              opacity: preview.shown === item.key ? 1 : 0,
              transition: preview.crossfade ? `opacity 220ms ${EASE_CSS}` : "none",
            }}
          >
            {item.node}
          </div>
        ))}
        <div className="absolute inset-0 rounded-[12px]" style={{ boxShadow: "inset 0 0 0 1px rgba(24,25,28,0.06)" }} />
      </motion.div>
    </motion.div>
  );
}

// Pointer handlers for a row that has a picture behind it.
function rowHandlers(preview: Preview, key: string) {
  const isMouse = (e: ReactPointerEvent) => e.pointerType !== "touch";
  return {
    onPointerEnter: (e: ReactPointerEvent<HTMLElement>) => {
      if (isMouse(e)) preview.show(key, e.currentTarget, e.clientX, e.clientY);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      if (isMouse(e)) preview.move(e.currentTarget, e.clientX, e.clientY);
    },
    onPointerLeave: () => preview.hide(),
  };
}

const dimStyle = (dimmed: boolean): CSSProperties => ({
  opacity: dimmed ? 0.4 : 1,
  transition: `opacity 250ms ${EASE_CSS}`,
});

/* ───────────────────────── Work ───────────────────────── */

// Touch and narrow screens: the cover sits in the column, above its words.
function InlineCover({ study, reduced }: { study: CaseStudyCardData; reduced: boolean }) {
  return (
    <motion.div
      className="mb-4 aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[var(--color-surface)]"
      initial={reduced ? { opacity: 0 } : { opacity: 0, clipPath: "inset(5% 5% 5% 5% round 12px)" }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 12px)" }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduced ? 0.2 : 0.8, ease: REVEAL_EASE }}
    >
      <motion.div
        className="h-full w-full"
        initial={reduced ? false : { scale: 1.06 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1, ease: REVEAL_EASE }}
      >
        <StudyMedia study={study} />
      </motion.div>
    </motion.div>
  );
}

const heading = "text-base font-medium leading-[1.3] text-[var(--color-fg)]";
const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-fg)]";

/* ───────────────────────── Testimonials ───────────────────────── */

const LINE_STAGGER = 70; // ms

// Each quote rises a line at a time as it comes into view. The words stay ordinary inline
// text (so it wraps, balances and reads aloud as usual); each one just waits for its line.
function Quote({ t, reduced }: { t: (typeof testimonials)[number]; reduced: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const words = useMemo(() => t.quote.split(" "), [t.quote]);
  const [lines, setLines] = useState<number[]>([]);
  const lineCount = lines.length ? lines[lines.length - 1] + 1 : 0;

  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const measure = () => {
      let line = -1;
      let top = -Infinity;
      const next = Array.from(el.querySelectorAll<HTMLElement>("[data-w]"), (w) => {
        if (w.offsetTop > top + 4) {
          line++;
          top = w.offsetTop;
        }
        return line;
      });
      setLines((prev) => (prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, []);

  const rise = (line: number, extra = 0): CSSProperties => {
    const delay = `${line * LINE_STAGGER + extra}ms`;
    return {
      opacity: inView ? 1 : 0,
      transform: inView || reduced ? "none" : "translateY(10px)",
      filter: inView || reduced ? "none" : "blur(4px)",
      transition: reduced
        ? `opacity 200ms ${EASE_CSS}`
        : `opacity 600ms ${EASE_CSS} ${delay}, transform 700ms ${EASE_CSS} ${delay}, filter 600ms ${EASE_CSS} ${delay}`,
    };
  };

  return (
    <figure ref={ref} className="flex flex-col items-center text-center">
      <blockquote>
        <p ref={textRef} className="text-base" style={{ lineHeight: 1.5, color: MUTED, textWrap: "balance" }}>
          {words.map((word, i) => (
            <span key={i}>
              <span data-w className="inline-block" style={rise(lines[i] ?? 0)}>
                {word}
              </span>
              {i < words.length - 1 ? " " : null}
            </span>
          ))}
        </p>
      </blockquote>
      <figcaption className="mt-4" style={rise(lineCount, 40)}>
        <span className="block text-sm font-medium" style={{ lineHeight: 1.5, color: FG }}>
          {t.name}
        </span>
        <span className="block text-sm" style={{ lineHeight: 1.5, color: MUTED }}>
          {t.role} {t.company}
        </span>
      </figcaption>
    </figure>
  );
}

/* ───────────────────────── Page ───────────────────────── */

export default function V8({ onModalStateChange }: HomeIterationProps) {
  const reduced = !!useReducedMotion();
  const hover = useMediaQuery(HOVER_QUERY);
  const preview = useFloatingPreview(hover, reduced);

  // The password pop-up hands focus back to the row when it closes. That isn't someone
  // tabbing to it, so it shouldn't bring the picture up.
  const gate = useRef({ open: false, closedAt: 0 });
  const handleModalState = useCallback<HomeIterationProps["onModalStateChange"]>(
    (state) => {
      gate.current = { open: state !== "closed", closedAt: state === "closed" ? performance.now() : 0 };
      onModalStateChange(state);
    },
    [onModalStateChange]
  );
  const { onCardClick, modal } = useCaseStudyGate(handleModalState);

  const studies = useMemo(() => caseStudyCards.filter((s) => s.available), []);

  const previewItems = useMemo<PreviewItem[]>(
    () => [
      ...studies.map((study) => ({ key: study.slug, node: <StudyMedia study={study} /> })),
      ...experience.flatMap((exp) =>
        exp.image
          ? [
              {
                key: exp.company,
                // eslint-disable-next-line @next/next/no-img-element
                node: <img src={exp.image} alt="" className="block h-full w-full object-cover" />,
              },
            ]
          : []
      ),
    ],
    [studies]
  );

  const active = preview.active;
  const workActive = studies.some((s) => s.slug === active);
  const experienceActive = experience.some((e) => e.company === active);
  // While a picture is up, everything but the row it belongs to steps back, so what the
  // picture floats over is never competing with it.

  return (
    <div className="v8-root mx-auto mt-20 w-full max-w-[636px] px-6 pb-32 md:mt-32 md:pb-48">
      <div className="flex flex-col gap-20 md:gap-32">
        {/* Work */}
        <section id="work" tabIndex={-1} aria-labelledby="v8-work-title" className="scroll-mt-20 outline-none!" style={dimStyle(experienceActive)}>
          <Reveal>
            <h2 id="v8-work-title" className={heading}>
              Work
            </h2>
          </Reveal>
          {/* With a pointer the rows touch (16px of padding each), so the cursor passes from
              one straight into the next and the picture swaps instead of blinking. */}
          <ul className={cn("flex flex-col", hover ? "-mb-4 mt-4" : "mt-8 gap-12")}>
            {studies.map((study, i) => (
              <li key={study.slug}>
                <Link
                  href={`/case-studies/${study.slug}`}
                  prefetch={false}
                  className={cn(
                    "block rounded-[12px] transition-transform duration-150 ease-out active:scale-[0.99]",
                    focusRing,
                    hover ? "-mx-3 px-3 py-4" : "focus-visible:outline-offset-4"
                  )}
                  style={dimStyle(workActive && active !== study.slug)}
                  onClick={(e) => {
                    preview.hide(true);
                    onCardClick(study, e);
                  }}
                  {...(hover ? rowHandlers(preview, study.slug) : {})}
                  onFocus={(e) => {
                    if (!hover || gate.current.open || performance.now() - gate.current.closedAt < 500) return;
                    if (!e.currentTarget.matches(":focus-visible")) return;
                    const r = e.currentTarget.getBoundingClientRect();
                    preview.show(study.slug, e.currentTarget, r.left + 12 - CURSOR_OFFSET, r.top + r.height / 2);
                  }}
                  onBlur={() => preview.hide()}
                >
                  {!hover && <InlineCover study={study} reduced={reduced} />}
                  <Reveal delay={hover ? 0.06 * (i + 1) : 0} className="flex flex-col gap-1">
                    <h3 className={heading}>{study.title}</h3>
                    <p className="text-sm" style={{ lineHeight: 1.5, color: MUTED, textWrap: "pretty" }}>
                      {study.description}
                    </p>
                  </Reveal>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Experience */}
        <section id="experience" tabIndex={-1} aria-labelledby="v8-experience-title" className="scroll-mt-20 outline-none!" style={dimStyle(workActive)}>
          <Reveal>
            <h2 id="v8-experience-title" className={heading}>
              Experience
            </h2>
          </Reveal>
          <ul className="-mb-3 mt-5 flex flex-col">
            {experience.map((exp, i) => (
              <li
                key={exp.company}
                style={dimStyle(experienceActive && active !== exp.company)}
                {...(hover && exp.image ? rowHandlers(preview, exp.company) : {})}
              >
                <Reveal delay={0.06 * (i + 1)} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="flex shrink-0 items-center justify-center overflow-hidden bg-[var(--color-surface)]"
                      style={{ width: 38, height: 38, borderRadius: 10.36 }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={exp.logo} alt="" width={38} height={38} className="h-full w-full object-contain" />
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-base font-medium" style={{ lineHeight: 1.3, color: FG }}>
                        {exp.role}
                      </span>
                      <span className="text-sm" style={{ lineHeight: 1.3, color: MUTED }}>
                        {exp.company}
                      </span>
                    </div>
                  </div>
                  <span
                    className="shrink-0 text-right text-sm"
                    style={{ lineHeight: 1.3, color: MUTED, fontVariantNumeric: "tabular-nums" }}
                  >
                    {exp.period}
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        {/* Testimonials */}
        <section
          id="testimonials"
          tabIndex={-1}
          aria-labelledby="v8-testimonials-title"
          className="scroll-mt-20 outline-none!"
          style={dimStyle(active !== null)}
        >
          <Reveal>
            <h2 id="v8-testimonials-title" className={cn(heading, "text-center")}>
              Testimonials
            </h2>
          </Reveal>
          <div className="mt-8 flex flex-col gap-14 md:gap-16">
            {testimonials.map((t) => (
              <Quote key={t.name} t={t} reduced={reduced} />
            ))}
          </div>
        </section>

        {/* Sign-off */}
        <footer style={dimStyle(active !== null)}>
          <Reveal>
            <ul className="flex items-center justify-between">
              {socials.map((s) => (
                <li key={s.label}>
                  <DirectionalUnderline
                    as="a"
                    href={s.href}
                    target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={s.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    // 16px on phones: at 18px the four no longer fit on one line
                    className="flex min-h-10 items-center text-sm font-medium sm:text-base"
                    style={{ lineHeight: 1.5, color: FG }}
                  >
                    {s.label}
                    <svg
                      className="ml-[0.3em] size-[0.55em]"
                      fill="none"
                      viewBox="-1 -1 12 12"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </DirectionalUnderline>
                </li>
              ))}
            </ul>
          </Reveal>
        </footer>
      </div>

      {hover && <FloatingPreview preview={preview} items={previewItems} reduced={reduced} />}
      {modal}
    </div>
  );
}
