"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent } from "react";
import { motion, useInView, useScroll, useSpring, useTransform } from "motion/react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import SurfDevice from "@/components/surf-device";
import { FindMe } from "./find-me";
import s from "./surf-pair.module.css";

const mouse = "(hover: hover) and (pointer: fine)";
function onMouseChange(notify: () => void) {
  const media = window.matchMedia(mouse);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

// The text and the whole device on one screen, behind the page. In V34 both rise as the page
// lifts off them, the device from further down and a beat later. In V35 they stay put, and the
// device can be dragged around.
export function SurfPair({ blocked, parallax }: { blocked: boolean; parallax: boolean }) {
  // Where the page ends. A sticky footer is always in view, so its own position says nothing.
  const edge = useRef<HTMLDivElement>(null);
  const bounds = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  const still = reduced || !parallax;
  // On touch, dragging would block scrolling past a device this big
  const hasMouse = useSyncExternalStore(onMouseChange, () => window.matchMedia(mouse).matches, () => false);
  const near = useInView(edge, { once: true, margin: "360px 0px" });
  const visible = useInView(edge, { margin: "100000px 0px -30% 0px" });
  const [hidden, setHidden] = useState(false);
  const [scale, setScale] = useState(1);

  // 0 when the page still covers the footer, 1 at the end of the scroll
  const { scrollYProgress } = useScroll({ target: edge, offset: ["start end", "start start"] });
  const lead = useSpring(scrollYProgress, { stiffness: 260, damping: 34, mass: 0.6 });
  const trail = useSpring(scrollYProgress, { stiffness: 110, damping: 21, mass: 0.8 });
  const textY = useTransform(lead, [0, 1], ["60svh", "0svh"]);
  const deviceY = useTransform(trail, [0, 1], ["84svh", "0svh"]);
  const tilt = useTransform(trail, [0, 1], [-13, -4]);

  useEffect(() => {
    if (location.hash === "#surf") edge.current?.scrollIntoView({ behavior: "instant" });
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 420));
    resize.observe(box.current!);
    const visibility = () => setHidden(document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (<>
    <div id="surf" ref={edge} tabIndex={-1} style={{ scrollMarginTop: 0 }} />
    <footer
      aria-label="Contact"
      className={s.footer}
      onFocus={(event: FocusEvent<HTMLElement>) => {
        // Tabbing to a link the page still covers
        if (event.target.matches(":focus-visible")) edge.current?.scrollIntoView({ behavior: "instant" });
      }}
    >
      <div className={s.bounds} ref={bounds} />
      <div className={`study-width ${s.print}`}>
        {/* The page is prerendered, so the year can differ after New Year */}
        <p suppressHydrationWarning>© {new Date().getFullYear()} Sebastião Salgado</p>
        <p>Lisbon, Portugal</p>
      </div>
      <motion.div style={still ? undefined : { y: textY }}>
        <FindMe light />
      </motion.div>
      <motion.div
        className={s.device}
        ref={box}
        data-loose={!parallax}
        drag={!parallax && hasMouse}
        dragConstraints={bounds}
        dragElastic={0}
        dragMomentum={false}
        style={still ? undefined : { y: deviceY }}
      >
        <motion.div className={s.body} data-tilted={still} style={still ? undefined : { rotate: tilt }}>
          <div className={s.scale} style={{ transform: `scale(${scale})` }}>
            {near && <SurfDevice active={visible && !hidden && !blocked} />}
          </div>
        </motion.div>
      </motion.div>
    </footer>
  </>);
}
