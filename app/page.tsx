"use client";

import { useMotionPreference } from "@/hooks/use-motion-preference";
import { motion, AnimatePresence, useMotionValue, animate, type AnimationPlaybackControls } from "motion/react";
import { useState, useEffect, useRef, useCallback } from "react";
import { AnimatedBackground } from "@/components/motion-primitives/animated-background";
import { DirectionalUnderline } from "@/components/ui/directional-underline";
import { Toggle } from "@/components/ui/toggle";
import { Play } from "lucide-react";
import { VideoPlayer } from "@/components/ui/video-player";
import SurfDevice, { SurfDeviceHandle } from "@/components/surf-device";
import { Testimonials } from "@/components/testimonials";
import { JobExperienceModal, type ExperienceItem, type OriginRects } from "@/components/job-experience-modal";
import { SelectedWorkCards, SelectedWorkVideo, type PasswordModalState } from "@/components/selected-work-section";
import { ScreensCarousel } from "@/components/screens-carousel";
import { SectionTitle, type SectionTitleStyle } from "@/components/section-title";
import { HomeNav } from "@/components/home-nav";
import { CAN_SWITCH, HomeVersionSwitcher, isIteration, isOnGrid, useHomeVersion, type HomeVersion } from "@/components/home-version-switcher";
import { experience, socials } from "@/lib/home-content";
import { HomeIteration } from "@/components/home-iterations";
import { block } from "@/lib/reveal";
import { useHomeReveal } from "@/components/home-reveal/use-home-reveal";
import { RevealSwitcher } from "@/components/home-reveal/reveal-switcher";
import { Word, Words } from "@/components/home-reveal/words";
import { cn } from "@/lib/utils";

const sectionTitles: Partial<Record<HomeVersion, SectionTitleStyle>> = { 19: "above", 20: "margin", 21: "caps", 22: "rule" };

