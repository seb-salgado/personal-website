import { Play } from "lucide-react";
import { videoControl } from "@/components/ui/video-control";
import { cn } from "@/lib/utils";
import { motion, useTransform, type MotionValue } from "motion/react";

const Label = () => (
  <>
    <Play className="size-3.5 fill-current" strokeWidth={1.75} aria-hidden />
    Play
  </>
);

/** Fills with white from left to right as `progress` goes from 0 to 1, turning its label black. */
export function PlayPill({ progress }: { progress: MotionValue<number> }) {
  const clipPath = useTransform(progress, (value) => `inset(0 ${(1 - value) * 100}% 0 0)`);
  return (
    <div className={cn(videoControl, "relative overflow-hidden bg-black/60 transition-colors duration-150 group-hover:bg-black/75")}>
      <div className="flex items-center gap-1.5 pl-2 pr-2.5"><Label /></div>
      <motion.div aria-hidden className="absolute inset-0 flex items-center gap-1.5 bg-white pl-2 pr-2.5 text-black" style={{ clipPath }}>
        <Label />
      </motion.div>
    </div>
  );
}
