"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { DirectionalUnderline } from "@/components/ui/directional-underline";
import { testimonials } from "@/components/testimonials";
import { caseStudyCards, type CaseStudyCardData } from "@/lib/case-study-cards";
import { experience, socials } from "@/lib/home-content";
import { cn } from "@/lib/utils";
import { useCaseStudyGate, type HomeIterationProps } from "./shared";
import { BLEED_X, BLEED_Y, CoverStage } from "./v5/stage";

const EASE = [0.23, 1, 0.32, 1] as const;
const COVER_RADIUS = 20;

const sectionClass = "scroll-mt-20 outline-none!";
const titleClass = "text-center text-base font-medium leading-[1.3] text-[var(--color-fg)]";

// Everything below the covers arrives the same quiet way, once.
function Arrive({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, filter: "blur(6px)" }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: reduced ? 0.2 : 0.5, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

// ───────────────────────────────────────────────────────────── Work

function coverVideoSources(url: string) {
  // Twice the cover's widest size on a desktop; phones ask for less.
  const width = Math.min(window.innerWidth, 1392) * Math.min(window.devicePixelRatio || 1, 2) > 1300 ? "w_2400" : "w_1280";
  return {
    poster: url.replace("/upload/", `/upload/so_0,q_auto:best,${width},c_limit,f_jpg/`).replace(/\.mp4$/, ".jpg"),
    webm: url.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_webm/`).replace(/\.mp4$/, ".webm"),
    mp4: url.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_mp4/`),
  };
}

interface CoverRefs {
  box: HTMLDivElement | null;
  canvas: HTMLCanvasElement | null;
  source: HTMLImageElement | HTMLVideoElement | null;
  hit: HTMLAnchorElement | null;
}

