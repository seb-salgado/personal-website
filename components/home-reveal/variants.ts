// The page-load reveals of the home hero: the name, the bio and the carousel. Visitors get
// Rise (LIVE_REVEAL in use-home-reveal.ts); the others are the ones it was picked from.
// Each one is a short timeline of Web Animations, so it runs off the main thread while the
// page is still loading, and can be replayed, slowed down or scrubbed.
//
// Nothing is left behind when one ends: they all land on the page's own styles.

export const REVEALS = [
  { id: 0, name: "Current" },
  // Everything comes up from below: the text out of a mask line by line, the screens in full
  { id: 1, name: "Rise" },
  // Everything drops down from its own top edge, like blinds
  { id: 2, name: "Blinds" },
  // All the work at once, small, and then the camera moves in
  { id: 3, name: "Overview" },
  // The carousel rolls in from the right and slows down into its usual drift
  { id: 4, name: "Glide" },
  // Screens and text lie flat and stand up
  { id: 5, name: "Stand" },
] as const;
export type RevealId = (typeof REVEALS)[number]["id"];

// Enters: fast start, long settle
const OUT = "cubic-bezier(0.19, 1, 0.22, 1)";
// A gentler start, for big things that are seen moving
const DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";
// On-screen movement
const IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

type Word = { el: HTMLElement; line: number; inLine: number; index: number; lineHeight: number };
type Slide = { li: HTMLElement; figure: HTMLElement; media: HTMLElement; caption: HTMLElement; left: number; width: number };

type Stage = {
  animate: (el: Element, keyframes: Keyframe[], timing: KeyframeAnimationOptions) => Animation;
  words: Word[];
  /** Left to right, as they are on the screen */
  slides: Slide[];
  /** Only the ones in view */
  visible: Slide[];
  rail: DOMRect | undefined;
  vw: number;
  vh: number;
};

function getWords(root: HTMLElement): Word[] {
  const words: Word[] = [];
  let line = -1;
  let bottom = -Infinity;
  let inLine = 0;
  root.querySelectorAll<HTMLElement>("[data-reveal-word]").forEach((el, index) => {
    const rect = el.getBoundingClientRect();
    // A word is on a new line once its middle is below the last line
    if (rect.top + rect.height / 2 > bottom) {
      line++;
      inLine = 0;
      bottom = rect.bottom;
    }
    words.push({ el, line, inLine: inLine++, index, lineHeight: rect.height });
  });
  return words;
}

function getSlides(root: HTMLElement): Slide[] {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-home=carousel] li")).flatMap((li) => {
    const figure = li.querySelector("figure");
    const caption = li.querySelector("figcaption");
    if (!figure || !caption) return [];
    const { left, width } = figure.getBoundingClientRect();
    return [{ li, figure, caption, media: figure.firstElementChild as HTMLElement, left, width }];
  }).sort((a, b) => a.left - b.left);
}

// The text moves and is clipped by the same amount, so it comes out of a fixed edge. That's a
// mask without an extra element around each word. `from` is the side it comes from.
function maskedWords({ animate, words }: Stage, from: "below" | "above", timing: { delay: number; line: number; word: number; duration: number }) {
  for (const { el, line, inLine, lineHeight } of words) {
    const pad = lineHeight * 0.15; // for the descenders and the surf button's border
    const travel = lineHeight + pad * 2;
    const clip = (y: number) => (from === "below" ? `inset(-${pad}px -8px ${y - pad}px -8px)` : `inset(${y - pad}px -8px -${pad}px -8px)`);
    animate(
      el,
      [
        { transform: `translateY(${from === "below" ? travel : -travel}px)`, clipPath: clip(travel) },
        { transform: "translateY(0px)", clipPath: clip(0) },
      ],
      { delay: timing.delay + line * timing.line + inLine * timing.word, duration: timing.duration, easing: OUT }
    );
  }
}

/** When the rest of the page comes in, and whether the carousel already drifts meanwhile */
type Result = { rest: number; drifts?: boolean };

