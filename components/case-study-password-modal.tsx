"use client";

import { motion, useAnimation, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./case-study-password-modal.module.css";
import { CaseStudyCard } from "@/components/case-study-card";
import { Button } from "@/components/ui/button";
import { DirectionalUnderline } from "@/components/ui/directional-underline";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { CaseStudyCardData } from "@/lib/case-study-cards";
import { cn } from "@/lib/utils";

// Sibling of JobExperienceModal: same curve, durations, radius, colors and backdrop, and
// the same clip-path trick. There the row opens up into a bigger modal; here the card
// closes in on a smaller one.
const EASE = [0.23, 1, 0.32, 1] as const;
const ENTER = { duration: 0.25, ease: EASE };
const EXIT = { duration: 0.2, ease: EASE };
const HIDDEN = { opacity: 0, filter: "blur(4px)" };
const SHOWN = { opacity: 1, filter: "blur(0px)" };

// Without the morph: a plain dialog that scales up a touch from its own center and leaves
// faster than it came. The full transform string keeps it on the compositor.
const POP_FROM = { opacity: 0, transform: "scale(0.96)" };
const POP_SHOWN = { opacity: 1, transform: "scale(1)" };
const POP_ENTER = { duration: 0.2, ease: EASE };
const POP_EXIT = { duration: 0.15, ease: EASE };

interface CaseStudyPasswordModalProps {
  study: CaseStudyCardData;
  /** Open out of the card and close back into it. Off, it's a regular pop-up. */
  morph?: boolean;
  /** The clicked card: where the morph starts and where focus returns. */
  origin: HTMLElement;
  onClose: () => void;
  onCloseStart?: () => void;
  onUnlock: () => void;
}

// Paints whatever the card's cover is showing right now onto the canvas, cropped like
// object-cover. A second <video> or <img> would need a moment to decode and flash.
function paintCover(canvas: HTMLCanvasElement, source: HTMLVideoElement | HTMLImageElement) {
  const isVideo = source instanceof HTMLVideoElement;
  const ready = isVideo ? source.readyState >= 2 : source.complete;
  const sw = isVideo ? source.videoWidth : source.naturalWidth;
  const sh = isVideo ? source.videoHeight : source.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ready || !sw || !sh || !ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const w = (canvas.width = Math.round(canvas.clientWidth * dpr));
  const h = (canvas.height = Math.round(canvas.clientHeight * dpr));
  const scale = Math.max(w / sw, h / sh);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, (w - sw * scale) / 2, (h - sh * scale) / 2, sw * scale, sh * scale);
}

