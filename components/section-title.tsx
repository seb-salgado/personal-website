"use client";

import { motion } from "motion/react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import { block } from "@/lib/reveal";
import { cn } from "@/lib/utils";

/** above: on top of the section.
    caps: the same, smaller, in capitals and in the main text color.
    margin: left of the text column from 1024px up, in view for as long as its section is.
            Below that there's no room, and it's the same as above.
    rule: on top of the section, with a line running to the end of the column. */
export type SectionTitleStyle = "above" | "caps" | "margin" | "rule";

interface SectionTitleProps {
  id: string;
  variant: SectionTitleStyle;
  delay: number;
  /** The section is as wide as the screen, so in the margin variant it goes above anyway. */
  fullBleed?: boolean;
  /** Margin variant: lines the title up with the first line of what's next to it. */
  className?: string;
  /** No fade of its own: something around it reveals it. */
  still?: boolean;
  children: string;
}

// The section around it has to be `relative` for the margin variant.
export function SectionTitle({ id, variant, delay, fullBleed = false, className, still = false, children }: SectionTitleProps) {
  const reduced = useMotionPreference();
  const inMargin = variant === "margin" && !fullBleed;
  return (
    <motion.div
      {...(still ? { initial: false } : block(delay, reduced))}
      className={cn(
        "mb-4",
        variant === "rule" && "flex items-center gap-4",
        variant === "margin" && fullBleed && "lg:-ml-36",
        inMargin && "lg:absolute lg:inset-y-0 lg:right-full lg:mb-0 lg:w-36"
      )}
    >
      <h2
        id={id}
        className={cn(
          "font-medium leading-[1.3]",
          variant === "caps"
            ? "text-[13px] uppercase text-[var(--color-fg)]"
            : "text-sm text-[var(--color-fg-tertiary)] dark:text-[var(--color-fg-muted)]",
          inMargin && "lg:sticky lg:top-10",
          inMargin && className
        )}
      >
        {children}
      </h2>
      {variant === "rule" && <span aria-hidden="true" className="h-px flex-1 bg-[var(--color-border)]" />}
    </motion.div>
  );
}
