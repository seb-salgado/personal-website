"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValue, animate, type AnimationPlaybackControls } from "motion/react";
import { Play } from "lucide-react";
import { PlayPill } from "./play-pill";
import { DirectionalUnderline } from "@/components/ui/directional-underline";
import { VideoPlayer } from "@/components/ui/video-player";
import { useMotionPreference } from "@/hooks/use-motion-preference";

const projects = {
  tools: { name: "UI Sound Lab", href: "https://ui-sound-lab.sebsalgado.com/" },
  shaders: { name: "Shader Playground", href: "https://shader-playground.sebsalgado.com/" },
};

const SHADERS_VIDEO_SRC = "https://res.cloudinary.com/dcewfztrv/video/upload/q_auto,f_auto,vc_auto/v1776636361/shader-playground-walkthrough_a9sotg.mp4";
const TOOLS_VIDEO_SRC = "https://res.cloudinary.com/dcewfztrv/video/upload/q_auto,f_auto,vc_auto/v1775757301/ui-sound-lab-walkthrough_nrszl7.mp4";

// The first frame, at twice the card's size
const previewPoster = (src: string) =>
  src.replace("q_auto,f_auto,vc_auto", "so_0,w_512,q_auto,f_jpg").replace(/\.mp4$/, ".jpg");

const CARD_W = 256;
const CARD_H = 144;

// With `hold`, the card and player keep the recordings' own shape instead of cropping them.
const VIDEO_RATIO = 1696 / 1080;
const HOLD_CARD_H = Math.round(CARD_W / VIDEO_RATIO);
const HOLD_SECONDS = 2;
const PLAYER_RADIUS = 14;
// As wide as the page's grid, or as tall as the window allows
const playerWidth = () => Math.min(1200, window.innerWidth * 0.9, (window.innerHeight - 96) * VIDEO_RATIO);

type ProjectId = keyof typeof projects;

function cardPosition(rect: DOMRect, cardH = CARD_H) {
  const x = Math.max(12, Math.min(rect.left + (rect.width - CARD_W) / 2, window.innerWidth - CARD_W - 12));
  const y = rect.top >= cardH + 24 ? rect.top - cardH - 12 : rect.bottom + 12;
  return { x, y };
}