const timelines: Record<Exclude<RevealId, 0>, (stage: Stage) => Result> = {
  1: (stage) => {
    const { animate, visible, rail, vh } = stage;
    maskedWords(stage, "below", { delay: 0, line: 70, word: 10, duration: 1000 });
    // From just below the fold, or from the carousel's own bottom edge on a tall window
    const distance = rail ? Math.min(Math.max(vh - rail.top, 240), rail.height) : 0;
    visible.forEach(({ figure }, i) => {
      animate(figure, [{ transform: `translateY(${distance}px)` }, { transform: "translateY(0px)" }], {
        delay: 260 + i * 80,
        duration: 1300,
        easing: OUT,
      });
    });
    return { rest: 900 };
  },

  2: (stage) => {
    const { animate, visible } = stage;
    maskedWords(stage, "above", { delay: 0, line: 60, word: 0, duration: 900 });
    visible.forEach(({ media, caption }, i) => {
      const delay = 300 + i * 120;
      const height = media.getBoundingClientRect().height;
      const shift = height * 0.12;
      animate(
        media,
        [
          // The picture moves down as it's uncovered; its top edge stays where it is
          { transform: `translateY(${-shift}px)`, clipPath: `inset(${shift}px 0px ${height - shift}px 0px round 12px)` },
          { transform: "translateY(0px)", clipPath: "inset(0px 0px 0px 0px round 12px)" },
        ],
        { delay, duration: 1300, easing: DRAWER }
      );
      animate(caption, [{ opacity: 0 }, { opacity: 1 }], { delay: delay + 900, duration: 400, easing: "ease" });
    });
    return { rest: 1000 };
  },

  3: ({ animate, words, slides, rail, vw, vh }) => {
    const scale = 0.4;
    const zoomAt = 800;
    const zoom = 1200;
    const center = vw / 2;
    if (rail) {
      // In the middle of the part of the carousel that's above the fold
      const y = Math.max(0, (Math.min(vh - rail.top, rail.height) - rail.height * scale) / 2);
      slides
        .map((slide) => ({ ...slide, x: center + (slide.left - center) * scale }))
        .filter(({ x, width }) => x < vw && x + width * scale > 0)
        .sort((a, b) => Math.abs(a.x + (a.width * scale) / 2 - center) - Math.abs(b.x + (b.width * scale) / 2 - center))
        .forEach(({ li, figure, caption, left, x }, i) => {
          animate(
            li,
            [{ transform: "translateY(64px)", opacity: 0 }, { transform: "translateY(0px)", opacity: 1 }],
            { delay: i * 70, duration: 700, easing: OUT }
          );
          // One zoom for all of them: each is moved and scaled around the middle of the screen
          figure.style.transformOrigin = "0 0";
          animate(
            figure,
            [{ transform: `translate(${x - left}px, ${y}px) scale(${scale})` }, { transform: "translate(0px, 0px) scale(1)" }],
            { delay: zoomAt, duration: zoom, easing: IN_OUT }
          );
          animate(caption, [{ opacity: 0 }, { opacity: 1 }], { delay: zoomAt + zoom - 200, duration: 400, easing: "ease" });
        });
    }
    // The name and the role are there from the start; the rest comes into focus as the camera moves
    const intro = words.filter(({ line }) => line < 2).length;
    words.forEach(({ el, line, index }) => {
      animate(
        el,
        [{ opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)" }],
        { delay: line < 2 ? index * 50 : zoomAt + 150 + (index - intro) * 14, duration: 700, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
      );
    });
    return { rest: zoomAt + zoom - 200 };
  },

  4: ({ animate, words, visible, vw }) => {
    words.forEach(({ el, line }) => {
      animate(
        el,
        [{ transform: "translateX(72px)", opacity: 0 }, { transform: "translateX(0px)", opacity: 1 }],
        { delay: line * 60, duration: 1200, easing: OUT }
      );
    });
    // They start off screen, further apart the further right they are, and close up as they slow down
    const first = visible[0]?.left ?? 0;
    visible.forEach(({ figure }, i) => {
      animate(
        figure,
        [{ transform: `translateX(${vw - first + i * vw * 0.22}px)` }, { transform: "translateX(0px)" }],
        { delay: 120, duration: 1900, easing: OUT }
      );
    });
    return { rest: 900, drifts: true };
  },

  5: ({ animate, words, visible }) => {
    words.forEach(({ el, line, inLine }) => {
      el.style.transformOrigin = "50% 100%";
      animate(
        el,
        [
          { transform: "perspective(500px) rotateX(88deg)", opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: "perspective(500px) rotateX(0deg)", opacity: 1 },
        ],
        { delay: line * 70 + inLine * 12, duration: 900, easing: OUT }
      );
    });
    visible.forEach(({ figure }, i) => {
      // Hinged at the bottom, which is usually below the fold, so they swing up into view
      figure.style.transformOrigin = "50% 100%";
      animate(
        figure,
        [
          { transform: "perspective(1600px) rotateX(82deg)", opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { transform: "perspective(1600px) rotateX(0deg)", opacity: 1 },
        ],
        { delay: 260 + i * 120, duration: 1500, easing: DRAWER }
      );
    });
    return { rest: 1000 };
  },
};

// What every page had before, and what the home page has once its reveal has been seen:
// each block fades in, 80ms apart
function quickFade(root: HTMLElement, animate: Stage["animate"], reduced: boolean) {
  const byline = root.querySelector("[data-home=byline]");
  const blocks = byline
    ? [byline, root.querySelector("h1")]
    : [root.querySelector("h1"), root.querySelector("h1 + p"), root.querySelector("[data-home=hero] > :nth-child(2)")];
  blocks.push(root.querySelector("[data-home=carousel]"), root.querySelector("[data-reveal-rest]"));
  blocks.forEach((el, i) => {
    if (!el) return;
    // No end keyframe, so each one lands on its own opacity. The offset makes this one the
    // start: a single keyframe is the end otherwise.
    animate(el, [{ offset: 0, opacity: 0, ...(!reduced && { filter: "blur(8px)" }) }], {
      delay: i * 80,
      duration: reduced ? 200 : 300,
      easing: "cubic-bezier(0.23, 1, 0.32, 1)",
    });
  });
}

// Words are plain inline text, so the page reads and wraps like it does without a reveal. To
// move they have to be inline blocks, which sit up to 2px off because the font kerns across
// spaces. That's made up for while they move, so nothing jumps when they're text again.
function liftWords(root: HTMLElement) {
  const els = Array.from(root.querySelectorAll<HTMLElement>("span[data-reveal-word]"));
  const before = els.map((el) => el.getBoundingClientRect());
  els.forEach((el) => { el.style.display = "inline-block"; });
  const after = els.map((el) => el.getBoundingClientRect());
  els.forEach((el, i) => {
    // The heights differ, so compare the middles
    const y = before[i].top + before[i].height / 2 - after[i].top - after[i].height / 2;
    el.style.translate = `${before[i].left - after[i].left}px ${Math.abs(y) < 4 ? 0 : y}px`;
  });
  return () => els.forEach((el) => {
    el.style.display = "";
    el.style.translate = "";
  });
}

/** Waits for the font and the first screens, so it doesn't reveal empty frames. But not for long. */
export function readyForReveal(root: HTMLElement) {
  const inView = getSlides(root).filter(({ left, width }) => left < window.innerWidth && left + width > 0);
  const images = inView.flatMap(({ figure }) =>
    Array.from(figure.querySelectorAll<HTMLImageElement | HTMLVideoElement>("img, video")).map((el) => {
      if (el instanceof HTMLImageElement) return el.decode();
      const poster = new Image();
      poster.src = el.poster;
      return poster.decode();
    })
  );
  return Promise.race([
    Promise.allSettled([document.fonts.ready, ...images]),
    new Promise((resolve) => setTimeout(resolve, 700)),
  ]);
}

type PlayOptions = {
  reduced: boolean;
  rate: number;
  /** The short fade instead of the whole thing */
  quick: boolean;
};

export function playReveal(root: HTMLElement, id: Exclude<RevealId, 0>, { reduced, rate, quick }: PlayOptions) {
  const animations: Animation[] = [];
  const animate: Stage["animate"] = (el, keyframes, timing) => {
    const animation = el.animate(keyframes, { fill: "backwards", ...timing });
    animation.playbackRate = rate;
    animations.push(animation);
    return animation;
  };

  const fades = quick || reduced;
  const dropWords = fades ? undefined : liftWords(root);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const slides = getSlides(root);
  const stage: Stage = {
    animate,
    words: getWords(root),
    slides,
    visible: slides.filter(({ left, width }) => left < vw && left + width > 0),
    rail: root.querySelector("[data-home=carousel] ul")?.getBoundingClientRect(),
    vw,
    vh,
  };
  const rest = root.querySelectorAll("[data-reveal-rest]");
  const header = root.querySelector("[data-reveal-header]");

  let result: Result = { rest: 0 };
  if (fades) quickFade(root, animate, reduced);
  else result = timelines[id](stage);
  // Rises like the rest, but quieter than the headline and in one piece, so the menu can be used right away
  if (header) {
    // Only a start, like the quick fade
    animate(header, [{ offset: 0, opacity: 0, ...(!fades && { transform: "translateY(8px)" }) }], {
      duration: reduced ? 200 : quick ? 300 : 600,
      easing: OUT,
    });
  }

  const clean = () => {
    dropWords?.();
    stage.words.forEach(({ el }) => { el.style.transformOrigin = ""; });
    slides.forEach(({ figure }) => { figure.style.transformOrigin = ""; });
  };
  // The carousel waits for the hero, not for what's below the fold
  const hero = Promise.all(animations.map((animation) => animation.finished)).then(clean);
  if (!fades) {
    rest.forEach((el) => {
      animate(
        el,
        [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0px)" }],
        { delay: result.rest, duration: 800, easing: OUT }
      );
    });
  }

  return {
    drifts: result.drifts ?? false,
    hero,
    setRate: (next: number) => animations.forEach((animation) => animation.updatePlaybackRate(next)),
    stop: () => {
      animations.forEach((animation) => animation.cancel());
      clean();
    },
  };
}