function WorkCard({
  study,
  refs,
  live,
  onClick,
}: {
  study: CaseStudyCardData;
  refs: CoverRefs;
  /** The WebGL canvas is showing the cover, so the HTML one steps back. */
  live: boolean;
  onClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const [video] = useState(() => (study.coverVideo ? coverVideoSources(study.coverVideo) : null));
  const mediaClass = cn("absolute inset-0 h-full w-full object-cover", live && "opacity-0");
  const mediaStyle = { borderRadius: COVER_RADIUS };

  return (
    <Link
      ref={(el) => { refs.hit = el; }}
      href={`/case-studies/${study.slug}`}
      prefetch={false}
      onClick={onClick}
      // Inline, so the house focus ring keeps the cover's corners
      className="block"
      style={{ borderRadius: COVER_RADIUS }}
    >
      <div
        ref={(el) => { refs.box = el; }}
        className={cn("relative aspect-[4/3] w-full md:aspect-[16/10]", !live && "bg-[var(--color-surface)]")}
        style={{ borderRadius: COVER_RADIUS }}
      >
        {video ? (
          <video
            ref={(el) => { refs.source = el; }}
            data-cover
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            crossOrigin="anonymous"
            poster={video.poster}
            className={mediaClass}
            style={mediaStyle}
          >
            <source src={video.webm} type="video/webm" />
            <source src={video.mp4} type="video/mp4" />
          </video>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={(el) => { refs.source = el; }}
            data-cover
            src={study.coverImage}
            alt=""
            className={mediaClass}
            style={mediaStyle}
          />
        )}
        <canvas
          ref={(el) => { refs.canvas = el; }}
          aria-hidden="true"
          className={cn("pointer-events-none absolute max-w-none", !live && "invisible")}
          style={{
            left: -BLEED_X,
            top: -BLEED_Y,
            width: `calc(100% + ${BLEED_X * 2}px)`,
            height: `calc(100% + ${BLEED_Y * 2}px)`,
          }}
        />
      </div>
      <Arrive className="mx-auto flex max-w-[588px] flex-col gap-1 px-2 pt-5 text-center md:pt-6">
        <h3 className="text-base font-medium leading-[1.3] text-[var(--color-fg)]">{study.title}</h3>
        <p className="text-sm leading-[1.5] text-[var(--color-fg-muted)]" style={{ textWrap: "balance" }}>
          {study.description}
        </p>
      </Arrive>
    </Link>
  );
}

function Work({ onModalStateChange }: HomeIterationProps) {
  const { onCardClick, modal } = useCaseStudyGate(onModalStateChange);
  const reduced = useReducedMotion();
  const studies = caseStudyCards.filter((s) => s.available);
  const refs = useRef<CoverRefs[]>(studies.map(() => ({ box: null, canvas: null, source: null, hit: null })));
  const [live, setLive] = useState<boolean[]>(() => studies.map(() => false));

  // Under reduced motion, or without WebGL, the covers stay plain HTML.
  useEffect(() => {
    if (reduced) return;
    const stage = CoverStage.create();
    if (!stage) return;
    refs.current.forEach(({ box, canvas, source, hit }, i) => {
      if (!box || !canvas || !source || !hit) return;
      stage.add({
        box,
        canvas,
        source,
        hit,
        radius: COVER_RADIUS,
        onReady: (ready) => setLive((prev) => prev.map((v, j) => (j === i ? ready : v))),
      });
    });
    return () => {
      stage.dispose();
      setLive((prev) => prev.map(() => false));
    };
  }, [reduced]);

  return (
    <section id="work" tabIndex={-1} aria-labelledby="v5-work-title" className={cn(sectionClass, "mx-auto w-full max-w-[1440px] px-4 md:px-6")}>
      <Arrive>
        <h2 id="v5-work-title" className={titleClass}>Work</h2>
      </Arrive>
      <ul className="mt-10 flex flex-col gap-20 md:mt-14 md:gap-32">
        {studies.map((study, i) => (
          <li key={study.slug}>
            <WorkCard study={study} refs={refs.current[i]} live={live[i]} onClick={(e) => onCardClick(study, e)} />
          </li>
        ))}
      </ul>
      {modal}
    </section>
  );
}

// ───────────────────────────────────────────────────────────── Experience

const PREVIEW_W = 264;
const PREVIEW_H = 198;

function Experience() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  // The last photo stays in place while the preview fades out.
  const [shown, setShown] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 30, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 30, mass: 0.6 });
  const [canHover, setCanHover] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    setCanHover(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  // The photo hangs in the margin beside the list, level with the pointer, so it never
  // sits on the text. Returns false when the window has no margin to give.
  const place = (e: React.PointerEvent, jump: boolean) => {
    const list = listRef.current?.getBoundingClientRect();
    if (!list) return false;
    const left = list.right + 40;
    if (left + PREVIEW_W + 16 > document.documentElement.clientWidth) return false;
    const top = Math.min(Math.max(e.clientY - PREVIEW_H / 2, 16), window.innerHeight - PREVIEW_H - 16);
    x.set(left);
    y.set(top);
    if (jump) {
      sx.jump(left);
      sy.jump(top);
    }
    return true;
  };

  const preview = canHover && !reduced;
  const open = active !== null && !!experience[active].image;

  return (
    <section id="experience" tabIndex={-1} aria-labelledby="v5-experience-title" className={cn(sectionClass, "mx-auto w-full max-w-[636px] px-6")}>
      <Arrive>
        <h2 id="v5-experience-title" className={titleClass}>Experience</h2>
      </Arrive>
      <ul ref={listRef} className="mt-8 flex flex-col md:mt-10" onPointerLeave={() => setActive(null)}>
        {experience.map((exp, i) => (
          <li key={exp.company}>
            <Arrive delay={i * 0.05}>
              <div
                className="flex items-center justify-between gap-4 py-3"
                onPointerEnter={(e) => {
                  if (!preview || e.pointerType !== "mouse") return;
                  if (!place(e, active === null || !experience[active].image)) return;
                  setActive(i);
                  if (exp.image) setShown(i);
                }}
                onPointerMove={(e) => {
                  if (preview && e.pointerType === "mouse") place(e, false);
                }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex size-[38px] shrink-0 items-center justify-center overflow-hidden rounded-[10.36px] bg-[var(--color-surface)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={exp.logo} alt="" width={38} height={38} className="h-full w-full object-contain" />
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-base font-medium leading-[1.3] text-[var(--color-fg)]">{exp.role}</span>
                    <span className="text-sm leading-[1.3] text-[var(--color-fg-muted)]">{exp.company}</span>
                  </div>
                </div>
                <span className="shrink-0 text-right text-sm leading-[1.3] text-[var(--color-fg)] tabular-nums">{exp.period}</span>
              </div>
            </Arrive>
          </li>
        ))}
      </ul>

      {preview && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-30"
          style={{ x: sx, y: sy, width: PREVIEW_W, height: PREVIEW_H }}
        >
          <motion.div
            className="relative h-full w-full overflow-hidden rounded-2xl bg-[var(--color-surface)]"
            style={{ boxShadow: "0 1px 2px rgba(24,25,28,0.06), 0 12px 32px rgba(24,25,28,0.12)" }}
            initial={false}
            animate={open ? { opacity: 1, scale: 1, filter: "blur(0px)" } : { opacity: 0, scale: 0.96, filter: "blur(6px)" }}
            transition={{ duration: open ? 0.3 : 0.18, ease: EASE }}
          >
            {experience.map((exp, i) =>
              exp.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={exp.company}
                  src={exp.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
                  style={{ opacity: shown === i ? 1 : 0 }}
                />
              ) : null
            )}
          </motion.div>
        </motion.div>
      )}
    </section>
  );
}

// ───────────────────────────────────────────────────────────── Testimonials

const ROTATE_MS = 9000;

function Testimonials() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.4 });

  // Turns to the next quote on its own until someone picks one.
  useEffect(() => {
    if (reduced || !auto || paused || !inView) return;
    const id = window.setTimeout(() => setActive((i) => (i + 1) % testimonials.length), ROTATE_MS);
    return () => window.clearTimeout(id);
  }, [reduced, auto, paused, inView, active]);

  return (
    <section
      ref={ref}
      id="testimonials"
      tabIndex={-1}
      aria-labelledby="v5-testimonials-title"
      className={cn(sectionClass, "mx-auto w-full max-w-[636px] px-6")}
    >
      <Arrive>
        <h2 id="v5-testimonials-title" className={titleClass}>Testimonials</h2>
      </Arrive>
      <Arrive delay={0.05}>
        <div
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {/* All three share one cell, so the block is always as tall as the longest quote. */}
          <div className="mt-8 grid md:mt-10" aria-live="polite">
            {testimonials.map((t, i) => (
              <motion.blockquote
                key={t.name}
                aria-hidden={i !== active}
                className="col-start-1 row-start-1 flex items-center justify-center text-center"
                initial={false}
                animate={
                  i === active
                    ? { opacity: 1, filter: "blur(0px)" }
                    : { opacity: 0, filter: reduced ? "blur(0px)" : "blur(8px)" }
                }
                transition={{ duration: i === active ? 0.4 : 0.25, ease: EASE, delay: i === active && !reduced ? 0.12 : 0 }}
              >
                <p className="text-base leading-[1.5] text-[var(--color-fg)]" style={{ textWrap: "pretty" }}>
                  {t.quote}
                </p>
              </motion.blockquote>
            ))}
          </div>

          <ul className="mt-8 flex flex-col items-center gap-1 md:-mx-24 md:mt-10 md:flex-row md:justify-center md:gap-8">
            {testimonials.map((t, i) => (
              <li key={t.name}>
                <button
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => {
                    setActive(i);
                    setAuto(false);
                  }}
                  className="flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-lg px-2 py-1.5 text-center whitespace-nowrap"
                >
                  {/* Both weights are laid out, so picking one doesn't nudge its neighbours. */}
                  <span className="grid text-sm leading-[1.5]">
                    <span
                      className="col-start-1 row-start-1 font-medium text-[var(--color-fg)] transition-opacity duration-200"
                      style={{ opacity: i === active ? 1 : 0 }}
                    >
                      {t.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="col-start-1 row-start-1 text-[var(--color-fg-muted)] transition-opacity duration-200"
                      style={{ opacity: i === active ? 0 : 1 }}
                    >
                      {t.name}
                    </span>
                  </span>
                  <span className="text-sm leading-[1.5] text-[var(--color-fg-muted)]">
                    {t.role} {t.company}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Arrive>
    </section>
  );
}

// ───────────────────────────────────────────────────────────── Footer

function Footer() {
  return (
    <footer className="mx-auto w-full max-w-[636px] px-4 sm:px-6">
      <Arrive>
        <ul className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-10">
          {socials.map((s) => {
            const mail = s.href.startsWith("mailto:");
            return (
              <li key={s.label}>
                <DirectionalUnderline
                  as="a"
                  href={s.href}
                  target={mail ? undefined : "_blank"}
                  rel={mail ? undefined : "noopener noreferrer"}
                  className="my-2 flex items-center text-sm font-medium"
                  style={{ lineHeight: 1.5, color: "var(--color-fg)" }}
                >
                  {s.label}
                  <svg className="ml-[0.3em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </DirectionalUnderline>
              </li>
            );
          })}
        </ul>
      </Arrive>
    </footer>
  );
}

export default function V5({ onModalStateChange }: HomeIterationProps) {
  return (
    // The clip keeps the covers' bleed from ever widening the page.
    <div className="flex flex-col gap-28 pb-24 pt-24 [overflow-x:clip] md:gap-40 md:pb-28 md:pt-36">
      <Work onModalStateChange={onModalStateChange} />
      <Experience />
      <Testimonials />
      <Footer />
    </div>
  );
}