// Both bios use the same hover card and expand it into the full walkthrough.
// `hold` (V49) also opens it after two seconds of hovering, and makes the player as wide as
// the page.
export function useProjectPreviews(linkStyle: "directional" | "underlined" = "directional", hold = false) {
  const cardH = hold ? HOLD_CARD_H : CARD_H;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const showRaf = useRef<number | undefined>(undefined);
  const cardRef = useRef<HTMLButtonElement>(null);
  const activeCard = useRef<ProjectId | null>(null);
  const shadersVideoRef = useRef<HTMLVideoElement>(null);
  const toolsVideoRef = useRef<HTMLVideoElement>(null);
  const [videoModal, setVideoModal] = useState<{ src: string; scale: number; offsetX: number; offsetY: number; frameDataUrl: string | null; muted: boolean } | null>(null);
  const [activeProject, setActiveProject] = useState<'shaders' | 'tools' | null>(null);
  // The hover previews are 15 MB, so they only load once the pointer reaches the bio
  const [previewsWanted, setPreviewsWanted] = useState(false);
  const [cardSnappedHidden, setCardSnappedHidden] = useState(false);
  const [modalClosing, setModalClosing] = useState(false);
  const cardX = useMotionValue(0);
  const cardY = useMotionValue(0);
  const cardSpringsRef = useRef<{ x: AnimationPlaybackControls | null; y: AnimationPlaybackControls | null }>({ x: null, y: null });
  const prefersReducedMotion = useMotionPreference();
  const progress = useMotionValue(0);
  const sweep = useRef<{ project: ProjectId; controls: AnimationPlaybackControls } | null>(null);
  // After closing the player, the pointer has to leave before the sweep can run again
  const mustLeave = useRef(false);
  const anchor = useRef<HTMLElement | null>(null);
  const openedAt = useRef(0);
  const pointerAway = useRef(true);
  const dialogRef = useRef<HTMLDivElement>(null);
  const isOpen = Boolean(videoModal);

  function preload() {
    if (window.matchMedia("(hover: hover)").matches) setPreviewsWanted(true);
  }

  function link(project: keyof typeof projects, className = "") {
    const { name, href } = projects[project];
    const hover = {
      onMouseEnter: (event: React.MouseEvent) => {
        if (window.matchMedia("(hover: hover)").matches) handleProjectEnter(project, event);
      },
      onMouseLeave: startHideTimer,
    };
    const props = {
      href,
      target: "_blank",
      rel: "noopener noreferrer",
      style: { color: "var(--color-fg)" },
      ...(hold ? {} : hover),
    };
    if (hold) {
      return (
        <span
          {...hover}
          data-project-preview
          className={`whitespace-nowrap py-1.5 ${className}`}
          onMouseMove={(event) => {
            // Scrolling a name under a still pointer doesn't count as hovering it
            if (!event.movementX && !event.movementY) return;
            // The browser doesn't always say the pointer entered, such as after the player closes
            if (activeCard.current !== project && !isOpen && !modalClosing) hover.onMouseEnter(event);
            startSweep(project);
          }}
        >
          <a {...props} className="font-medium underline decoration-1 underline-offset-4">{name}</a>
        </span>
      );
    }
    if (linkStyle === "underlined") {
      return (
        <a {...props} className={`font-medium whitespace-nowrap underline decoration-1 underline-offset-4 ${className}`}>
          {name}
        </a>
      );
    }
    return (
      <DirectionalUnderline
        as="a" {...props}
        className={`font-medium inline-flex items-center whitespace-nowrap ${className}`}
      >
        {name}
        <svg className="ml-[0.3em] mr-[0.15em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" aria-hidden="true">
          <path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </DirectionalUnderline>
    );
  }

  const resetSweep = () => {
    sweep.current?.controls.stop();
    sweep.current = null;
    if (progress.get() > 0) animate(progress, 0, { duration: 0.2, ease: [0.23, 1, 0.32, 1] });
  };

  const startSweep = (project: ProjectId) => {
    if (!hold || prefersReducedMotion || mustLeave.current || isOpen || modalClosing) return;
    if (sweep.current?.project === project) {
      sweep.current.controls.play();
      return;
    }
    sweep.current?.controls.stop();
    progress.set(0);
    const controls = animate(progress, 1, {
      duration: HOLD_SECONDS,
      ease: "linear",
      onComplete: () => {
        if (sweep.current?.controls === controls) openVideo(project, true);
      },
    });
    sweep.current = { project, controls };
  };

  const openVideo = (project: ProjectId, muted = false) => {
    const rect = activeCard.current ? cardRef.current?.getBoundingClientRect() : undefined;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const modalWidth = hold ? playerWidth() : Math.min(720, vw * 0.9);
    clearTimeout(hideTimer.current);
    cancelAnimationFrame(showRaf.current!);
    const videoEl = rect && (project === 'shaders' ? shadersVideoRef.current : toolsVideoRef.current);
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
    sweep.current?.controls.stop();
    sweep.current = null;
    openedAt.current = muted ? performance.now() : 0;
    setCardSnappedHidden(true);
    setActiveProject(null);
    setVideoModal({
      src: project === 'shaders' ? SHADERS_VIDEO_SRC : TOOLS_VIDEO_SRC,
      scale: rect ? rect.width / modalWidth : 0.97,
      offsetX: rect ? (rect.left + rect.width / 2) - vw / 2 : 0,
      offsetY: rect ? (rect.top + rect.height / 2) - vh / 2 : 0,
      frameDataUrl,
      muted,
    });
  };

  const handleProjectEnter = (project: keyof typeof projects, e: React.MouseEvent) => {
    if (hold && mustLeave.current) return;
    anchor.current = e.currentTarget as HTMLElement;
    pointerAway.current = false;
    clearTimeout(hideTimer.current);
    cancelAnimationFrame(showRaf.current!);
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const { x: newX, y: newY } = cardPosition(rect, cardH);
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
        const { x, y } = cardPosition(freshRect, cardH);
        cardX.set(x);
        cardY.set(y);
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
    pointerAway.current = true;
    clearTimeout(hideTimer.current);
    cancelAnimationFrame(showRaf.current!);
    cardSpringsRef.current.x?.stop();
    cardSpringsRef.current.y?.stop();
    cardSpringsRef.current = { x: null, y: null };
    // Pauses for as long as it takes to get from the name to the card, then starts over
    sweep.current?.controls.pause();
    hideTimer.current = setTimeout(() => {
      resetSweep();
      setActiveProject(null);
    }, 200);
  };

  const stayOnCard = () => {
    pointerAway.current = false;
    clearTimeout(hideTimer.current);
  };

  const closeModal = () => {
    setModalClosing(true);
    mustLeave.current = true;
    progress.set(0);
    setCardSnappedHidden(false);
    setVideoModal(null);
  };

  useEffect(() => {
    if (!videoModal) return;
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.fullscreenElement) closeModal();
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [videoModal]);

  // The timer that opens the video outlives the render it started in
  useEffect(() => { activeCard.current = activeProject; }, [activeProject]);

  useEffect(() => {
    if (!hold) return;
    const left = (event: MouseEvent) => {
      if (mustLeave.current && !(event.target as Element).closest?.("[data-project-preview]")) mustLeave.current = false;
    };
    window.addEventListener("mousemove", left);
    return () => {
      window.removeEventListener("mousemove", left);
      sweep.current?.controls.stop();
    };
  }, [hold]);

  // The card is fixed to the window, so while the page scrolls it follows the name, and the
  // sweep starts over once the page stops
  useEffect(() => {
    if (!hold || !activeProject) return;
    let settled: ReturnType<typeof setTimeout> | undefined;
    const follow = () => {
      if (!anchor.current) return;
      const { x, y } = cardPosition(anchor.current.getBoundingClientRect(), HOLD_CARD_H);
      cardSpringsRef.current.x?.stop();
      cardSpringsRef.current.y?.stop();
      cardX.set(x);
      cardY.set(y);
      const running = sweep.current?.controls;
      if (!running) return;
      running.pause();
      running.time = 0;
      progress.set(0);
      clearTimeout(settled);
      settled = setTimeout(() => {
        if (sweep.current?.controls === running && !pointerAway.current) running.play();
      }, 150);
    };
    window.addEventListener("scroll", follow, { passive: true });
    return () => {
      window.removeEventListener("scroll", follow);
      clearTimeout(settled);
    };
  }, [hold, activeProject, progress, cardX, cardY]);

  // Only the video on show plays, so nothing is decoded behind the page or the player
  useEffect(() => {
    if (!hold || !previewsWanted) return;
    for (const [id, video] of [["shaders", shadersVideoRef.current], ["tools", toolsVideoRef.current]] as const) {
      if (id === activeProject) video?.play().catch(() => {});
      else video?.pause();
    }
  }, [hold, previewsWanted, activeProject]);

  // Keyboard focus moves into the player, stays there, and goes back when it closes
  useEffect(() => {
    if (!hold || !isOpen) return;
    const before = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    dialog?.focus({ preventScroll: true });
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !dialog) return;
      const stops = [...dialog.querySelectorAll<HTMLElement>("button, [tabindex='0']")].filter((el) => el.offsetParent);
      const first = stops[0], last = stops[stops.length - 1];
      const at = document.activeElement;
      if (event.shiftKey ? at === first || at === dialog : at === last) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener("keydown", trap);
    return () => {
      window.removeEventListener("keydown", trap);
      before?.focus({ preventScroll: true });
    };
  }, [hold, isOpen]);

  useEffect(() => {
    if (!previewsWanted) return;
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
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      cancelAnimationFrame(showRaf.current!);
      clearTimeout(hideTimer.current);
      cardSpringsRef.current.x?.stop();
      cardSpringsRef.current.y?.stop();
    };
  }, [cardX, cardY, previewsWanted]);

  const overlay = (previewsWanted || videoModal || modalClosing) && (
    <>
      {/* Shared video preview card */}
      <motion.div
        // The padding above and below reaches the name, so there's no dead gap on the way to the card
        className={hold ? "fixed z-[9999] before:absolute before:inset-x-0 before:-inset-y-3" : "fixed z-[9999]"}
        data-project-preview
        onMouseMove={() => { if (activeProject) startSweep(activeProject); }}
        {...(hold ? { onMouseEnter: stayOnCard, onMouseLeave: startHideTimer } : {})}
        style={{ left: 0, top: 0, pointerEvents: activeProject ? 'auto' : 'none', x: cardX, y: cardY }}
      >
        <motion.button
          type="button"
          disabled={!activeProject}
          aria-hidden={!activeProject}
          aria-label={activeProject ? `Play ${projects[activeProject].name} walkthrough` : undefined}
          ref={cardRef}
          className="group block w-64 rounded-lg shadow-md overflow-hidden cursor-pointer"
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
          {...(hold ? {} : { onMouseEnter: stayOnCard, onMouseLeave: startHideTimer })}
          onClick={() => { if (activeProject) openVideo(activeProject); }}
        >
          <div className="relative w-full" style={{ paddingBottom: hold ? `${100 / VIDEO_RATIO}%` : '56.25%' }}>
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
              {hold ? <PlayPill progress={progress} /> : (
              <div className="flex items-center gap-1 bg-black/40 group-hover:bg-black/60 backdrop-blur-md rounded-[8px] pl-1.5 pr-2 py-1.5 transition-colors duration-150 overflow-hidden">
                <Play className="w-3.5 h-3.5 text-white" />
                <span className="text-white text-sm font-medium leading-none">Play</span>
              </div>
              )}
            </div>
          </div>
        </motion.button>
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
              onClick={() => {
                // A click meant for the card can land here just as the video opens by itself
                if (performance.now() - openedAt.current > 500) closeModal();
              }}
            />
            <div className="fixed left-0 top-0 z-[10000] flex h-screen w-screen items-center justify-center pointer-events-none">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { scale: videoModal.scale, x: videoModal.offsetX, y: videoModal.offsetY, borderRadius: hold ? `${8 / videoModal.scale}px` : "8px" }}
              animate={prefersReducedMotion ? { opacity: 1 } : { scale: 1, x: 0, y: 0, borderRadius: hold ? `${PLAYER_RADIUS}px` : "0px" }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, filter: "blur(8px)" }}
              transition={prefersReducedMotion ? { duration: 0.2, ease: [0.23, 1, 0.32, 1] } : {
                scale:        { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
                x:            { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
                y:            { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
                borderRadius: { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
                opacity:      { duration: 0.2, ease: [0.23, 1, 0.32, 1] },
                filter:       { duration: 0.2, ease: [0.23, 1, 0.32, 1] },
              }}
              ref={dialogRef}
              {...(hold ? { role: "dialog", "aria-modal": true, "aria-label": "Walkthrough video", tabIndex: -1 } : {})}
              className={hold
                ? "pointer-events-auto relative w-[min(1200px,90vw,calc((100svh-96px)*1696/1080))] overflow-hidden bg-black outline-none"
                : "pointer-events-auto relative aspect-video w-[min(720px,90vw)] overflow-hidden"}
              style={hold ? { aspectRatio: VIDEO_RATIO } : undefined}
            >
              <VideoPlayer src={videoModal.src} onClose={closeModal} startMuted={videoModal.muted} wide={hold} />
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
    </>
  );

  return { link, preload, overlay, open: Boolean(videoModal), closing: modalClosing };
}
