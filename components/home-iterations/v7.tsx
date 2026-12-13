"use client";

import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type PanInfo,
} from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { testimonials } from "@/components/testimonials";
import type { ExperienceItem } from "@/components/job-experience-modal";
import { caseStudyCards, type CaseStudyCardData } from "@/lib/case-study-cards";
import { experience, socials } from "@/lib/home-content";
import { cn } from "@/lib/utils";
import { useCaseStudyGate, type HomeIterationProps } from "./shared";

// Version 7, "Tactile": everything is an object on a white desk. Grey tiles are fixed to
// the desk and lift a little under the pointer; white cards are loose paper you can throw.

const SETTLE = { type: "spring", stiffness: 260, damping: 30 } as const;
const PRESS = { type: "spring", stiffness: 500, damping: 32 } as const;
const OPEN = { type: "spring", duration: 0.5, bounce: 0 } as const;

// One soft, neutral shadow for anything that lifts off the desk.
const LIFT_SHADOW =
  "0 1px 1px -0.5px rgb(0 0 0 / 0.03), 0 4px 6px -3px rgb(0 0 0 / 0.04), 0 12px 16px -8px rgb(0 0 0 / 0.06), 0 28px 36px -18px rgb(0 0 0 / 0.08)";
const PAPER_SHADOW =
  "0 0 0 1px rgb(0 0 0 / 0.04), 0 1px 1px -0.5px rgb(0 0 0 / 0.05), 0 3px 3px -1.5px rgb(0 0 0 / 0.05), 0 8px 10px -4px rgb(0 0 0 / 0.05), 0 20px 28px -10px rgb(0 0 0 / 0.07)";

const FOCUS = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-fg)]";

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return fine;
}

// Objects settle onto the desk once, as they scroll into view.
function Settle({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ ...SETTLE, delay }}
    >
      {children}
    </motion.div>
  );
}

function SectionTitle({ children, trailing }: { children: ReactNode; trailing?: ReactNode }) {
  return (
    <div className="mb-3 flex h-11 items-center justify-between pl-3">
      <h2 className="text-base font-medium leading-[1.3] text-[var(--color-fg)]">{children}</h2>
      {trailing}
    </div>
  );
}

