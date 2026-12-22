"use client";

import { useMotionPreference } from "@/hooks/use-motion-preference";
import { motion, AnimatePresence, useMotionValue } from "motion/react";
import { useState, useEffect, useRef, useCallback } from "react";
import { AnimatedBackground } from "@/components/motion-primitives/animated-background";
import { DirectionalUnderline } from "@/components/ui/directional-underline";
import { Toggle } from "@/components/ui/toggle";
import { useProjectPreviews } from "@/components/home/project-previews";
import SurfDevice, { SurfDeviceHandle } from "@/components/surf-device";
import { Testimonials } from "@/components/testimonials";
import { JobExperienceModal, type ExperienceItem, type OriginRects } from "@/components/job-experience-modal";
import { SelectedWorkCards, SelectedWorkVideo, type PasswordModalState } from "@/components/selected-work-section";
import { ScreensCarousel } from "@/components/screens-carousel";
import { SectionTitle, type SectionTitleStyle } from "@/components/section-title";
import { HomeNav } from "@/components/home-nav";
import { CAN_SWITCH, HomeVersionSwitcher, isIteration, isOnGrid, useHomeDesign, type HomeVersion } from "@/components/home-version-switcher";
import { experience, socials } from "@/lib/home-content";
import { HomeIteration } from "@/components/home-iterations";
import { block } from "@/lib/reveal";
import { useHomeReveal } from "@/components/home-reveal/use-home-reveal";
import { RevealSwitcher } from "@/components/home-reveal/reveal-switcher";
import { Word, Words } from "@/components/home-reveal/words";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";

const HomeStudy = dynamic(() => import("@/components/home-studies"));

const sectionTitles: Partial<Record<HomeVersion, SectionTitleStyle>> = { 19: "above", 20: "margin", 21: "caps", 22: "rule", 23: "caps" };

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
  const design = useHomeDesign();
  if (design.study) return (
    <HomeStudy
      key={design.study}
      study={design.study}
      surfPeek={design.surfPeek}
      typography={design.typography}
      footer={design.footer}
      work={design.work}
      sections={design.sections}
      previews={design.previews}
      jobs={design.jobs}
      button={design.button}
      header={design.header}
    />
  );
  return <OriginalHome {...design} />;
}

