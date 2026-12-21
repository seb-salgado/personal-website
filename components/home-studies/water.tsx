"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import { surfStill, type SurfDeviceHandle } from "@/components/surf-device";
import { fragment, RIPPLES, vertex } from "./water-shader";
import s from "./surf-peek.module.css";

interface WaterProps {
  player: RefObject<SurfDeviceHandle | null>;
  // The device that lights the water. It keeps lighting it while it's dragged around.
  device: RefObject<HTMLElement | null>;
  clip: number;
  open: boolean;
  running: boolean;
}

function link(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost())
      console.error("Water shader:", gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

// Without WebGL 2 the canvas stays empty and the footer is plain black.
export function Water({ player, device, clip, open, running }: WaterProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useMotionPreference();
  const live = useRef({ open, running, reduced });
  const controls = useRef<{ wake: () => void; show: (clip: number) => void; splash: () => void } | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const footer = el.parentElement!;
    const gl = el.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    // The clip is only ever seen through waves, so a small copy is enough.
    const small = document.createElement("canvas");
    small.width = 160;
    small.height = 84;
    const copy = small.getContext("2d")!;
    const still = new Image();
    still.crossOrigin = "anonymous";

    let at: Record<string, WebGLUniformLocation | null> = {};
    let ready = false;
    let frame = 0;
    let last = 0;
    let time = 40;
    let glow = 0;
    let pixel = 1;
    let next = 0;
    let dropped = { x: 0, y: 0 };
    const drops = new Float32Array(RIPPLES * 4);

    function setup() {
      const program = link(gl!);
      if (!program) return;
      gl!.useProgram(program);
      gl!.bindBuffer(gl!.ARRAY_BUFFER, gl!.createBuffer());
      gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl!.STATIC_DRAW);
      const position = gl!.getAttribLocation(program, "position");
      gl!.enableVertexAttribArray(position);
      gl!.vertexAttribPointer(position, 2, gl!.FLOAT, false, 0, 0);
      gl!.bindTexture(gl!.TEXTURE_2D, gl!.createTexture());
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
      at = Object.fromEntries(["uSize", "uPixel", "uTime", "uDevice", "uText", "uGlow", "uRipples"]
        .map(name => [name, gl!.getUniformLocation(program, name)]));
      upload();
      ready = true;
    }

    function upload() {
      gl!.pixelStorei(gl!.UNPACK_FLIP_Y_WEBGL, true);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, small);
    }

    function drop(clientX: number, clientY: number, strength: number) {
      const box = el.getBoundingClientRect();
      const unit = device.current!.getBoundingClientRect().width;
      drops.set([(clientX - box.left - box.width / 2) / unit, (box.bottom - clientY) / unit, 0, strength], next * 4);
      next = (next + 1) % RIPPLES;
    }

    function draw(now: number) {
      frame = 0;
      if (!ready || gl!.isContextLost()) return;
      const moving = live.current.running && !live.current.reduced;
      const step = moving && last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = moving ? now : 0;
      time += step;
      glow = live.current.reduced ? 1 : glow + (1 - glow) * Math.min(1, step * 2.4);
      for (let i = 2; i < drops.length; i += 4) drops[i] += step;

      const video = player.current?.video();
      if (video && !video.paused && video.readyState >= 2) {
        try {
          copy.drawImage(video, 0, 0, small.width, small.height);
          upload();
        } catch { /* keep the still */ }
      }

      const box = el.getBoundingClientRect();
      const lamp = device.current!.getBoundingClientRect();
      const words = footer.querySelector("p")!.getBoundingClientRect();
      gl!.uniform2f(at.uSize, box.width, box.height);
      gl!.uniform1f(at.uPixel, pixel);
      gl!.uniform1f(at.uTime, time);
      gl!.uniform3f(at.uDevice, lamp.left - box.left, lamp.top - box.top, lamp.width);
      // Nothing to protect while the sentence is hidden
      gl!.uniform2f(at.uText, live.current.open ? -9999 : words.top + words.height / 2 - box.top, words.height / 2 + 20);
      gl!.uniform1f(at.uGlow, glow);
      gl!.uniform4fv(at.uRipples, drops);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      if (moving) frame = requestAnimationFrame(draw);
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };

    function move(event: PointerEvent) {
      if (Math.hypot(event.clientX - dropped.x, event.clientY - dropped.y) < 46) return;
      dropped = { x: event.clientX, y: event.clientY };
      drop(event.clientX, event.clientY, 0.16);
    }

    const resize = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      // Soft water doesn't need full retina resolution
      pixel = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(2.2e6 / (width * height)));
      el.width = Math.round(width * pixel);
      el.height = Math.round(height * pixel);
      gl.viewport(0, 0, el.width, el.height);
      wake();
    });
    const lost = (event: Event) => event.preventDefault();
    const restored = () => { setup(); wake(); };

    still.onload = () => {
      copy.drawImage(still, 0, 0, small.width, small.height);
      if (ready) upload();
      wake();
    };
    controls.current = {
      wake,
      show: index => { still.src = surfStill(index, 640); },
      splash: () => {
        const { left, top, width } = device.current!.getBoundingClientRect();
        drop(left + width / 2, top + width / 4, 0.7);
      },
    };
    setup();
    resize.observe(el);
    footer.addEventListener("pointermove", move);
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", restored);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      still.onload = null;
      controls.current = null;
      footer.removeEventListener("pointermove", move);
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", restored);
    };
  }, [player, device]);

  useEffect(() => {
    live.current = { open, running, reduced };
    controls.current?.wake();
  }, [open, running, reduced]);
  useEffect(() => controls.current?.show(clip), [clip]);
  useEffect(() => { if (open) controls.current?.splash(); }, [open]);

  return <canvas ref={canvas} className={s.water} aria-hidden />;
}
