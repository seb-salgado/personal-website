import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  Vector2,
  VideoTexture,
  WebGLRenderer,
} from "three";

// One WebGL renderer draws every cover. Each cover has its own 2D canvas sitting in the
// page (so it scrolls with the layout on the compositor, with no lag against the text),
// and the renderer's frame is copied into it. The canvas is larger than the cover by the
// bleed below, which is the room the bend and the tilt need.
export const BLEED_X = 24;
export const BLEED_Y = 56;

const MAX_DPR = 2;
const REVEAL_SECONDS = 1.5;
// Scroll speed, in px per ms, at which the bend is fully out.
const FULL_BEND_SPEED = 3.2;
const SPRING_STIFFNESS = 110;
const SPRING_DAMPING = 17;

const vertexShader = /* glsl */ `
  uniform vec2 uPlane;
  uniform float uBend;
  uniform vec2 uTilt;
  uniform float uPress;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec2 p = position.xy * uPlane * (1.0 - 0.012 * uPress);
    // Scroll: the middle of the cover trails its edges. 0.6366 is the arc's mean, so the
    // cover bends around its resting place instead of drifting off it.
    p.y -= (sin(uv.x * 3.14159265) - 0.6366) * uBend;
    // Pointer: a few degrees of tilt, as a perspective scale.
    float z = p.x * uTilt.x + p.y * uTilt.y;
    p *= 1.0 / (1.0 + z / 1600.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uPlane;
  uniform vec2 uTexSize;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uReveal;
  uniform float uRadius;
  uniform float uStretch;
  uniform float uVideo;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;

    // Lens: magnifies softly around the pointer.
    vec2 d = uv - uMouse;
    d.x *= uPlane.x / uPlane.y;
    float lens = exp(-dot(d, d) / 0.16) * uHover;
    uv -= (uv - uMouse) * lens * 0.055;

    // Settles from 1.15 to 1 as it is revealed; a touch closer under the pointer.
    float zoom = mix(1.15, 1.0, uReveal) + 0.015 * uHover;
    uv = (uv - 0.5) / zoom + 0.5;
    // Stretches along the scroll while it bends.
    uv.y = (uv.y - 0.5) * (1.0 - uStretch) + 0.5;

    // object-fit: cover
    float planeRatio = uPlane.x / uPlane.y;
    float texRatio = uTexSize.x / uTexSize.y;
    vec2 fit = planeRatio > texRatio ? vec2(1.0, texRatio / planeRatio) : vec2(planeRatio / texRatio, 1.0);
    vec4 color = texture2D(uTex, (uv - 0.5) * fit + 0.5);
    // Images are decoded to linear by the GPU and encoded back here; video frames are
    // uploaded as they are, so they pass straight through.
    if (uVideo < 0.5) color = linearToOutputTexel(color);

    // Rounded corners, one pixel inside the geometry so the edge is always antialiased.
    vec2 p = (vUv - 0.5) * uPlane;
    vec2 q = abs(p) - (uPlane * 0.5 - 1.0 - uRadius);
    float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    float alpha = clamp(0.5 - sd / fwidth(sd), 0.0, 1.0);

    // Unveils top to bottom behind a soft edge.
    float feather = 0.4;
    float edge = uReveal * (1.0 + feather);
    alpha *= 1.0 - smoothstep(edge - feather, edge, 1.0 - vUv.y);

    gl_FragColor = vec4(color.rgb * alpha, alpha);
  }
`;

type Source = HTMLImageElement | HTMLVideoElement;

export interface CoverOptions {
  /** The cover's box in the layout. */
  box: HTMLElement;
  /** The 2D canvas over it, larger than the box by the bleed on every side. */
  canvas: HTMLCanvasElement;
  /** The real <img> or <video> underneath, also the texture. */
  source: Source;
  /** The element whose pointer drives the lens (the card's link). */
  hit: HTMLElement;
  radius: number;
  /** True once the canvas shows the cover, false if WebGL goes away again. */
  onReady: (ready: boolean) => void;
}

interface Item extends CoverOptions {
  ctx: CanvasRenderingContext2D;
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  texture: Texture | null;
  width: number;
  height: number;
  near: boolean;
  ready: boolean;
  dirty: boolean;
  revealStart: number;
  reveal: number;
  mouse: Vector2;
  mouseTarget: Vector2;
  hover: number;
  hoverTarget: number;
  press: number;
  pressTarget: number;
  cleanup: Array<() => void>;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
// Frame-rate independent approach towards a target.
const approach = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));