function OriginalHome({ version, typeStudy }: ReturnType<typeof useHomeDesign>) {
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
  // Preview V11 keeps the grid hero and uses all 12 columns for the covers only.
  const onGrid = isOnGrid(version);
  const wideCards = version === 23;
  const gridBody = onGrid && !wideCards;
  // Iterations keep version 3's menu, bio and carousel and replace everything below.
  const iteration = isIteration(version);
  // The page's side margins
  const gutters = isV18Up ? "px-4 sm:px-6" : "px-6";
  // The text column plus its 24px gutters. Version 18 up has larger text, so a wider column.
  const columnWidth = isV18Up ? "max-w-[calc(var(--container-column)+48px)]" : "max-w-[608px]";
  const textColumn = wideCards ? "mx-auto w-full max-w-column" : onGrid && "mx-auto w-full max-w-[588px]";
  const carouselTitle = !onGrid && titles;
  const [surfOpen, setSurfOpen] = useState(false);
  const [surfPeeking, setSurfPeeking] = useState(false);
  const previews = useProjectPreviews();
  const surfDeviceRef = useRef<HTMLDivElement>(null);
  const constraintsRef = useRef<HTMLDivElement>(null);
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const surfHandleRef = useRef<SurfDeviceHandle>(null);
  const surfPausedByModal = useRef(false);
  const [selectedExperience, setSelectedExperience] = useState<ExperienceItem | null>(null);
  const [modalClosing, setModalClosing] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const originRectsRef = useRef<OriginRects | null>(null);
  const prefersReducedMotion = useMotionPreference();
  // V10 and V11 share the same entrance. Disable the individual fades while it plays.
  const reveal = useHomeReveal(version === 21 || wideCards ? version : null);
  const revealing = reveal.id !== 0;
  const still = (opacity = 1) => ({ initial: false as const, animate: { opacity } });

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
        if (!previews.open && surfOpen && !passwordModalOpen) closeSurf();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [surfOpen, previews.open, passwordModalOpen]);

  useEffect(() => {
    const modalOpen = !!(previews.open || selectedExperience || passwordModalOpen);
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
  }, [previews.open, selectedExperience, passwordModalOpen]);

  useEffect(() => {
    // Their experience list doesn't open, so the images are never shown
    if (isV16 || isTransition) return;
    const images = experience.flatMap((exp) => exp.image ? [exp.image] : []);
    images.forEach((src) => { new Image().src = src; });
  }, [isV16, isTransition]);

  return (
    <main
      // Remounts to turn the fades on or off, and to play them again
      key={revealing ? `reveal-${version}` : reveal.run}
      ref={reveal.root}
      data-reveal={revealing ? "pending" : undefined}
      data-font={neueMontreal ? "neue-montreal" : undefined}
      data-design={version >= 11 && version <= 15 ? version : undefined}
      data-type-study={typeStudy}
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
          onGrid ? "min-h-[90svh] max-w-[636px] items-center justify-center pb-20 pt-[132px] text-center" : columnWidth,
          typeStudy && "gap-5",
          typeStudy === "minimal" && "max-w-[738px] gap-6"
        )}
      >

        {/* Name + Title */}
        <div className={cn("flex", onGrid ? "items-center" : "w-[210px] flex-col gap-0.5")}>
          <motion.h1
            {...(revealing ? still() : block(0, prefersReducedMotion))}
            className={cn(isV18Up ? "font-semibold" : "font-medium", "text-base", onGrid && "flex items-center gap-2.5", typeStudy && "gap-3 tracking-[-0.02em]")}
            style={{ lineHeight: 1.3, color: "var(--color-fg)" }}
          >
            {/* Placeholder photo */}
            {onGrid && <span aria-hidden="true" data-reveal-word={revealing || undefined} className={cn("shrink-0 rounded-full bg-[var(--color-border)]", typeStudy ? "size-11" : "size-8")} />}
            <span><Words on={revealing}>Sebastião Salgado</Words></span>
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
          onMouseEnter={typeStudy ? undefined : previews.preload}
        >
          {!onGrid && (
            <>
              <p className="text-base" style={{ lineHeight: 1.5, textWrap: "pretty", color: "var(--color-fg-muted)" }}>
                <Words on={revealing}>Founding product designer at a stealth AI company, building consumer apps from zero to one. I work close to product, shaping experiments across onboarding, activation, and retention with a focus on both user value and long term outcomes.</Words>
              </p>
              <div className="h-[0.75em]" />
            </>
          )}
          {typeStudy ? (
            <p className="text-base text-balance leading-[1.35] tracking-[-0.012em] text-[var(--color-fg-muted)]">
              <span className={cn(typeStudy === "minimal" && "text-[var(--color-fg)]")}>
                <Words on={revealing}>Founding product designer at a startup in stealth mode, building consumer apps from zero to one.</Words>
              </span>{" "}
              <Words on={revealing}>I&nbsp;work closely with the product team to ship experiments across onboarding, activation, and&nbsp;retention.</Words>
            </p>
          ) : (
          <p className="text-base" style={{ lineHeight: 1.5, color: "var(--color-fg-muted)" }}>
            {/* On the grid the bio is one running paragraph */}
            {onGrid && <><Words on={revealing}>Founding product designer at a startup in stealth mode, building consumer apps from 0 to 1. I work close to product, shipping experiments across onboarding, activation, and retention with a focus on both user value and long-term outcomes.</Words>{" "}</>}
            <Words on={revealing}>In my free time, I build</Words>{" "}
            <Word on={revealing}>{previews.link("tools", "text-base")},</Word>{" "}
            <Word on={revealing}>{previews.link("shaders", "text-base")},</Word>{" "}<Word on={revealing}><span className="whitespace-nowrap">and{" "}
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
          )}
        </motion.div>
      </div>

      {/* Selected Work: breaks out of the text column */}
      <motion.div data-home="carousel" {...(revealing ? still() : block(0.32, prefersReducedMotion))} className={cn(!onGrid && (version === 1 || isTransition) && "mt-6 md:mt-10", version === 2 && "mt-20", carouselTitle && "mt-9", carouselTitle === "caps" && "mt-12 md:mt-14")}>
        {carouselTitle && (
          <div className={cn("mx-auto w-full", columnWidth, gutters)}>
            <div data-reveal-word={revealing || undefined} className={cn(revealing && "w-fit")}>
              <SectionTitle id="carousel-label" variant={carouselTitle} delay={0} still={revealing} fullBleed>Selected work</SectionTitle>
            </div>
          </div>
        )}
        {version === 1 ? <SelectedWorkVideo /> : <ScreensCarousel key={isV16 ? 9 : version} scale={onGrid ? 0.9 : isTransition ? 0.85 : 0.6} mobileScale={!onGrid && isV18Up ? 0.6 : undefined} holdDrift={reveal.holdDrift} />}
      </motion.div>

      {iteration && <HomeIteration version={version} onModalStateChange={handlePasswordModalState} />}

      {!iteration && <div
        data-reveal-rest={revealing || undefined}
        className={cn(
          "relative mx-auto w-full",
          gutters,
          onGrid ? "max-w-[1248px]" : columnWidth,
          wideCards ? "mt-40" : [
            version === 1 || isTransition ? "mt-6 md:mt-10" : "mt-20",
            onGrid && "md:mt-32",
            titles && "mt-9",
            titles === "caps" && "mt-12 md:mt-14"
          ]
        )}
      >
        {/* Version 21: 48px above each title, 56px from 768px up. Below the first one, 12px of it is
            the experience section's margin or its last row's padding. */}
        <div className={cn("flex flex-col", wideCards ? "gap-40" : [
          version === 1 || isTransition ? "gap-6" : "gap-20",
          onGrid && "md:gap-32",
          titles === "caps" && "gap-9 md:gap-11"
        ])}>

          <section id="work" tabIndex={-1} {...sectionName("work", "Work")} className="relative scroll-mt-20 outline-none!">
            {titles && <SectionTitle id="work-label" variant={titles} delay={0.38}>Case studies</SectionTitle>}
            <SelectedWorkCards
              layout={wideCards ? "wide-zoom" : onGrid ? "horizontal" : isV18Up ? "zoom" : "stacked"}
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
          <section id="experience" tabIndex={-1} {...sectionName("experience", "Experience")} className={cn("relative scroll-mt-20 outline-none!", titles && !wideCards && "mt-3", titles === "margin" && "lg:mt-0", wideCards && textColumn, gridBody && "md:grid md:grid-cols-12 md:gap-x-6")}>
          {titles && <SectionTitle id="experience-label" variant={titles} delay={0.44} className="lg:mt-3.5">Experience</SectionTitle>}
          <motion.div
            {...block(0.44, prefersReducedMotion)}
            className={cn(
              "flex flex-col",
              !gridBody && !isTransition && "-mx-2 sm:-mx-3",
              version === 2 && "-my-3",
              gridBody && "max-md:mx-auto max-md:w-full max-md:max-w-[588px] md:col-span-6 md:col-start-4",
              version === 10 && "min-[70rem]:col-span-4 min-[70rem]:col-start-5"
            )}
          >
            {gridBody ? (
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
                  <li key={exp.company} className={cn("flex items-center justify-between gap-1 py-3", wideCards && "last:pb-0")}>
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
              <Testimonials key={gridBody ? "grid" : "column"} align={titles === "caps" ? "left" : "center"} />
            </motion.div>
          </section>

          {/* Social links */}
          <section
            aria-labelledby={titles === "caps" ? "connect-label" : undefined}
            className={cn(!wideCards && (version === 1 || isTransition) && "mt-2", !wideCards && titles === "caps" && "mt-3", textColumn)}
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
            className={`fixed inset-y-0 left-0 right-[var(--scrollbar-gap,0px)] pointer-events-none ${modalClosing || previews.closing ? 'z-[10002]' : 'z-[60]'}`}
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
      {previews.overlay}
      <JobExperienceModal
        experience={selectedExperience}
        originRects={originRectsRef.current}
        onCloseStart={() => setModalClosing(true)}
        onClose={() => { setSelectedExperience(null); originRectsRef.current = null; }}
        onExitComplete={() => setModalClosing(false)}
      />
      {reveal.showControls && <RevealSwitcher {...reveal} />}
      <HomeVersionSwitcher />
    </main>
  );
}