export function CaseStudyPasswordModal({ study, morph = true, origin, onClose, onCloseStart, onUnlock }: CaseStudyPasswordModalProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const layerControls = useAnimation();
  const cardControls = useAnimation();
  const contentControls = useAnimation();
  const backdropControls = useAnimation();
  const prefersReducedMotion = useReducedMotion();
  const isExitingRef = useRef(false);
  const unlockedRef = useRef(false);
  const handleCloseRef = useRef<() => void>(() => {});
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const titleId = useId();
  const descriptionId = useId();

  // The visible surface is a full-viewport layer clipped to a rounded rectangle, so going
  // from card to prompt is a single clip-path change: no layout work, no stretched corners.
  const measure = () => {
    const layer = layerRef.current!.getBoundingClientRect();
    const dialog = dialogRef.current!.getBoundingClientRect();
    const card = origin.getBoundingClientRect();
    const clip = (r: DOMRect) =>
      `inset(${r.top - layer.top}px ${layer.right - r.right}px ${layer.bottom - r.bottom}px ${r.left - layer.left}px round 12px)`;
    // Keeps both contents centered in the shape while it travels.
    const dx = card.left + card.width / 2 - (dialog.left + dialog.width / 2);
    const dy = card.top + card.height / 2 - (dialog.top + dialog.height / 2);

    Object.assign(cardRef.current!.style, {
      left: `${card.left - layer.left}px`,
      top: `${card.top - layer.top}px`,
      width: `${card.width}px`,
    });

    return { cardClip: clip(card), dialogClip: clip(dialog), dx, dy };
  };

  const focusInput = () => {
    // Skipped on touch, where it would throw the keyboard over the modal.
    if (window.matchMedia("(hover: hover)").matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  };

  useLayoutEffect(() => {
    if (!morph) {
      contentControls.set(prefersReducedMotion ? { opacity: 0 } : POP_FROM);
      const rafId = requestAnimationFrame(() => {
        contentControls.start({ ...(prefersReducedMotion ? { opacity: 1 } : POP_SHOWN), transition: POP_ENTER });
      });
      backdropControls.start({ opacity: 1, transition: POP_ENTER });
      focusInput();
      return () => cancelAnimationFrame(rafId);
    }

    const { cardClip, dialogClip, dx, dy } = measure();
    const cover = origin.querySelector<HTMLVideoElement | HTMLImageElement>("[data-cover]");
    const video = cover instanceof HTMLVideoElement ? cover : null;
    // Hold the cover on this frame so the card comes back exactly as it left.
    video?.pause();
    if (cover && canvasRef.current) paintCover(canvasRef.current, cover);

    const modalBg = getComputedStyle(document.documentElement).getPropertyValue("--color-bg").trim();
    let rafId: number;

    if (prefersReducedMotion) {
      layerControls.set({ opacity: 0, clipPath: dialogClip, backgroundColor: modalBg });
      cardControls.set({ opacity: 0 });
      contentControls.set(SHOWN);
      rafId = requestAnimationFrame(() => {
        layerControls.start({ opacity: 1, transition: EXIT });
      });
    } else {
      // Starts on the hover highlight's color; on touch the card has none.
      const isTouch = window.matchMedia("(hover: none)").matches;
      const isDark = document.documentElement.classList.contains("dark");
      const cardBg = isTouch ? modalBg : isDark ? "#1F1F21" : "#EEEFF1";
      layerControls.set({ clipPath: cardClip, backgroundColor: cardBg });
      cardControls.set({ ...SHOWN, x: 0, y: 0 });
      contentControls.set({ ...HIDDEN, x: dx, y: dy });
      rafId = requestAnimationFrame(() => {
        layerControls.start({ clipPath: dialogClip, backgroundColor: modalBg, transition: ENTER });
        cardControls.start({ ...HIDDEN, x: -dx, y: -dy, transition: ENTER });
        contentControls.start({ ...SHOWN, x: 0, y: 0, transition: ENTER });
      });
    }
    backdropControls.start({ opacity: 1, transition: EXIT });

    focusInput();

    const onResize = () => {
      if (!isExitingRef.current) layerControls.set({ clipPath: measure().dialogClip });
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      video?.play().catch(() => {});
    };
  }, []);

  useLayoutEffect(() => {
    const html = document.documentElement;
    const { style } = document.body;
    const main = document.querySelector("main");
    const scrollY = window.scrollY;
    const prev = { overflow: style.overflow, position: style.position, top: style.top, width: style.width };
    const bodyWidth = document.body.getBoundingClientRect().width;
    // Hiding overflow removes a classic (non-overlay) scrollbar and widens the viewport.
    // Fixed layers inset their right edge by --scrollbar-gap so nothing shifts sideways.
    const scrollbarGap = window.innerWidth - html.clientWidth;
    style.overflow = "hidden";
    style.position = "fixed";
    style.top = `-${scrollY}px`;
    style.width = `${bodyWidth}px`;
    html.style.setProperty("--scrollbar-gap", `${scrollbarGap}px`);
    // The modal is portaled out of <main>, so this keeps Tab and screen readers inside it.
    main?.setAttribute("inert", "");
    return () => {
      Object.assign(style, prev);
      html.style.removeProperty("--scrollbar-gap");
      main?.removeAttribute("inert");
      // After unlocking, the case study is what's on screen: leave its scroll alone.
      if (unlockedRef.current) return;
      // Instant: the page sets smooth scrolling, which would animate this down from the top.
      window.scrollTo({ top: scrollY, behavior: "instant" });
      origin.focus({ preventScroll: true });
    };
  }, []);

  const handleClose = async () => {
    if (isExitingRef.current || unlockedRef.current) return;
    isExitingRef.current = true;
    onCloseStart?.();

    if (!morph) {
      await Promise.all([
        backdropControls.start({ opacity: 0, transition: POP_EXIT }),
        contentControls.start({ ...(prefersReducedMotion ? { opacity: 0 } : POP_FROM), transition: POP_EXIT }),
      ]);
    } else if (prefersReducedMotion) {
      await Promise.all([
        backdropControls.start({ opacity: 0, transition: EXIT }),
        layerControls.start({ opacity: 0, transition: EXIT }),
      ]);
    } else {
      // Measured again in case the window was resized while open.
      const { cardClip, dx, dy } = measure();
      await Promise.all([
        backdropControls.start({ opacity: 0, transition: EXIT }),
        layerControls.start({ clipPath: cardClip, transition: EXIT }),
        cardControls.start({ ...SHOWN, x: 0, y: 0, transition: EXIT }),
        contentControls.start({ ...HIDDEN, x: dx, y: dy, transition: EXIT }),
      ]);
    }

    onClose();
  };

  handleCloseRef.current = handleClose;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      // Closed while the request was in flight: don't pull them into the case study.
      if (isExitingRef.current) return;
      if (res.ok) {
        // Stays in the loading state until the case study replaces the page.
        unlockedRef.current = true;
        onUnlock();
        return;
      }
      setError(res.status === 401 ? "Wrong password. Try again." : "Something went wrong. Try again.");
    } catch {
      setError("Something went wrong. Try again.");
    }
    setLoading(false);
    inputRef.current?.select();
  };

  return createPortal(
    <>
      <motion.div
        className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={backdropControls}
        onClick={handleClose}
      />

      {/* Clicks outside the dialog have to reach the backdrop. In the morph the clip-path takes
          care of that, since it also clips hit-testing. */}
      <motion.div
        ref={layerRef}
        animate={layerControls}
        // Portaled out of <main>, so it has to bring the text size and weight along
        style={{ "--font-weight-medium": getComputedStyle(origin).getPropertyValue("--font-weight-medium") } as React.CSSProperties}
        data-type-scale={origin.closest<HTMLElement>("[data-type-scale]")?.dataset.typeScale}
        data-typography={origin.closest<HTMLElement>("[data-typography]")?.dataset.typography}
        className={cn(styles.layer, "fixed inset-y-0 left-0 right-[var(--scrollbar-gap,0px)] z-[10001]", !morph && "pointer-events-none")}
      >
        {morph && (
          <motion.div ref={cardRef} animate={cardControls} aria-hidden className="pointer-events-none absolute">
            <CaseStudyCard study={study} cover={<canvas ref={canvasRef} className="h-full w-full object-cover" />} />
          </motion.div>
        )}

        <div className="flex h-full items-center justify-center px-6">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            className="relative w-full max-w-[400px]"
          >
            <motion.div
              animate={contentControls}
              className={cn(
                "flex flex-col gap-5 rounded-xl p-5 dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]",
                // The morph paints its background on the clipped layer instead
                !morph && "pointer-events-auto bg-[var(--color-bg)]"
              )}
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                aria-label="Close"
                className="absolute right-3 top-3 transition-[transform,background-color] duration-150 active:scale-[0.97]"
              >
                <X />
              </Button>

              <div className="flex flex-col gap-1">
                <h2 id={titleId} className="pr-10 text-base font-medium leading-[1.3] text-[var(--color-fg)]">
                  Password required
                </h2>
                <p id={descriptionId} className="text-sm leading-[1.45] text-[var(--color-fg-muted)] text-pretty">
                  This case study covers confidential work.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <Field invalid={!!error}>
                  {/* The error shares the label's line, so the prompt never changes height */}
                  <div className="flex h-4.5 w-full items-center justify-between gap-3 sm:h-4">
                    <FieldLabel>Password</FieldLabel>
                    {error && <FieldError match role="alert">{error}</FieldError>}
                  </div>
                  {/* With the larger text, the input and button are 44px tall, and 40px from 640px up.
                      The input's own height is 2px less, for the borders around it. */}
                  <Input
                    ref={inputRef}
                    className="in-data-[type-scale=large]:*:data-[slot=input]:h-10.5 in-data-[type-scale=large]:*:data-[slot=input]:leading-10.5 in-data-[type-scale=large]:sm:*:data-[slot=input]:h-9.5 in-data-[type-scale=large]:sm:*:data-[slot=input]:leading-9.5"
                    type="password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                    autoComplete="current-password"
                    style={{ userSelect: "text", WebkitUserSelect: "text" }}
                  />
                </Field>
                <Button
                  type="submit"
                  loading={loading}
                  disabled={!password}
                  className="w-full in-data-[type-scale=large]:h-11 in-data-[type-scale=large]:sm:h-10 transition-[transform,box-shadow,opacity,background-color] duration-150 active:scale-[0.98]"
                >
                  Unlock
                </Button>
              </form>

              <p className="text-center text-sm leading-[1.45] text-[var(--color-fg-muted)]">
                Don’t have the password?{" "}
                <DirectionalUnderline
                  as="a"
                  href="mailto:hi@sebsalgado.com?subject=Case%20study%20password"
                  className="inline-flex font-medium"
                  style={{ color: "var(--color-fg)" }}
                >
                  Email me
                </DirectionalUnderline>
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </>,
    document.body
  );
}