// `hug` keeps the names on one line at their own width, so phones have room for the dates
// next to version 3's larger text. The logo's corners scale with its size.
function ExperienceRowContent({ exp, hug, logoSize = 38 }: { exp: ExperienceItem; hug?: boolean; logoSize?: number }) {
  return (
    <>
      <div className={cn("flex items-center gap-3", hug && "shrink-0")}>
        <div
          data-morph="logo"
          className="shrink-0 overflow-hidden flex items-center justify-center"
          style={{ width: logoSize, height: logoSize, borderRadius: logoSize * (10.36 / 38), backgroundColor: "var(--color-surface)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={exp.logo}
            alt={exp.company}
            width={logoSize}
            height={logoSize}
            className="w-full h-full object-contain"
          />
        </div>
        <div className={cn("flex flex-col gap-0.5", !hug && "w-[184px]")}>
          <span data-morph="role" className="font-medium text-base" style={{ lineHeight: 1.3, color: "var(--color-fg)" }}>
            {exp.role}
          </span>
          <span data-morph="company" className="text-sm" style={{ lineHeight: 1.3, color: "var(--color-fg)", opacity: 0.7 }}>
            {exp.company}
          </span>
        </div>
      </div>
      <span
        data-morph="period"
        className="text-sm text-right"
        style={{ lineHeight: 1.643, fontVariantNumeric: "tabular-nums", color: "var(--color-fg)" }}
      >
        {exp.period}
      </span>
    </>
  );
}

export default function Home() {
  const [version, setVersion] = useHomeVersion();
  const isV16 = version === 16;
  // The live layout with the carousel, the case study cards and a plain experience list
  const isTransition = version >= 17;
  // The same with bigger text, medium instead of semi-bold, and covers that zoom
  const isV18Up = version >= 18;
  // And with a small title on each section
  const titles = sectionTitles[version];
  const sectionName = (id: string, label: string) =>
    titles ? { "aria-labelledby": `${id}-label` } : { "aria-label": label };
  const neueMontreal = isV16 || isTransition;
  // From version 3 to 16, the page sits on a 12 column, 1200px grid with 24px
  // gutters. Text takes the middle 6 columns (588px).
  const onGrid = isOnGrid(version);
  // Iterations keep version 3's menu, bio and carousel and replace everything below.
  const iteration = isIteration(version);
  // The page's side margins
  const gutters = isV18Up ? "px-4 sm:px-6" : "px-6";
  // The text column plus its 24px gutters. Version 18 up has larger text, so a wider column.
  const columnWidth = isV18Up ? "max-w-[calc(var(--container-column)+48px)]" : "max-w-[608px]";
  const textColumn = onGrid && "mx-auto w-full max-w-[588px]";
  const [surfOpen, setSurfOpen] = useState(false);
  const [surfPeeking, setSurfPeeking] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const showRaf   = useRef<number | undefined>(undefined);
  const cardRef = useRef<HTMLDivElement>(null);
  const surfDeviceRef = useRef<HTMLDivElement>(null);
  const constraintsRef = useRef<HTMLDivElement>(null);
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const shadersVideoRef = useRef<HTMLVideoElement>(null);
  const toolsVideoRef   = useRef<HTMLVideoElement>(null);
  const surfHandleRef = useRef<SurfDeviceHandle>(null);
  const surfPausedByModal = useRef(false);
  const [videoModal, setVideoModal] = useState<{ src: string; scale: number; offsetX: number; offsetY: number; frameDataUrl: string | null } | null>(null);
  const [activeProject, setActiveProject] = useState<'shaders' | 'tools' | null>(null);
  // The hover previews are 15 MB, so they only load once the pointer reaches the bio
  const [previewsWanted, setPreviewsWanted] = useState(false);
  const [cardSnappedHidden, setCardSnappedHidden] = useState(false);
  const [selectedExperience, setSelectedExperience] = useState<ExperienceItem | null>(null);
  const [modalClosing, setModalClosing] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const originRectsRef = useRef<OriginRects | null>(null);
  const cardX = useMotionValue(0);
  const cardY = useMotionValue(0);
  const cardSpringsRef = useRef<{ x: AnimationPlaybackControls | null; y: AnimationPlaybackControls | null }>({ x: null, y: null });
  const prefersReducedMotion = useMotionPreference();
  // Version 21's hero comes in with its own reveal. With it on, the fades here are off.
  const reveal = useHomeReveal(version === 21);
  const revealing = reveal.id !== 0;
  const still = (opacity = 1) => ({ initial: false as const, animate: { opacity } });

  const SHADERS_VIDEO_SRC = "https://res.cloudinary.com/dcewfztrv/video/upload/q_auto,f_auto,vc_auto/v1776636361/shader-playground-walkthrough_a9sotg.mp4";
  const TOOLS_VIDEO_SRC = "https://res.cloudinary.com/dcewfztrv/video/upload/q_auto,f_auto,vc_auto/v1775757301/ui-sound-lab-walkthrough_nrszl7.mp4";

  // The first frame, at twice the card's size
  const previewPoster = (src: string) =>
    src.replace("q_auto,f_auto,vc_auto", "so_0,w_512,q_auto,f_jpg").replace(/\.mp4$/, ".jpg");

  const CARD_W = 256;
  const CARD_H = 144;

  const handleProjectEnter = (project: 'shaders' | 'tools', e: React.MouseEvent) => {
    clearTimeout(hideTimer.current);
    cancelAnimationFrame(showRaf.current!);
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const newX = rect.left + rect.width / 2 - CARD_W / 2;
    const newY = rect.top - CARD_H - 12;
    if (activeProject === null) {
      // Stop any lingering spring animations so .set() has uncontested ownership.
      cardSpringsRef.current.x?.stop();
      cardSpringsRef.current.y?.stop();
      cardSpringsRef.current = { x: null, y: null };
      // Pre-position using current rect so the card is never at (0,0).
      cardX.set(newX);
      cardY.set(newY);
      // Re-measure inside RAF: by this point any font-load layout shift that
      // happened since mouseenter has already settled, giving the correct position.
      showRaf.current = requestAnimationFrame(() => {
        const freshRect = el.getBoundingClientRect();
        cardX.set(freshRect.left + freshRect.width / 2 - CARD_W / 2);
        cardY.set(freshRect.top - CARD_H - 12);
        setActiveProject(project);
      });
    } else {
      // Spring between positions when card is already visible
      if (prefersReducedMotion) {
        cardX.set(newX);
        cardY.set(newY);
      } else {
        cardSpringsRef.current.x = animate(cardX, newX, { type: 'spring', stiffness: 400, damping: 35 });
        cardSpringsRef.current.y = animate(cardY, newY, { type: 'spring', stiffness: 400, damping: 35 });
      }
      setActiveProject(project);
    }
  };

  const startHideTimer = () => {
    cancelAnimationFrame(showRaf.current!);
    cardSpringsRef.current.x?.stop();
    cardSpringsRef.current.y?.stop();
    cardSpringsRef.current = { x: null, y: null };
    hideTimer.current = setTimeout(() => setActiveProject(null), 200);
  };

  const closeModal = () => {
    setModalClosing(true);
    setCardSnappedHidden(false);
    setVideoModal(null);
  };

  const handlePasswordModalState = useCallback((state: PasswordModalState) => {
    setPasswordModalOpen(state !== "closed");
    setModalClosing(state === "closing");
  }, []);

  const closeSurf = () => {
    setSurfOpen(false);
  };
  const [deviceScale, setDeviceScale] = useState(1);
  const [isTouch, setIsTouch] = useState(false);

  const DEVICE_W = 420;
  const DEVICE_H = 440;

  useEffect(() => {
    const update = () => {
      setDeviceScale(Math.min(1, (window.innerWidth - 32) / DEVICE_W));
      setIsTouch(window.matchMedia('(hover: none)').matches);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (videoModal) closeModal();
        else if (surfOpen && !passwordModalOpen) closeSurf();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [surfOpen, videoModal, passwordModalOpen]);

  useEffect(() => {
    const modalOpen = !!(videoModal || selectedExperience || passwordModalOpen);
    if (modalOpen) {
      if (surfHandleRef.current?.isPlaying()) {
        surfHandleRef.current.pause();
        surfPausedByModal.current = true;
      }
    } else {
      if (surfPausedByModal.current) {
        surfHandleRef.current?.resume();
        surfPausedByModal.current = false;
      }
    }
  }, [videoModal, selectedExperience, passwordModalOpen]);

  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      // bfcache restore: Framer Motion's RAF loop restarts and can replay stale
      // animation state from the previous session. Reset everything so the next
      // hover starts clean.
      cancelAnimationFrame(showRaf.current!);
      clearTimeout(hideTimer.current);
      cardSpringsRef.current.x?.stop();
      cardSpringsRef.current.y?.stop();
      cardSpringsRef.current = { x: null, y: null };
      cardX.set(0);
      cardY.set(0);
      setActiveProject(null);
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [cardX, cardY]);

  useEffect(() => {
    // Their experience list doesn't open, so the images are never shown
    if (isV16 || isTransition) return;
    const images = experience.flatMap((exp) => exp.image ? [exp.image] : []);
    images.forEach((src) => { new Image().src = src; });
  }, [isV16, isTransition]);

  return (
    <main
      // Remounts to turn the fades on or off, and to play them again
      key={revealing ? "reveal" : reveal.run}
      ref={reveal.root}
      data-reveal={revealing ? "pending" : undefined}
      data-font={neueMontreal ? "neue-montreal" : undefined}
      data-design={version >= 11 && version <= 15 ? version : undefined}
      data-type-scale={onGrid || isV18Up ? "large" : undefined}
      className={cn(
        "min-h-screen relative overflow-visible",
        !iteration && "pb-10 md:pb-[60px] lg:pb-[80px]",
        !onGrid && "pt-10 md:pt-[60px] lg:pt-[80px]"
      )}
      style={{
        backgroundColor: "var(--color-bg)",
        // These are semi-bold where the others are medium
        ...((version === 3 || version === 9 || version === 10 || (neueMontreal && !isV18Up)) && { "--font-weight-medium": 600 }),
      } as React.CSSProperties}
    >
      {onGrid && <HomeNav />}

      {/* 636 = 6 columns plus their 24px gutters.
          On the grid it fills 90% of the viewport, menu included, and the carousel starts right
          below. 132 = the 52px menu plus the 80px section gap, so the text centers between the two. */}
      <div
        data-home="hero"
        className={cn(
          "relative mx-auto w-full flex flex-col gap-4",
          gutters,
          onGrid ? "min-h-[90svh] max-w-[636px] items-center justify-center pb-20 pt-[132px] text-center" : columnWidth
        )}
      >

        {/* Name + Title */}
        <div className={cn("flex", onGrid ? "items-center" : "w-[210px] flex-col gap-0.5")}>
          <motion.h1
            {...(revealing ? still() : block(0, prefersReducedMotion))}
            className={cn(isV18Up ? "font-semibold" : "font-medium", "text-base", onGrid && "flex items-center gap-2.5")}
            style={{ lineHeight: 1.3, color: "var(--color-fg)" }}
          >
            {/* Placeholder photo */}
            {onGrid && <span aria-hidden="true" className="size-8 shrink-0 rounded-full bg-[var(--color-border)]" />}
            <Words on={revealing}>Sebastião Salgado</Words>
          </motion.h1>
          {!onGrid && <motion.p
            initial={{ opacity: 0, ...(prefersReducedMotion ? {} : { filter: "blur(8px)" }) }}
            animate={{ opacity: 0.54, filter: "blur(0px)" }}
            transition={{ duration: prefersReducedMotion ? 0.2 : 0.4, ease: [0.23, 1, 0.32, 1], delay: 0.08 }}
            {...(revealing && still(0.54))}
            className="text-sm"
            style={{ lineHeight: 1.3, color: "var(--color-fg)" }}
          >
            <Words on={revealing}>Founding Product Designer</Words>
          </motion.p>}
        </div>

        {/* Bio */}
        <motion.div
          initial={{ opacity: 0, ...(prefersReducedMotion ? {} : { filter: "blur(8px)" }) }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.4, ease: [0.23, 1, 0.32, 1], delay: 0.16 }}
          {...(revealing && still())}
          onMouseEnter={() => { if (!isTouch) setPreviewsWanted(true); }}
        >
          {!onGrid && (
            <>
              <p className="text-base" style={{ lineHeight: 1.5, textWrap: "pretty", color: "var(--color-fg-muted)" }}>
                <Words on={revealing}>Founding product designer at a stealth AI company, building consumer wellness apps from zero to one. I work close to product, shaping experiments across onboarding, activation, and retention with a focus on both user value and long term outcomes.</Words>
              </p>
              <div className="h-[0.75em]" />
            </>
          )}
          <p className="text-base" style={{ lineHeight: 1.5, color: "var(--color-fg-muted)" }}>
            {/* On the grid the bio is one running paragraph */}
            {onGrid && "Founding product designer at a startup in stealth mode, building consumer apps from 0 to 1. I work close to product, shipping experiments across onboarding, activation, and retention with a focus on both user value and long-term outcomes. "}
            <Words on={revealing}>In my free time, I build</Words>{" "}
            <Word on={revealing}><DirectionalUnderline as="a" href="https://ui-sound-lab.sebsalgado.com/" target="_blank" className="font-medium inline-flex items-center whitespace-nowrap text-base" style={{ color: 'var(--color-fg)' }} onMouseEnter={(e) => { if (!isTouch) handleProjectEnter('tools', e); }} onMouseLeave={!isTouch ? startHideTimer : undefined}>UI Sound Lab<svg className="ml-[0.3em] mr-[0.15em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></DirectionalUnderline>,</Word>{" "}
            <Word on={revealing}><DirectionalUnderline as="a" href="https://shader-playground.sebsalgado.com/" target="_blank" className="font-medium inline-flex items-center whitespace-nowrap text-base" style={{ color: 'var(--color-fg)' }} onMouseEnter={(e) => { if (!isTouch) handleProjectEnter('shaders', e); }} onMouseLeave={!isTouch ? startHideTimer : undefined}>Shader Playground<svg className="ml-[0.3em] mr-[0.15em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></DirectionalUnderline>,</Word>{" "}<Word on={revealing}><span className="whitespace-nowrap">and{" "}
            <Toggle
              data-surf-toggle
              pressed={surfOpen}
              onPressedChange={(open) => (open ? setSurfOpen(true) : closeSurf())}
              variant="outline"
              className="rounded-[8px] h-auto min-w-0 py-0.5 px-1.5 mr-0.5 gap-1 font-medium whitespace-nowrap
                         border-[var(--color-border)]
                         hover:bg-[var(--color-surface)] hover:text-[var(--color-fg)]
                         data-[state=on]:bg-[var(--color-surface)] data-[state=on]:text-[var(--color-fg)] data-[state=on]:border-[var(--color-border)]
                         data-[state=on]:hover:bg-transparent
                         active:scale-[0.97]
                         transition-[transform,border-color,background-color] duration-150 cursor-pointer"
              style={{ color: 'var(--color-fg)', verticalAlign: 'middle', fontSize: 'inherit', lineHeight: 1.2, marginBottom: '2px' }}
              onMouseEnter={() => { if (!isTouch) setSurfPeeking(true); }}
              onMouseLeave={() => { if (!isTouch) setSurfPeeking(false); }}
            >
              surf
            </Toggle>.</span></Word>
          </p>
        </motion.div>
      </div>

      {/* Selected Work: breaks out of the text column */}
      <motion.div data-home="carousel" {...(revealing ? still() : block(0.32, prefersReducedMotion))} className={cn((version === 1 || isTransition) && "mt-6 md:mt-10", version === 2 && "mt-20", titles && "mt-9", titles === "caps" && "mt-12 md:mt-14")}>
        {titles && (
          <div className={cn("mx-auto w-full", columnWidth, gutters)}>
            <div data-reveal-word={revealing || undefined} className={cn(revealing && "w-fit")}>
              <SectionTitle id="carousel-label" variant={titles} delay={0} still={revealing} fullBleed>Selected work</SectionTitle>
            </div>
          </div>
        )}
        {version === 1 ? <SelectedWorkVideo /> : <ScreensCarousel key={isV16 ? 9 : version} scale={onGrid ? 0.9 : isTransition ? 0.85 : 0.6} mobileScale={isV18Up ? 0.6 : undefined} holdDrift={reveal.holdDrift} />}
      </motion.div>

      {iteration && <HomeIteration version={version} onModalStateChange={handlePasswordModalState} />}

      {!iteration && <div
        data-reveal-rest={revealing || undefined}
        className={cn(
          "relative mx-auto w-full",
          gutters,
          onGrid ? "max-w-[1248px]" : columnWidth,
          version === 1 || isTransition ? "mt-6 md:mt-10" : "mt-20",
          onGrid && "md:mt-32",
          titles && "mt-9",
          titles === "caps" && "mt-12 md:mt-14"
        )}
      >
        {/* Version 21: 48px above each title, 56px from 768px up. Below the first one, 12px of it is
            the experience section's margin or its last row's padding. */}
        <div className={cn("flex flex-col", version === 1 || isTransition ? "gap-6" : "gap-20", onGrid && "md:gap-32", titles === "caps" && "gap-9 md:gap-11")}>

          <section id="work" tabIndex={-1} {...sectionName("work", "Work")} className="relative scroll-mt-20 outline-none!">
            {titles && <SectionTitle id="work-label" variant={titles} delay={0.38}>Case studies</SectionTitle>}
            <SelectedWorkCards
              layout={onGrid ? "horizontal" : isV18Up ? "zoom" : "stacked"}
              morph={!onGrid && !isTransition}
              // So the pop-up can be reviewed; live, it's once every 12 hours
              alwaysAsk={isV18Up && CAN_SWITCH}
              onModalStateChange={handlePasswordModalState}
            />
          </section>

          {/* Experience. On the grid it's a plain list: on the middle 6 columns in version 3, on the
              middle 4 in version 10 once they're wide enough for a row. Before that the rows highlight
              and open a modal, and in version 2 their own 12px padding doesn't count towards the
              section gap. */}
          <section id="experience" tabIndex={-1} {...sectionName("experience", "Experience")} className={cn("relative scroll-mt-20 outline-none!", titles && "mt-3", titles === "margin" && "lg:mt-0", onGrid && "md:grid md:grid-cols-12 md:gap-x-6")}>
          {titles && <SectionTitle id="experience-label" variant={titles} delay={0.44} className="lg:mt-3.5">Experience</SectionTitle>}
          <motion.div
            {...block(0.44, prefersReducedMotion)}
            className={cn(
              "flex flex-col",
              !onGrid && !isTransition && "-mx-2 sm:-mx-3",
              version === 2 && "-my-3",
              onGrid && "max-md:mx-auto max-md:w-full max-md:max-w-[588px] md:col-span-6 md:col-start-4",
              version === 10 && "min-[70rem]:col-span-4 min-[70rem]:col-start-5"
            )}
          >
            {onGrid ? (
              <>
                <h2 className="pb-8 text-base font-medium leading-[1.3] text-[var(--color-fg)]">Experience</h2>
                <ul className="flex flex-col gap-6">
                  {experience.map((exp) => (
                    <li key={exp.company} className="flex items-center justify-between gap-1">
                      <ExperienceRowContent exp={exp} hug />
                    </li>
                  ))}
                </ul>
              </>
            ) : isTransition ? (
              // Under a title, the first row's own padding would push it away
              <ul className={cn("flex flex-col", titles && "-mt-3", titles === "margin" && "lg:mt-0")}>
                {experience.map((exp) => (
                  <li key={exp.company} className="flex items-center justify-between gap-1 py-3">
                    <ExperienceRowContent exp={exp} hug logoSize={isV18Up ? 44 : undefined} />
                  </li>
                ))}
              </ul>
            ) : (
            <AnimatedBackground
              enableHover={!isTouch}
              className="rounded-xl bg-black/[0.04] dark:bg-white/[0.06]"
              transition={{ type: "spring", stiffness: 400, damping: 35 }}
              resetKey={selectedExperience?.company}
            >
              {experience.map((exp) => (
                <div
                  key={exp.company}
                  data-id={exp.company}
                  className="w-full cursor-pointer"
                  style={{ opacity: selectedExperience?.company === exp.company ? 0 : 1 }}
                  onClick={(e) => {
                    const row = e.currentTarget as HTMLElement;
                    const rowRect = row.getBoundingClientRect();
                    const get = (key: string) =>
                      row.querySelector(`[data-morph="${key}"]`)?.getBoundingClientRect();
                    const logo = get("logo"),
                      role = get("role"),
                      company = get("company"),
                      period = get("period");
                    if (logo && role && company && period) {
                      originRectsRef.current = { row: rowRect, logo, role, company, period };
                    }
                    setSelectedExperience(exp);
                  }}
                >
                  <motion.div whileTap={{ scale: 0.98 }} transition={{ duration: 0.1, ease: [0.23, 1, 0.32, 1] }} className="flex w-full items-center justify-between px-3 py-3">
                    <ExperienceRowContent exp={exp} />
                  </motion.div>
                </div>
              ))}
            </AnimatedBackground>
            )}
          </motion.div>
          </section>

          {/* Testimonials */}
          <section id="testimonials" tabIndex={-1} {...sectionName("testimonials", "Testimonials")} className={cn("relative scroll-mt-20 outline-none!", textColumn)}>
            {titles && <SectionTitle id="testimonials-label" variant={titles} delay={0.52} className="lg:mt-1">Testimonials</SectionTitle>}
            <motion.div {...block(0.52, prefersReducedMotion)}>
              {/* Remounts because it measures its height for the column it's in */}
              <Testimonials key={onGrid ? "grid" : "column"} align={titles === "caps" ? "left" : "center"} />
            </motion.div>
          </section>

          {/* Social links. Only version 21 gives them a title. */}
          <section
            aria-labelledby={titles === "caps" ? "connect-label" : undefined}
            className={cn((version === 1 || isTransition) && "mt-2", titles === "caps" && "mt-3", textColumn)}
          >
            {titles === "caps" && <SectionTitle id="connect-label" variant={titles} delay={0.56}>Connect</SectionTitle>}
            <motion.div {...block(0.56, prefersReducedMotion)} className="flex flex-wrap justify-between gap-2 sm:gap-x-6">
              {socials.map((s) => (
                <DirectionalUnderline
                  as="a"
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                  // Stays at 16px on phones: at 18px the four links no longer fit on one line
                  className="group flex items-center text-base font-medium in-data-[type-scale=large]:max-sm:text-[1rem]"
                  style={{ lineHeight: 1.5, color: "var(--color-fg)" }}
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
              ))}
            </motion.div>
          </section>
        </div>
      </div>}

      <AnimatePresence>
        {surfPeeking && !surfOpen && (
          <motion.div
            className="fixed bottom-0 left-0 right-0 flex justify-center pointer-events-none z-40"
            initial={prefersReducedMotion ? {} : { y: DEVICE_H * deviceScale }}
            animate={prefersReducedMotion ? {} : { y: (DEVICE_H - 80) * deviceScale }}
            exit={prefersReducedMotion ? {} : { y: DEVICE_H * deviceScale }}
            transition={{ duration: prefersReducedMotion ? 0.2 : 0.5, ease: [0.23, 1, 0.32, 1] }}
            style={prefersReducedMotion ? undefined : { transformOrigin: 'bottom center', transform: `scale(${deviceScale})` }}
          >
            <SurfDevice onClose={closeSurf} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false} onExitComplete={() => { dragX.set(0); dragY.set(0); }}>
        {(surfPeeking || surfOpen) && (
          <div
            ref={constraintsRef}
            className={`fixed inset-y-0 left-0 right-[var(--scrollbar-gap,0px)] pointer-events-none ${modalClosing ? 'z-[10002]' : 'z-[60]'}`}
          >
            {isTouch && surfOpen && (
              <div className="absolute inset-0 pointer-events-auto" onClick={closeSurf} />
            )}
            <motion.div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              initial={prefersReducedMotion ? {} : { y: "100vh" }}
              animate={prefersReducedMotion ? {} : { y: surfOpen ? 0 : "100vh" }}
              exit={prefersReducedMotion ? {} : { y: "100vh" }}
              transition={{ duration: prefersReducedMotion ? 0.2 : 0.5, ease: [0.23, 1, 0.32, 1] }}
            >
              <motion.div
                ref={surfDeviceRef}
                drag={surfOpen && !isTouch}
                dragConstraints={constraintsRef}
                dragMomentum={false}
                dragElastic={0}
                style={{ x: dragX, y: dragY }}
                className="pointer-events-auto"
                whileHover={surfOpen && !isTouch ? { cursor: 'grab' } : undefined}
                whileDrag={surfOpen && !isTouch ? { cursor: 'grabbing' } : undefined}
              >
                <div style={{ transform: `scale(${deviceScale})`, transformOrigin: 'center center' }}>
                  <SurfDevice ref={surfHandleRef} onClose={closeSurf} />
                </div>
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Shared video preview card */}
      <motion.div
        className="fixed z-[9999]"
        style={{ left: 0, top: 0, pointerEvents: activeProject ? 'auto' : 'none', x: cardX, y: cardY }}
      >
        <motion.div
          ref={cardRef}
          className="group w-64 rounded-lg shadow-md overflow-hidden cursor-pointer"
          animate={prefersReducedMotion ? {
            y: 0, scale: 1, filter: 'blur(0px)',
            opacity: cardSnappedHidden ? 0 : (activeProject ? 1 : 0),
          } : {
            y: activeProject ? 0 : 20,
            opacity: cardSnappedHidden ? 0 : (activeProject ? 1 : 0),
            scale: activeProject ? 1 : 0.98,
            filter: activeProject ? 'blur(0px)' : 'blur(4px)',
          }}
          initial={prefersReducedMotion ? { opacity: 0 } : { y: 20, opacity: 0, scale: 0.98, filter: 'blur(4px)' }}
          whileTap={{ scale: 0.97 }}
          transition={
            cardSnappedHidden
              ? { duration: 0 }
              : prefersReducedMotion
                ? { duration: activeProject ? 0.2 : 0.12, ease: [0.23, 1, 0.32, 1] }
                : activeProject
                  ? { duration: 0.25, ease: [0.23, 1, 0.32, 1], scale: { duration: 0.18, ease: [0.23, 1, 0.32, 1] } }
                  : { duration: 0.12, ease: [0.23, 1, 0.32, 1], scale: { duration: 0.12, ease: [0.23, 1, 0.32, 1] } }
          }
          onMouseEnter={() => clearTimeout(hideTimer.current)}
          onMouseLeave={startHideTimer}
          onClick={() => {
            const rect = cardRef.current?.getBoundingClientRect();
            const src = activeProject === 'shaders' ? SHADERS_VIDEO_SRC : TOOLS_VIDEO_SRC;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const modalWidth = Math.min(720, vw * 0.9);
            const scale = rect ? rect.width / modalWidth : 0.97;
            const offsetX = rect ? (rect.left + rect.width / 2) - vw / 2 : 0;
            const offsetY = rect ? (rect.top + rect.height / 2) - vh / 2 : 0;
            clearTimeout(hideTimer.current);
            const videoEl = activeProject === 'shaders' ? shadersVideoRef.current : toolsVideoRef.current;
            let frameDataUrl: string | null = null;
            if (videoEl && videoEl.readyState >= 2) {
              try {
                const canvas = document.createElement('canvas');
                canvas.width  = videoEl.videoWidth  || videoEl.clientWidth;
                canvas.height = videoEl.videoHeight || videoEl.clientHeight;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
                  frameDataUrl = canvas.toDataURL('image/jpeg', 0.92);
                }
              } catch {
                frameDataUrl = null;
              }
            }
            setCardSnappedHidden(true);
            setActiveProject(null);
            setVideoModal({ src, scale, offsetX, offsetY, frameDataUrl });
          }}
        >
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <motion.video
              ref={shadersVideoRef}
              autoPlay muted loop playsInline crossOrigin="anonymous"
              className="absolute inset-0 w-full h-full object-cover block"
              src={previewsWanted ? SHADERS_VIDEO_SRC : undefined}
              poster={previewsWanted ? previewPoster(SHADERS_VIDEO_SRC) : undefined}
              animate={{ opacity: activeProject === 'shaders' ? 1 : 0 }}
              transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
            />
            <motion.video
              ref={toolsVideoRef}
              autoPlay muted loop playsInline crossOrigin="anonymous"
              className="absolute inset-0 w-full h-full object-cover block"
              src={previewsWanted ? TOOLS_VIDEO_SRC : undefined}
              poster={previewsWanted ? previewPoster(TOOLS_VIDEO_SRC) : undefined}
              animate={{ opacity: activeProject === 'tools' ? 1 : 0 }}
              transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
            />
            {/* Play overlay */}
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center pointer-events-none">
              <div className="flex items-center gap-1 bg-black/40 group-hover:bg-black/60 backdrop-blur-md rounded-[8px] pl-1.5 pr-2 py-1.5 transition-colors duration-150 overflow-hidden">
                <Play className="w-3.5 h-3.5 text-white" />
                <span className="text-white text-sm font-medium leading-none">Play</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence onExitComplete={() => setModalClosing(false)}>
        {videoModal && (
          <>
            <motion.div
              key="video-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed left-0 top-0 z-[9999] h-full w-full bg-black/60 backdrop-blur-sm"
              onClick={closeModal}
            />
            <div className="fixed left-0 top-0 z-[10000] flex h-screen w-screen items-center justify-center pointer-events-none">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { scale: videoModal.scale, x: videoModal.offsetX, y: videoModal.offsetY, borderRadius: "8px" }}
              animate={prefersReducedMotion ? { opacity: 1 } : { scale: 1, x: 0, y: 0, borderRadius: "0px" }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, filter: "blur(8px)" }}
              transition={prefersReducedMotion ? { duration: 0.2, ease: [0.23, 1, 0.32, 1] } : {
                scale:        { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
                x:            { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
                y:            { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
                borderRadius: { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
                opacity:      { duration: 0.2, ease: [0.23, 1, 0.32, 1] },
                filter:       { duration: 0.2, ease: [0.23, 1, 0.32, 1] },
              }}
              className="pointer-events-auto relative aspect-video w-[min(720px,90vw)] overflow-hidden"
            >
              <VideoPlayer src={videoModal.src} onClose={closeModal} />
              {videoModal.frameDataUrl && (
                <motion.img
                  src={videoModal.frameDataUrl}
                  alt=""
                  aria-hidden="true"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  transition={{ delay: 0.35, duration: 0.15, ease: "easeOut" }}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              )}
            </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
      <JobExperienceModal
        experience={selectedExperience}
        originRects={originRectsRef.current}
        onCloseStart={() => setModalClosing(true)}
        onClose={() => { setSelectedExperience(null); originRectsRef.current = null; }}
        onExitComplete={() => setModalClosing(false)}
      />
      {version === 21 && <RevealSwitcher {...reveal} />}
      <HomeVersionSwitcher version={version} onChange={setVersion} />
    </main>
  );
}
