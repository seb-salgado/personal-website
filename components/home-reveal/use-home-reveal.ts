import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { CAN_SWITCH, type HomeVersion } from "@/components/home-version-switcher";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import { REVEALS, playReveal, readyForReveal, type RevealId } from "./variants";

// What visitors get. Like the home versions, the others only exist locally and on previews.
const LIVE_REVEAL: RevealId = 1;

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

// Keep the animation tools out of the way unless a preview explicitly requests them.
function read(): RevealId | null {
  if (!CAN_SWITCH) return null;
  const param = new URLSearchParams(window.location.search).get("reveal");
  return REVEALS.find(({ id }) => String(id) === param)?.id ?? null;
}

const SLOW = 0.2;

// Once per page load: a reload plays it again, and coming back from a case study, which
// doesn't load the page again, gets the quick fade
type RevealPage = HomeVersion | "v30";
let lastPlayed: RevealPage | null = null;

const isReload = () =>
  (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload";

// A reload starts at the top, like a first load, instead of where the page was scrolled to
function startAtTop() {
  history.scrollRestoration = "manual";
  window.scrollTo({ top: 0, behavior: "instant" });
  // Back to normal once the browser is past the point where it restores the position
  const reset = () => setTimeout(() => { history.scrollRestoration = "auto"; }, 500);
  if (document.readyState === "complete") reset();
  else window.addEventListener("load", reset, { once: true });
}

export function useHomeReveal(version: RevealPage | null) {
  const enabled = version !== null;
  const picked = useSyncExternalStore(subscribe, read, () => null);
  const id = enabled ? picked ?? LIVE_REVEAL : 0;
  const reduced = useMotionPreference();
  const root = useRef<HTMLElement>(null);
  const holdDrift = useRef(false);
  const playing = useRef<ReturnType<typeof playReveal> | null>(null);
  const [run, setRun] = useState(0);
  const [slow, setSlow] = useState(false);
  const rate = useRef(1);

  useEffect(() => {
    rate.current = slow ? SLOW : 1;
    playing.current?.setRate(rate.current);
  }, [slow]);

  // The page arrives with its hero hidden (data-reveal in globals.css). This hides it again
  // for a replay, before the next paint.
  const skipped = useRef(false);
  const replayed = useRef(false);
  useLayoutEffect(() => {
    const el = root.current;
    if (id === 0 || !el) return;
    // The page took so long to start that the CSS has already shown everything
    const word = el.querySelector("[data-reveal-word]");
    skipped.current = el.dataset.reveal === "pending" && !!word && getComputedStyle(word).visibility === "visible";
    if (skipped.current) delete el.dataset.reveal;
    else el.dataset.reveal = "ready";
    if (lastPlayed === null && !replayed.current && isReload() && !location.hash) startAtTop();
  }, [id, run, version]);

  // After the carousel has put its slides in place
  useEffect(() => {
    const el = root.current;
    if (id === 0 || !el || skipped.current) return;
    let stopped = false;
    holdDrift.current = true;
    // Also quick when the browser brings the page back scrolled down
    const quick = !replayed.current && (lastPlayed === version || window.scrollY > window.innerHeight / 2);
    (quick ? Promise.resolve() : readyForReveal(el)).then(() => {
      if (stopped) return;
      lastPlayed = version;
      const reveal = playReveal(el, id, { reduced, rate: rate.current, quick });
      playing.current = reveal;
      delete el.dataset.reveal;
      if (reveal.drifts) holdDrift.current = false;
      // It rejects when it's stopped, which lets go of the carousel below
      reveal.hero.then(() => { holdDrift.current = false; }, () => {});
    });
    return () => {
      stopped = true;
      holdDrift.current = false;
      playing.current?.stop();
      playing.current = null;
    };
  }, [id, run, reduced, version]);

  const replay = useCallback(() => {
    replayed.current = true;
    window.scrollTo({ top: 0, behavior: "instant" });
    setRun((n) => n + 1);
  }, []);

  const setId = useCallback((next: RevealId) => {
    replayed.current = true;
    const url = new URL(window.location.href);
    url.searchParams.set("reveal", String(next));
    window.history.replaceState(null, "", url);
    window.scrollTo({ top: 0, behavior: "instant" });
    listeners.forEach((listener) => listener());
  }, []);

  return { id, setId, run, replay, slow, setSlow, root, holdDrift, showControls: enabled && picked !== null };
}
