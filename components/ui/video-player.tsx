"use client";

import {
  FullscreenButton,
  MediaPlayer,
  MediaProvider,
  MuteButton,
  PlayButton,
  Time,
  TimeSlider,
  useMediaState,
} from "@vidstack/react";
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { videoControl, videoControlSurface } from "./video-control";
import { useCallback, useEffect, useRef, useState } from "react";

const EASE = [0.23, 1, 0.32, 1] as const;
const HIDE_DELAY_MS = 2500;
const CONTROLS_TRANSITION = "opacity 150ms cubic-bezier(0.23, 1, 0.32, 1)";

function ControlsBar({ visible }: { visible: boolean }) {
  const paused = useMediaState("paused");
  const muted = useMediaState("muted");
  const volume = useMediaState("volume");
  const fullscreen = useMediaState("fullscreen");

  return (
    <div
      className="absolute inset-x-0 bottom-0"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        transition: CONTROLS_TRANSITION,
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
      <div className="relative px-4 pb-4 pt-8 flex flex-col gap-2">

        <TimeSlider.Root className="group relative flex items-center w-full h-4 cursor-pointer">
          <TimeSlider.Track className="relative h-[2px] w-full rounded-full bg-white/20 group-hover:h-[3px] transition-[height] duration-150">
            <TimeSlider.TrackFill className="absolute h-full bg-white/90 rounded-full will-change-[width]" style={{ width: 'var(--slider-fill)' }} />
            <TimeSlider.Progress className="absolute h-full bg-white/35 rounded-full will-change-[width]" style={{ width: 'var(--slider-progress)' }} />
          </TimeSlider.Track>
          <TimeSlider.Thumb className="absolute w-[10px] h-[10px] -translate-x-1/2 rounded-full bg-white shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-150 will-change-transform" style={{ left: 'var(--slider-fill)' }} />
        </TimeSlider.Root>

        <div className="flex items-center gap-4">
          <PlayButton className="flex items-center justify-center text-white/80 hover:text-white transition-colors duration-100 cursor-pointer">
            {paused
              ? <Play size={16} strokeWidth={1.75} className="fill-current" />
              : <Pause size={16} strokeWidth={1.75} className="fill-current" />
            }
          </PlayButton>

          <div className="flex items-center text-[14px] tabular-nums text-white/60 tracking-wide select-none">
            <Time type="current" />
            <span className="mx-0.5 opacity-60">/</span>
            <Time type="duration" />
          </div>

          <div className="flex-1" />

          <MuteButton className="flex items-center justify-center text-white/70 hover:text-white transition-colors duration-100 cursor-pointer">
            {muted || volume === 0
              ? <VolumeX size={20} strokeWidth={1.75} />
              : <Volume2 size={20} strokeWidth={1.75} />
            }
          </MuteButton>

          <FullscreenButton className="flex items-center justify-center text-white/70 hover:text-white transition-colors duration-100 cursor-pointer">
            {fullscreen
              ? <Minimize size={20} strokeWidth={1.75} />
              : <Maximize size={20} strokeWidth={1.75} />
            }
          </FullscreenButton>
        </div>
      </div>
    </div>
  );
}

// Browsers block sound until the visitor clicks, so a video that opened by itself starts muted.
function SoundButton({ controlsDelay }: { controlsDelay: number }) {
  const muted = useMediaState("muted");
  const [used, setUsed] = useState(false);
  if (!muted || used) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: controlsDelay, duration: 0.15, ease: EASE }}
      className="absolute left-4 top-4 z-10"
    >
      <MuteButton
        aria-label="Turn on sound"
        onClick={() => setUsed(true)}
        className={cn(videoControl, videoControlSurface, "cursor-pointer gap-1.5 pl-2 pr-2.5")}
      >
        <VolumeX size={16} strokeWidth={1.75} aria-hidden />
        Turn on sound
      </MuteButton>
    </motion.div>
  );
}

interface CloseButtonProps {
  onClose: () => void;
  controlsDelay: number;
  wide: boolean;
}

function CloseButton({ onClose, controlsDelay, wide }: CloseButtonProps) {
  const fullscreen = useMediaState("fullscreen");
  if (fullscreen) return null;
  return (
    <motion.button
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: controlsDelay, duration: 0.15, ease: EASE }}
      onClick={onClose}
      className={wide
        ? cn(videoControl, videoControlSurface, "absolute right-4 top-4 z-10 w-8 cursor-pointer rounded-full")
        : "absolute top-3 right-3 z-10 rounded-full p-1.5 bg-black/40 hover:bg-black/60 backdrop-blur-md text-white active:scale-[0.97] transition-[transform,background-color] duration-150"}
      aria-label="Close"
    >
      <X size={16} strokeWidth={wide ? 1.75 : 2} />
    </motion.button>
  );
}

interface VideoPlayerProps {
  src: string;
  onClose: () => void;
  controlsDelay?: number;
  /** Starts without sound, with a button to turn it on. */
  startMuted?: boolean;
  /** The page-wide player: buttons that match, and full screen shows the whole video. */
  wide?: boolean;
}

export function VideoPlayer({ src, onClose, controlsDelay = 0.35, startMuted = false, wide = false }: VideoPlayerProps) {
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isPausedRef = useRef(false);
  const hasAnimatedIn = useRef(false);

  const scheduleHide = useCallback(() => {
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (!isPausedRef.current) setControlsVisible(false);
    }, HIDE_DELAY_MS);
  }, []);

  const showControls = useCallback(() => {
    setControlsVisible(true);
    scheduleHide();
  }, [scheduleHide]);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  return (
    <MediaPlayer
      src={src}
      autoPlay
      muted={startMuted}
      className="relative w-full h-full"
      onMouseMove={showControls}
      onMouseEnter={showControls}
      onPause={() => {
        isPausedRef.current = true;
        setControlsVisible(true);
        clearTimeout(hideTimer.current);
      }}
      onPlay={() => {
        isPausedRef.current = false;
        showControls();
      }}
      onMouseLeave={() => {
        if (!isPausedRef.current && hasAnimatedIn.current) {
          clearTimeout(hideTimer.current);
          setControlsVisible(false);
        }
      }}
    >
      <MediaProvider className={`w-full h-full [&_video]:w-full [&_video]:h-full ${wide ? "[&_video]:object-contain" : "[&_video]:object-cover"}`} />

      {startMuted && <SoundButton controlsDelay={controlsDelay} />}

      <CloseButton onClose={onClose} controlsDelay={controlsDelay} wide={wide} />

      {/* Controls wrapper — one-shot fade-in after morph settles, then hover show/hide inside */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: controlsDelay, duration: 0.15, ease: EASE }}
        onAnimationComplete={() => {
          hasAnimatedIn.current = true;
          scheduleHide();
        }}
      >
        <ControlsBar visible={controlsVisible} />
      </motion.div>
    </MediaPlayer>
  );
}
