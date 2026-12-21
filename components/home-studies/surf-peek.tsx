"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import { useInView } from "motion/react";
import { Play, X } from "lucide-react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import SurfDevice, { type SurfDeviceHandle } from "@/components/surf-device";
import { FindMe } from "./find-me";
import type { FooterReveal } from "./types";
import { Water } from "./water";
import { cn } from "@/lib/utils";
import s from "./surf-peek.module.css";

interface SurfPeekProps {
  blocked: boolean;
  minimal: boolean;
  // Sits behind the page, which lifts off it at the end of the scroll
  footer?: FooterReveal;
}

export function SurfPeek({ blocked, minimal, footer }: SurfPeekProps) {
  // Where the page ends. The footer sticks to the viewport, so its own position never says
  // whether it can be seen.
  const edge = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<SurfDeviceHandle>(null);
  const stage = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const reduced = useMotionPreference();
  const near = useInView(footer ? edge : dock, { once: true, margin: "360px 0px" });
  const uncovered = useInView(edge, { margin: "100000px 0px 0px" });
  const grab = useRef<{ id: number; x: number; y: number } | null>(null);
  const [scale, setScale] = useState(1);
  const [hidden, setHidden] = useState(false);
  const [clip, setClip] = useState(0);
  const [state, setState] = useState<"peek" | "open" | "closing">("peek");
  const floating = state !== "peek";

  useEffect(() => {
    if (location.hash === "#surf") (edge.current ?? dock.current)?.scrollIntoView({ block: edge.current ? "start" : "end", behavior: "instant" });
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 420));
    resize.observe(dock.current!);
    const visibility = () => setHidden(document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    if (state !== "open") return;
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !blocked) setState("closing");
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [state, blocked]);

  // Measure the grip on the device so the frame stays inside the viewport.
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (
      state !== "open" ||
      !event.isPrimary ||
      event.button !== 0 ||
      (event.target as Element).closest("button")
    )
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    grab.current = { id: event.pointerId, x: event.clientX - rect.left, y: event.clientY - rect.top };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const grip = grab.current;
    if (!grip || grip.id !== event.pointerId || state !== "open") return;
    const el = event.currentTarget;
    const left = Math.max(12, Math.min(event.clientX - grip.x, window.innerWidth - el.offsetWidth - 16));
    const top = Math.max(12, Math.min(event.clientY - grip.y, window.innerHeight - el.offsetHeight - 12));
    el.style.transform = `translate(${left - el.offsetLeft}px, ${top - el.offsetTop}px)`;
  }

  function open(from: HTMLElement) {
    opener.current = from;
    player.current?.resume();
    setState("open");
  }

  // The page covers the footer, so the floating device needs the top layer to pass over it.
  useLayoutEffect(() => {
    const el = stage.current;
    if (!footer || !floating || !el?.showPopover) return;
    el.popover = "manual";
    el.showPopover();
    return () => { el.popover = null; };
  }, [footer, floating]);

  // Keep the video mounted as the same object moves between the page and viewport.
  useLayoutEffect(() => {
    if (state === "peek") {
      if (restoreFocus.current) (opener.current ?? trigger.current)?.focus({ preventScroll: true });
      restoreFocus.current = false;
      return;
    }
    const opening = state === "open";
    const origin = dock.current!.getBoundingClientRect();
    const device = frame.current!.getBoundingClientRect();
    const dx = origin.left - device.left;
    // How much of the resting device is still under the page
    const covered = edge.current ? edge.current.getBoundingClientRect().top - origin.top : 0;
    const away = covered >= origin.height;
    const dy = (away ? window.innerHeight + 20 : Math.min(origin.top, window.innerHeight + 20)) - device.top;
    const clip = (top: number) => (footer ? { clipPath: `inset(${top}px -120px -120px)` } : {});
    const end = { translate: "0px 0px", ...clip(-120) };
    const start = { translate: dx + "px " + dy + "px", ...clip(away ? -120 : Math.max(-120, covered)) };
    const transition = frame.current!.animate(opening ? [start, end] : [end, start], {
      duration: reduced ? 0 : opening ? 440 : 320,
      easing: opening ? "cubic-bezier(.2,.88,.25,1)" : "cubic-bezier(.32,0,.2,1)",
      fill: "both",
    });
    const reset = () => {
      if (frame.current) frame.current.style.transform = "";
    };
    if (opening) {
      (dismiss.current ?? frame.current)?.focus({ preventScroll: true });
      window.addEventListener("resize", reset);
    } else {
      transition.onfinish = () => {
        reset();
        restoreFocus.current = true;
        setState("peek");
      };
    }
    return () => {
      window.removeEventListener("resize", reset);
      transition.cancel();
    };
  }, [state, reduced, footer]);

  // The text makes room for the open device instead of leaving
  const gray = footer === "gray";
  const Root = footer ? "footer" : "section";
  return (<>
    {footer && <div id="surf" ref={edge} tabIndex={-1} />}
    <Root
      {...(footer ? { "aria-label": "Contact" } : { id: "surf", tabIndex: -1, "aria-label": "Surf videos" })}
      className={cn(s.section, footer && s.reveal, gray && s.gray)}
      data-state={state}
      onFocus={(event: FocusEvent<HTMLElement>) => {
        // Tabbing to a link the page still covers
        if (footer && !floating && !restoreFocus.current && event.target.matches(":focus-visible"))
          edge.current?.scrollIntoView({ behavior: "instant" });
      }}
    >
      {footer === "water" && (
        <Water player={player} device={frame} clip={clip} open={state === "open"} running={uncovered && !hidden && !blocked} />
      )}
      {footer ? <FindMe className={s.findMe} light={gray} inert={floating && !gray} onSurf={open} /> : <h2 className={s.note}>
        <span>When I’m not designing,</span>
        I’m usually{" "}
        <span className={s.underline}>
          here.
          {!minimal && <svg aria-hidden viewBox="0 0 146 12" fill="none" preserveAspectRatio="none">
            <path d="M3 9Q56 -1 143 5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>}
        </span>
      </h2>}
      <div className={s.dock} ref={dock}>
        <div className={s.stage} ref={stage} hidden={floating && blocked}>
          <div
            className={s.frame}
            ref={frame}
            tabIndex={minimal && floating ? -1 : undefined}
            onPointerDown={startDrag}
            onPointerMove={move}
            onLostPointerCapture={() => {
              grab.current = null;
            }}
          >
            <div className={s.shell}>
              {!minimal && state === "open" && (
                <button
                  type="button"
                  className={s.close}
                  ref={dismiss}
                  aria-label="Close surf player"
                  onClick={() => setState("closing")}
                >
                  <X aria-hidden size={18} />
                </button>
              )}
              <div className={s.device} inert={state !== "open"} style={{ transform: `scale(${scale})` }}>
                {near && (
                  <SurfDevice
                    ref={player}
                    active={state === "open" && !blocked && !hidden}
                    onClose={() => setState("closing")}
                    onClipChange={setClip}
                  />
                )}
              </div>
              <button
                type="button"
                ref={trigger}
                className={s.play}
                aria-label="Watch my surf videos"
                aria-expanded={floating}
                inert={floating}
                disabled={!near}
                onClick={event => open(event.currentTarget)}
              >
                {!minimal && <span>
                  <Play aria-hidden size={19} fill="currentColor" />
                </span>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Root>
  </>);
}
