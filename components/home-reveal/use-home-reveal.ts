import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { CAN_SWITCH } from "@/components/home-version-switcher";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import { REVEALS, playReveal, readyForReveal, type RevealId } from "./variants";

// What visitors get. Like the home versions, the others only exist locally and on previews.
const LIVE_REVEAL: RevealId = 1;

// A new name when LIVE_REVEAL changes, so it shows instead of the last pick
const STORAGE_KEY = "home-reveal-live-1";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function read(): RevealId {
  if (!CAN_SWITCH) return LIVE_REVEAL;
  // ?reveal=3 wins over the saved pick, so two tabs can show two of them
  const saved = new URLSearchParams(window.location.search).get("reveal") ?? localStorage.getItem(STORAGE_KEY);
  return REVEALS.find(({ id }) => String(id) === saved)?.id ?? LIVE_REVEAL;
}

const SLOW = 0.2;

// Once per page load: a reload plays it again, and coming back from a case study, which
// doesn't load the page again, gets the quick fade
let played = false;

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

export function useHomeReveal(enabled: boolean) {
  const picked = useSyncExternalStore(subscribe, read, () => LIVE_REVEAL);
  const id = enabled ? picked : 0;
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
    if (!played && !replayed.current && isReload()) startAtTop();
  }, [id, run]);

  // After the carousel has put its slides in place
  useEffect(() => {
    const el = root.current;
    if (id === 0 || !el || skipped.current) return;
    let stopped = false;
    holdDrift.current = true;
    // Also quick when the browser brings the page back scrolled down
    const quick = !replayed.current && (played || window.scrollY > window.innerHeight / 2);
    (quick ? Promise.resolve() : readyForReveal(el)).then(() => {
      if (stopped) return;
      played = true;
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
  }, [id, run, reduced]);

  const replay = useCallback(() => {
    replayed.current = true;
    window.scrollTo({ top: 0, behavior: "instant" });
    setRun((n) => n + 1);
  }, []);

  const setId = useCallback((next: RevealId) => {
    replayed.current = true;
    localStorage.setItem(STORAGE_KEY, String(next));
    const url = new URL(window.location.href);
    if (url.searchParams.has("reveal")) {
      url.searchParams.delete("reveal");
      window.history.replaceState(null, "", url);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    listeners.forEach((listener) => listener());
  }, []);

  return { id, setId, run, replay, slow, setSlow, root, holdDrift };
}
