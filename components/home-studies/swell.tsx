import { useEffect, useRef } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import s from "./study.module.css";

// A section through a breaking wave. Displacing successive contours in depth
// makes the face curl back on itself. The pointer steers the crest.
export function Swell() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useMotionPreference();

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let frame = 0, last = 0, x = 0, target = 0;
    function draw(time: number) {
      if (!ctx) return;
      if (!reduced) frame = requestAnimationFrame(draw);
      if (time && time - last < 33) return;
      last = time;
      x += (target - x) * 0.09;
      const t = time * 0.00072;
      ctx.clearRect(0, 0, 520, 300);
      ctx.lineWidth = 0.85;
      for (let i = 0; i < 48; i++) {
        const d = i / 47;
        const center = 282 + 105 * (d - 0.5) + 32 * Math.sin(t - d * 3) + x * 70;
        const amp = 80 + 60 * Math.sin(d * 3.14 + t * 0.55) + 24 * Math.sin(d * 4 + t);
        ctx.strokeStyle = `rgba(153,215,255,${0.27 + 0.58 * d})`;
        ctx.beginPath();
        for (let u = -2; u <= 522; u += 2) {
          const z = (u - center) / 88;
          const crest = Math.exp(-z * z);
          const y = 172 + 71 * d - amp * crest + 14 * Math.sin(u / 51 - t + d * 5);
          ctx.lineTo(u - 76 * crest, y);
        }
        ctx.stroke();
      }
    }
    function resize() {
      if (!el || !ctx) return;
      const scale = Math.min(window.devicePixelRatio, 2) * el.clientWidth / 520;
      el.width = Math.round(520 * scale);
      el.height = Math.round(300 * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      cancelAnimationFrame(frame);
      draw(0);
    }
    const size = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) size.observe(el);
      else {
        size.disconnect();
        cancelAnimationFrame(frame);
      }
    });
    function steer(e: PointerEvent) {
      const box = el!.getBoundingClientRect();
      target = (e.clientX - box.left) / box.width * 2 - 1;
    }
    const reset = () => { target = 0; };
    visibility.observe(el);
    el.addEventListener("pointermove", steer);
    el.addEventListener("pointerleave", reset);
    return () => {
      size.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", steer);
      el.removeEventListener("pointerleave", reset);
    };
  }, [reduced]);

  return (
    <a href="#surf" aria-label="Watch Sebastião surf" className={s.swell}>
      <canvas ref={canvas} aria-hidden="true" width="520" height="300" />
    </a>
  );
}