export class CoverStage {
  private renderer: WebGLRenderer;
  private glCanvas: HTMLCanvasElement;
  private scene = new Scene();
  private camera = new OrthographicCamera(-1, 1, 1, -1, -10, 10);
  private geometry = new PlaneGeometry(1, 1, 48, 24);
  private items: Item[] = [];
  private bufferWidth = 0;
  private bufferHeight = 0;
  private raf = 0;
  private lastTime = 0;
  private lastScroll = 0;
  private bend = 0;
  private bendVelocity = 0;
  private lost = false;
  private disposed = false;
  private nearObserver: IntersectionObserver;
  private resizeObserver: ResizeObserver;

  /** Null when WebGL isn't available. */
  static create(): CoverStage | null {
    try {
      const stage = new CoverStage();
      if (stage.renderer.getContext().isContextLost()) {
        stage.dispose();
        return null;
      }
      return stage;
    } catch {
      return null;
    }
  }

  private constructor() {
    this.glCanvas = document.createElement("canvas");
    this.renderer = new WebGLRenderer({
      canvas: this.glCanvas,
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(1);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = false;
    this.renderer.setScissorTest(true);

    this.glCanvas.addEventListener("webglcontextlost", this.onContextLost);
    this.glCanvas.addEventListener("webglcontextrestored", this.onContextRestored);
    document.addEventListener("visibilitychange", this.onVisibility);

    this.nearObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const item = this.items.find((i) => i.box === entry.target);
          if (!item) continue;
          item.near = entry.isIntersecting;
          item.dirty = true;
          if (item.source instanceof HTMLVideoElement) {
            if (item.near) item.source.play().catch(() => {});
            else item.source.pause();
          }
        }
        this.start();
      },
      { rootMargin: "20% 0px" }
    );

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const item = this.items.find((i) => i.box === entry.target);
        if (!item) continue;
        item.width = entry.contentRect.width;
        item.height = entry.contentRect.height;
        item.dirty = true;
      }
      this.start();
    });
  }

  add(options: CoverOptions): void {
    const ctx = options.canvas.getContext("2d");
    if (!ctx) return;
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTex: { value: null },
        uPlane: { value: new Vector2(1, 1) },
        uTexSize: { value: new Vector2(1, 1) },
        uMouse: { value: new Vector2(0.5, 0.5) },
        uTilt: { value: new Vector2(0, 0) },
        uHover: { value: 0 },
        uPress: { value: 0 },
        uReveal: { value: 0 },
        uRadius: { value: options.radius },
        uBend: { value: 0 },
        uStretch: { value: 0 },
        uVideo: { value: options.source instanceof HTMLVideoElement ? 1 : 0 },
      },
    });
    const mesh = new Mesh(this.geometry, material);
    mesh.visible = false;
    mesh.frustumCulled = false;
    this.scene.add(mesh);

    const rect = options.box.getBoundingClientRect();
    const item: Item = {
      ...options,
      ctx,
      mesh,
      texture: null,
      width: rect.width,
      height: rect.height,
      near: false,
      ready: false,
      dirty: true,
      revealStart: -1,
      reveal: 0,
      mouse: new Vector2(0.5, 0.5),
      mouseTarget: new Vector2(0.5, 0.5),
      hover: 0,
      hoverTarget: 0,
      press: 0,
      pressTarget: 0,
      cleanup: [],
    };
    this.items.push(item);

    const listen = <K extends keyof HTMLElementEventMap>(
      el: HTMLElement,
      type: K,
      handler: (e: HTMLElementEventMap[K]) => void
    ) => {
      el.addEventListener(type, handler, { passive: true });
      item.cleanup.push(() => el.removeEventListener(type, handler));
    };

    // The lens and tilt follow a mouse only; a finger just gets the press.
    const track = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = item.box.getBoundingClientRect();
      item.mouseTarget.set(clamp((e.clientX - r.left) / r.width, 0, 1), clamp(1 - (e.clientY - r.top) / r.height, 0, 1));
      if (item.hoverTarget === 0 && item.hover < 0.01) item.mouse.copy(item.mouseTarget);
      item.hoverTarget = 1;
      this.start();
    };
    const release = () => {
      item.pressTarget = 0;
      this.start();
    };
    listen(item.hit, "pointerenter", track);
    listen(item.hit, "pointermove", track);
    listen(item.hit, "pointerleave", () => {
      item.hoverTarget = 0;
      release();
    });
    listen(item.hit, "pointerdown", () => {
      item.pressTarget = 1;
      this.start();
    });
    listen(item.hit, "pointerup", release);
    listen(item.hit, "pointercancel", release);

    const source = item.source;
    if (source instanceof HTMLVideoElement) {
      const onData = () => this.attachTexture(item);
      if (source.readyState >= 2) onData();
      else {
        source.addEventListener("loadeddata", onData, { once: true });
        item.cleanup.push(() => source.removeEventListener("loadeddata", onData));
      }
    } else {
      const onLoad = () => this.attachTexture(item);
      if (source.complete && source.naturalWidth > 0) onLoad();
      else {
        source.addEventListener("load", onLoad, { once: true });
        item.cleanup.push(() => source.removeEventListener("load", onLoad));
      }
    }

    this.nearObserver.observe(item.box);
    this.resizeObserver.observe(item.box);
  }

  private attachTexture(item: Item) {
    if (this.disposed || item.texture) return;
    const source = item.source;
    let texture: Texture;
    let width: number;
    let height: number;
    if (source instanceof HTMLVideoElement) {
      texture = new VideoTexture(source);
      texture.minFilter = LinearFilter;
      texture.generateMipmaps = false;
      width = source.videoWidth;
      height = source.videoHeight;
    } else {
      width = source.naturalWidth;
      height = source.naturalHeight;
      // Phones get a smaller copy: the original is far larger than their screen.
      const limit = window.matchMedia("(pointer: coarse)").matches ? 2048 : 4096;
      const scale = Math.min(1, limit / Math.max(width, height));
      if (scale < 1) {
        const copy = document.createElement("canvas");
        copy.width = Math.round(width * scale);
        copy.height = Math.round(height * scale);
        const ctx = copy.getContext("2d");
        if (!ctx) return;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(source, 0, 0, copy.width, copy.height);
        texture = new CanvasTexture(copy);
      } else {
        texture = new Texture(source);
        texture.needsUpdate = true;
      }
      texture.minFilter = LinearMipmapLinearFilter;
      texture.generateMipmaps = true;
      texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    }
    if (!width || !height) {
      texture.dispose();
      return;
    }
    texture.magFilter = LinearFilter;
    texture.colorSpace = SRGBColorSpace;
    item.texture = texture;
    item.mesh.material.uniforms.uTex.value = texture;
    item.mesh.material.uniforms.uTexSize.value.set(width, height);
    item.dirty = true;
    this.start();
  }

  private get shouldRun() {
    return !this.disposed && !this.lost && !document.hidden && this.items.some((i) => i.near || (i.texture && !i.ready));
  }

  private start() {
    if (this.raf || !this.shouldRun) return;
    this.lastTime = performance.now();
    this.lastScroll = window.scrollY;
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (!this.shouldRun) return;
    const dt = clamp((now - this.lastTime) / 1000, 1 / 240, 1 / 20);
    this.lastTime = now;

    // Scroll speed feeds a spring, so the bend eases in and relaxes instead of jumping.
    const scroll = window.scrollY;
    const speed = (scroll - this.lastScroll) / (dt * 1000);
    this.lastScroll = scroll;
    const target = clamp(speed / FULL_BEND_SPEED, -1, 1);
    this.bendVelocity += (SPRING_STIFFNESS * (target - this.bend) - SPRING_DAMPING * this.bendVelocity) * dt;
    this.bend += this.bendVelocity * dt;
    const bending = Math.abs(this.bend) > 0.0005 || Math.abs(this.bendVelocity) > 0.005;
    if (!bending) {
      this.bend = 0;
      this.bendVelocity = 0;
    }

    for (const item of this.items) {
      if (!item.texture || item.width < 1 || item.height < 1) continue;
      // Off screen it is drawn once, so the texture is uploaded before the cover arrives.
      if (!item.near && item.ready) continue;
      let moving = bending || item.dirty || item.texture instanceof VideoTexture;

      if (item.revealStart < 0) {
        const rect = item.box.getBoundingClientRect();
        const onScreen = rect.top < window.innerHeight && rect.bottom > 0;
        if (!item.ready && onScreen) {
          // Already being looked at as plain HTML: take over without replaying the entrance.
          item.revealStart = now - REVEAL_SECONDS * 1000;
        } else if (rect.top < window.innerHeight * 0.86 && rect.bottom > 0) {
          item.revealStart = now;
        }
      }
      if (item.revealStart >= 0 && item.reveal < 1) {
        const t = clamp((now - item.revealStart) / (REVEAL_SECONDS * 1000), 0, 1);
        item.reveal = 1 - Math.pow(1 - t, 5);
        if (t >= 1) item.reveal = 1;
        moving = true;
      }

      const settle = (value: number, to: number, rate: number) => {
        if (Math.abs(to - value) < 0.0005) return to;
        moving = true;
        return approach(value, to, rate, dt);
      };
      item.hover = settle(item.hover, item.hoverTarget, 6);
      item.press = settle(item.press, item.pressTarget, 14);
      item.mouse.x = settle(item.mouse.x, item.mouseTarget.x, 7);
      item.mouse.y = settle(item.mouse.y, item.mouseTarget.y, 7);

      if (!moving) continue;
      this.draw(item);
    }

    this.raf = requestAnimationFrame(this.tick);
  };

  private draw(item: Item) {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const cssWidth = item.width + BLEED_X * 2;
    const cssHeight = item.height + BLEED_Y * 2;
    const width = Math.round(cssWidth * dpr);
    const height = Math.round(cssHeight * dpr);

    if (item.canvas.width !== width || item.canvas.height !== height) {
      item.canvas.width = width;
      item.canvas.height = height;
    }
    if (width > this.bufferWidth || height > this.bufferHeight) {
      this.bufferWidth = Math.max(width, this.bufferWidth);
      this.bufferHeight = Math.max(height, this.bufferHeight);
      this.renderer.setSize(this.bufferWidth, this.bufferHeight, false);
    }

    this.camera.left = -cssWidth / 2;
    this.camera.right = cssWidth / 2;
    this.camera.top = cssHeight / 2;
    this.camera.bottom = -cssHeight / 2;
    this.camera.updateProjectionMatrix();

    const u = item.mesh.material.uniforms;
    u.uPlane.value.set(item.width, item.height);
    u.uMouse.value.copy(item.mouse);
    u.uHover.value = item.hover;
    u.uPress.value = item.press;
    u.uReveal.value = item.reveal;
    u.uTilt.value.set((item.mouse.x - 0.5) * 0.05 * item.hover, (item.mouse.y - 0.5) * 0.05 * item.hover);
    u.uBend.value = this.bend * Math.min(item.height * 0.05, BLEED_Y * 0.7);
    u.uStretch.value = Math.abs(this.bend) * 0.035;

    for (const other of this.items) other.mesh.visible = other === item;
    this.renderer.setViewport(0, 0, width, height);
    this.renderer.setScissor(0, 0, width, height);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);

    // The renderer's frame sits in the bottom-left corner of its (possibly larger) buffer.
    item.ctx.globalCompositeOperation = "copy";
    item.ctx.drawImage(this.glCanvas, 0, this.bufferHeight - height, width, height, 0, 0, width, height);

    item.dirty = false;
    if (!item.ready) {
      item.ready = true;
      item.onReady(true);
    }
  }

  private onVisibility = () => this.start();

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.lost = true;
    for (const item of this.items) {
      if (item.ready) {
        item.ready = false;
        item.onReady(false);
      }
    }
  };

  private onContextRestored = () => {
    this.lost = false;
    this.bufferWidth = 0;
    this.bufferHeight = 0;
    for (const item of this.items) {
      if (item.texture) item.texture.needsUpdate = true;
      item.dirty = true;
    }
    this.start();
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.nearObserver.disconnect();
    this.resizeObserver.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.glCanvas.removeEventListener("webglcontextlost", this.onContextLost);
    this.glCanvas.removeEventListener("webglcontextrestored", this.onContextRestored);
    for (const item of this.items) {
      item.cleanup.forEach((fn) => fn());
      item.texture?.dispose();
      item.mesh.material.dispose();
      this.scene.remove(item.mesh);
    }
    this.items = [];
    this.geometry.dispose();
    this.renderer.dispose();
    // Frees the context now; switching versions back and forth would otherwise pile them up.
    this.renderer.forceContextLoss();
  }
}