function Arrow() {
  return (
    <svg className="size-[0.55em] shrink-0" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------------------------------- Work ---------------------------------- */

function Cover({ study }: { study: CaseStudyCardData }) {
  const width = "w_1400";
  if (study.coverVideo) {
    return (
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={study.coverVideo.replace("/upload/", `/upload/so_0,q_auto:best,${width},c_limit,f_jpg/`).replace(/\.mp4$/, ".jpg")}
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src={study.coverVideo.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_webm/`).replace(/\.mp4$/, ".webm")} type="video/webm" />
        <source src={study.coverVideo.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_mp4/`)} type="video/mp4" />
      </video>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={study.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover" />;
}

const TILT = 2.5; // degrees at the tile's edge

function WorkTile({
  study,
  wide,
  yieldX,
  fine,
  onHover,
  onCardClick,
}: {
  study: CaseStudyCardData;
  wide: boolean;
  /** Pixels to step aside while the neighbour is lifted. */
  yieldX: number;
  fine: boolean;
  onHover: (hovered: boolean) => void;
  onCardClick: ReturnType<typeof useCaseStudyGate>["onCardClick"];
}) {
  const reduced = useReducedMotion();
  const interactive = fine && !reduced;
  const [hovered, setHovered] = useState(false);
  const rx = useSpring(0, { stiffness: 220, damping: 24 });
  const ry = useSpring(0, { stiffness: 220, damping: 24 });
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sheen = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgb(255 255 255 / 0.34), rgb(255 255 255 / 0) 70%)`;

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (!interactive || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 2 * TILT);
    rx.set(-(py - 0.5) * 2 * TILT);
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const enter = (e: PointerEvent<HTMLElement>) => {
    if (!interactive || e.pointerType !== "mouse") return;
    setHovered(true);
    onHover(true);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
    setHovered(false);
    onHover(false);
  };

  return (
    <motion.div className="h-full" animate={{ x: yieldX }} transition={SETTLE}>
      <Link
        href={`/case-studies/${study.slug}`}
        prefetch={false}
        onClick={(e) => onCardClick(study, e)}
        onPointerEnter={enter}
        onPointerMove={onMove}
        onPointerLeave={leave}
        className={cn("v7-work block h-full rounded-[28px]", FOCUS)}
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <motion.div
          className="relative flex h-full flex-col rounded-[28px] bg-[var(--color-surface)] p-3"
          style={{ rotateX: rx, rotateY: ry, transformPerspective: 1400 }}
          animate={{ y: hovered ? -4 : 0 }}
          whileTap={reduced ? undefined : { scale: 0.98 }}
          transition={PRESS}
        >
          {/* The shadow fades in on its own layer, so nothing repaints while it lifts */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[28px]"
            style={{ boxShadow: LIFT_SHADOW }}
            initial={false}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          />
          <div
            className={cn(
              "v7-img relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-[var(--color-border)]",
              !wide && "md:aspect-auto md:min-h-0 md:flex-1"
            )}
          >
            <Cover study={study} />
          </div>
          <div className="relative flex flex-col gap-1 px-3 pb-3 pt-4">
            <h3 className="text-base font-medium leading-[1.3] text-[var(--color-fg)]">{study.title}</h3>
            <p className="text-sm leading-[1.5] text-[var(--color-fg-muted)]" style={{ textWrap: "pretty" }}>
              {study.description}
            </p>
          </div>
          {/* Light catching the surface: white only, follows the pointer */}
          {interactive && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[28px]"
              style={{ background: sheen }}
              initial={false}
              animate={{ opacity: hovered ? 1 : 0 }}
              transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            />
          )}
        </motion.div>
      </Link>
    </motion.div>
  );
}

function Work({ onModalStateChange }: HomeIterationProps) {
  const { onCardClick, modal } = useCaseStudyGate(onModalStateChange);
  const fine = useFinePointer();
  const [hovered, setHovered] = useState<number | null>(null);
  const studies = caseStudyCards.filter((s) => s.available);

  return (
    <section id="work" tabIndex={-1} aria-label="Work" className="scroll-mt-20 outline-none!">
      <Settle>
        <SectionTitle>Work</SectionTitle>
      </Settle>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-6">
        {studies.map((study, i) => (
          <li key={study.slug} className={i === 0 ? "md:col-span-7" : "md:col-span-5"}>
            <Settle delay={i * 0.07} className="h-full">
              <WorkTile
                study={study}
                wide={i === 0}
                fine={fine}
                // The neighbour steps aside instead of anything changing z-order
                yieldX={hovered === null || hovered === i ? 0 : hovered < i ? 4 : -4}
                onHover={(h) => setHovered((cur) => (h ? i : cur === i ? null : cur))}
                onCardClick={onCardClick}
              />
            </Settle>
          </li>
        ))}
      </ul>
      {modal}
    </section>
  );
}

/* ------------------------------- Experience ------------------------------- */

function RoleHeader({ exp }: { exp: ExperienceItem }) {
  return (
    <span className="flex w-full items-center justify-between gap-3">
      <span className="flex min-w-0 items-center gap-3">
        <span
          className="flex size-[38px] shrink-0 items-center justify-center overflow-hidden rounded-[10.36px] bg-[var(--color-bg)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={exp.logo} alt="" width={38} height={38} className="h-full w-full object-contain" />
        </span>
        <span className="flex min-w-0 flex-col gap-0.5 text-left">
          <span className="text-base font-medium leading-[1.3] text-[var(--color-fg)]">{exp.role}</span>
          <span className="text-sm leading-[1.3] text-[var(--color-fg-muted)]">{exp.company}</span>
        </span>
      </span>
      <span className="shrink-0 whitespace-nowrap text-sm leading-[1.3] text-[var(--color-fg-muted)]" style={{ fontVariantNumeric: "tabular-nums" }}>
        {exp.period}
      </span>
    </span>
  );
}

function RoleTile({ exp, open, onToggle, fine }: { exp: ExperienceItem; open: boolean; onToggle: () => void; fine: boolean }) {
  const reduced = useReducedMotion();
  const panelId = useId();
  const expandable = Boolean(exp.description || exp.image);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  if (!expandable) {
    return (
      <div className="rounded-[24px] bg-[var(--color-surface)] p-3">
        <RoleHeader exp={exp} />
      </div>
    );
  }

  return (
    <motion.div
      className="relative rounded-[24px] bg-[var(--color-surface)]"
      animate={reduced ? undefined : { y: hovered && !open ? -2 : 0, scale: pressed ? 0.985 : 1 }}
      transition={PRESS}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[24px]"
        style={{ boxShadow: LIFT_SHADOW }}
        initial={false}
        animate={{ opacity: hovered && !open ? 1 : 0 }}
        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
      />
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        onPointerEnter={(e) => { if (fine && e.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={() => { setHovered(false); setPressed(false); }}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        className={cn("relative block w-full cursor-pointer rounded-[24px] p-3", FOCUS)}
        style={{ WebkitTapHighlightColor: "transparent", touchAction: "manipulation" }}
      >
        <RoleHeader exp={exp} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            className="relative overflow-hidden"
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0.15 } : { height: OPEN, opacity: { duration: 0.25, ease: [0.23, 1, 0.32, 1] } }}
          >
            <div className="flex flex-col gap-4 px-3 pb-3 pt-1 md:flex-row md:items-start md:gap-6 md:pl-[62px]">
              <p className="min-w-0 flex-1 text-sm leading-[1.5] text-[var(--color-fg-muted)]" style={{ textWrap: "pretty" }}>
                {exp.description}
              </p>
              {exp.image && (
                <motion.div
                  className="v7-img aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[12px] bg-[var(--color-border)] md:w-[264px] lg:w-[200px] xl:w-[264px]"
                  initial={reduced ? false : { scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ ...SETTLE, delay: 0.05 }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={exp.image} alt="" className="h-full w-full object-cover" draggable={false} />
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Experience() {
  const fine = useFinePointer();
  // One role starts open, so the others read as things that open too.
  const firstOpenable = experience.find((e) => e.description || e.image)?.company ?? null;
  const [open, setOpen] = useState<string | null>(firstOpenable);

  useEffect(() => {
    experience.forEach((e) => { if (e.image) new Image().src = e.image; });
  }, []);

  return (
    <section id="experience" tabIndex={-1} aria-label="Experience" className="scroll-mt-20 outline-none!">
      <Settle>
        <SectionTitle>Experience</SectionTitle>
      </Settle>
      <ul className="flex flex-col gap-2">
        {experience.map((exp, i) => (
          <li key={exp.company}>
            <Settle delay={i * 0.05}>
              <RoleTile
                exp={exp}
                fine={fine}
                open={open === exp.company}
                onToggle={() => setOpen((cur) => (cur === exp.company ? null : exp.company))}
              />
            </Settle>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------ Testimonials ------------------------------ */

// Where a paper rests, by its place in the pile (0 = on top).
const PILE = [
  { y: 0, rotate: 0, scale: 1 },
  { y: 9, rotate: 2, scale: 0.99 },
  { y: 18, rotate: -1.6, scale: 0.98 },
];
const REST = { type: "spring", stiffness: 320, damping: 30 } as const;
const THROW_DISTANCE = 90;
const THROW_VELOCITY = 450;

type Flight = { id: number; kind: "next" | "prev"; dir: 1 | -1; velocity: number };

function Paper({
  id,
  pos,
  flight,
  draggable,
  onThrow,
  onLanded,
}: {
  id: number;
  pos: number;
  flight: Flight | null;
  draggable: boolean;
  onThrow: (dir: 1 | -1, velocity: number) => void;
  onLanded: () => void;
}) {
  const reduced = useReducedMotion();
  const t = testimonials[id];
  const ref = useRef<HTMLLIElement>(null);
  const dragged = useRef(false);
  const x = useMotionValue(0);
  const y = useMotionValue(PILE[pos].y);
  const tilt = useMotionValue(PILE[pos].rotate);
  const scale = useMotionValue(PILE[pos].scale);
  // The paper turns a little with the hand that's moving it
  const rotate = useTransform([x, tilt], ([dx, base]: number[]) => base + Math.max(-8, Math.min(8, dx * 0.02)));
  const flying = flight?.id === id ? flight : null;

  useEffect(() => {
    const target = PILE[pos];
    if (reduced) {
      x.set(0); y.set(target.y); tilt.set(target.rotate); scale.set(target.scale);
      if (flying) onLanded();
      return;
    }
    const controls = [animate(y, target.y, REST), animate(tilt, target.rotate, REST), animate(scale, target.scale, REST)];
    if (flying) {
      // Out to the side first, clear of the pile; then it changes place and slides home.
      const width = ref.current?.offsetWidth ?? 400;
      const out = flying.dir * Math.min(width * 0.9, 420);
      controls.push(
        animate(x, out, {
          type: "spring",
          stiffness: 260,
          damping: 28,
          velocity: flying.velocity,
          restDelta: 12,
          restSpeed: 60,
          onComplete: onLanded,
        })
      );
    } else {
      controls.push(animate(x, 0, REST));
    }
    return () => controls.forEach((c) => c.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos, flying, reduced]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const far = Math.abs(info.offset.x) > THROW_DISTANCE;
    const fast = Math.abs(info.velocity.x) > THROW_VELOCITY && Math.abs(info.offset.x) > 12;
    if (far || fast) {
      const dir = (far ? info.offset.x : info.velocity.x) > 0 ? 1 : -1;
      onThrow(dir, info.velocity.x);
    } else {
      animate(x, 0, { ...REST, velocity: info.velocity.x });
    }
  };

  // Still on top until it's clear of the pile (or still underneath, coming back out).
  const zIndex = flying ? (flying.kind === "next" ? 10 : 0) : PILE.length - pos;
  const canDrag = draggable && pos === 0 && !flight && !reduced;

  return (
    <motion.li
      ref={ref}
      className={cn(
        "v7-paper relative col-start-1 row-start-1 flex select-none flex-col justify-between gap-6 rounded-[24px] bg-[var(--color-bg)] p-6 md:p-8",
        pos === 0 && "cursor-grab active:cursor-grabbing"
      )}
      style={{ x, y, rotate, scale, zIndex, boxShadow: PAPER_SHADOW, touchAction: "pan-y", WebkitTapHighlightColor: "transparent" }}
      drag={canDrag ? "x" : false}
      dragElastic={1}
      dragMomentum={false}
      dragConstraints={{ left: 0, right: 0 }}
      dragSnapToOrigin={false}
      onPointerDown={() => { dragged.current = false; }}
      onDragStart={() => { dragged.current = true; }}
      onDragEnd={onDragEnd}
      onClick={() => { if (pos === 0 && !dragged.current && !flight) onThrow(1, 0); }}
      data-top={pos === 0 || undefined}
    >
      <p className="text-base leading-[1.5] text-[var(--color-fg)]" style={{ textWrap: "pretty" }}>
        {t.quote}
      </p>
      <p className="flex flex-col text-sm leading-[1.5]">
        <span className="font-medium text-[var(--color-fg)]">{t.name}</span>
        <span className="text-[var(--color-fg-muted)]">{t.role} {t.company}</span>
      </p>
    </motion.li>
  );
}

function PileButton({ label, onClick, flip }: { label: string; onClick: () => void; flip?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      whileTap={reduced ? undefined : { scale: 0.92 }}
      transition={PRESS}
      className={cn("v7-pill flex size-11 cursor-pointer items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-fg)]", FOCUS)}
      style={{ WebkitTapHighlightColor: "transparent", touchAction: "manipulation" }}
    >
      <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
        <path d="M5.5 2.5 10 7l-4.5 4.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.button>
  );
}

function Testimonials() {
  // order[0] is the paper on top
  const [order, setOrder] = useState(() => testimonials.map((_, i) => i));
  const [flight, setFlight] = useState<Flight | null>(null);

  const next = (dir: 1 | -1 = 1, velocity = 0) => {
    if (flight) return;
    setFlight({ id: order[0], kind: "next", dir, velocity });
    setOrder((o) => [...o.slice(1), o[0]]);
  };
  const prev = () => {
    if (flight) return;
    const last = order[order.length - 1];
    setFlight({ id: last, kind: "prev", dir: 1, velocity: 0 });
    setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); next(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
  };

  return (
    <section id="testimonials" tabIndex={-1} aria-label="Testimonials" className="scroll-mt-20 outline-none!">
      <Settle>
        <SectionTitle
          trailing={
            <div className="flex gap-2">
              <PileButton label="Previous testimonial" onClick={prev} flip />
              <PileButton label="Next testimonial" onClick={() => next(1)} />
            </div>
          }
        >
          Testimonials
        </SectionTitle>
      </Settle>
      <Settle delay={0.07}>
        {/* One grid cell for all three, so every paper is as tall as the tallest */}
        <ul
          tabIndex={0}
          onKeyDown={onKeyDown}
          className="v7-pile relative isolate grid pb-5 outline-none!"
        >
          {testimonials.map((_, id) => (
            <Paper
              key={id}
              id={id}
              pos={order.indexOf(id)}
              flight={flight}
              draggable
              onThrow={next}
              onLanded={() => setFlight(null)}
            />
          ))}
        </ul>
      </Settle>
    </section>
  );
}

/* --------------------------------- Footer --------------------------------- */

function Footer() {
  const reduced = useReducedMotion();
  return (
    <footer className="lg:mt-auto lg:pt-10">
      <ul className="grid grid-cols-2 gap-2">
        {socials.map((s, i) => (
          <li key={s.label}>
            <Settle delay={i * 0.05}>
              <motion.a
                href={s.href}
                target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                rel={s.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                whileHover={reduced ? undefined : { y: -2 }}
                whileTap={reduced ? undefined : { scale: 0.97 }}
                transition={PRESS}
                className={cn(
                  "v7-pill flex h-[70px] items-center justify-between rounded-[24px] bg-[var(--color-surface)] px-6 text-base font-medium leading-[1.3] text-[var(--color-fg)]",
                  FOCUS
                )}
                style={{ WebkitTapHighlightColor: "transparent" }}
              >
                {s.label}
                <Arrow />
              </motion.a>
            </Settle>
          </li>
        ))}
      </ul>
    </footer>
  );
}

/* ---------------------------------- Page ---------------------------------- */

export default function V7({ onModalStateChange }: HomeIterationProps) {
  return (
    // Clipped sideways only: a thrown paper may leave the screen without widening the page
    <div className="v7-root mt-12 overflow-x-clip pb-10 md:mt-20 md:pb-20">
      <style>{`
        .v7-pile:focus-visible .v7-paper[data-top] { outline: 2px solid var(--color-fg); outline-offset: 2px; }
        .v7-img { outline: 1px solid rgb(0 0 0 / 0.06); outline-offset: -1px; }
        @media (hover: hover) and (pointer: fine) {
          .v7-pill { transition: box-shadow 300ms cubic-bezier(0.23, 1, 0.32, 1); }
          .v7-pill:hover { box-shadow: ${LIFT_SHADOW}; }
        }
      `}</style>
      <div className="mx-auto flex w-full max-w-[1248px] flex-col gap-16 px-4 sm:px-6 md:gap-24">
        <Work onModalStateChange={onModalStateChange} />
        {/* The socials sit under the pile and keep to the bottom edge of the experience column */}
        <div className="grid grid-cols-1 gap-16 md:gap-24 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <Experience />
          </div>
          <div className="flex flex-col gap-16 lg:col-span-5 lg:gap-0">
            <Testimonials />
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}
