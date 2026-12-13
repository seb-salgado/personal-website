"use client";

import { useRouter } from "next/navigation";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CaseStudyCardList, type CaseStudyCardLayout } from "@/components/case-study-card";
import { CaseStudyPasswordModal } from "@/components/case-study-password-modal";
import { caseStudyCards, type CaseStudyCardData } from "@/lib/case-study-cards";
import { block } from "@/lib/reveal";

const VIDEO_BASE = "https://res.cloudinary.com/dcewfztrv/video/upload";
const VIDEO_ID = "v1782644616/selected-work_egio2h";

// Edge to edge until 1440px, then centered. The source is 1620×1080, so this is as
// wide as it goes before it starts to be upscaled on a 1x screen.
export function SelectedWorkVideo() {
  return (
    <video
      className="mx-auto block aspect-[3/2] w-full max-w-[1440px] bg-black object-cover"
      src={`${VIDEO_BASE}/q_auto:best,f_mp4/${VIDEO_ID}.mp4`}
      poster={`${VIDEO_BASE}/so_0,q_auto,f_jpg/${VIDEO_ID}.jpg`}
      autoPlay
      loop
      muted
      playsInline
    />
  );
}

export type PasswordModalState = "open" | "closing" | "closed";

interface SelectedWorkCardsProps {
  layout?: CaseStudyCardLayout;
  /** Section title: above the cards on phones, then in 4 of 12 columns on the left with the
      cards in the other 8. Goes with the "column" layout. */
  title?: string;
  /** Whether the password modal opens out of the clicked card. */
  morph?: boolean;
  onModalStateChange: (state: PasswordModalState) => void;
}

export const SelectedWorkCards = memo(function SelectedWorkCards({ layout, title, morph = true, onModalStateChange }: SelectedWorkCardsProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [selected, setSelected] = useState<CaseStudyCardData | null>(null);
  const originRef = useRef<HTMLAnchorElement | null>(null);
  const unlockedRef = useRef(false);

  // Access lasts 12 hours, so someone coming back from a case study goes straight into
  // the next one. Re-checked on pageshow for pages restored from the back/forward cache.
  useEffect(() => {
    const check = () => {
      fetch("/case-studies/session")
        .then((res) => res.json())
        .then((data) => { unlockedRef.current = data.unlocked === true; })
        .catch(() => { unlockedRef.current = false; });
    };
    check();
    const onPageShow = (e: PageTransitionEvent) => { if (e.persisted) check(); };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const handleClick = (study: CaseStudyCardData, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (unlockedRef.current || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (selected) return;
    originRef.current = e.currentTarget;
    setSelected(study);
    onModalStateChange("open");
  };

  const handleClose = useCallback(() => {
    setSelected(null);
    onModalStateChange("closed");
  }, [onModalStateChange]);

  return (
    <>
      <motion.div
        {...block(0.38, prefersReducedMotion)}
        className={title && "flex flex-col gap-8 md:grid md:grid-cols-12 md:gap-x-6"}
      >
        {title && (
          <h2 className="text-base font-medium leading-[1.3] text-[var(--color-fg)] md:col-span-4">
            {title}
          </h2>
        )}
        {/* No prefetch: while locked it would cache the gate's redirect back to "/". */}
        <div className={title && "md:col-span-8"}>
          <CaseStudyCardList
            studies={caseStudyCards}
            layout={layout}
            openSlug={morph ? selected?.slug : undefined}
            prefetch={false}
            onCardClick={handleClick}
          />
        </div>
      </motion.div>

      {selected && originRef.current && (
        <CaseStudyPasswordModal
          key={selected.slug}
          study={selected}
          morph={morph}
          origin={originRef.current}
          onCloseStart={() => onModalStateChange("closing")}
          onClose={handleClose}
          onUnlock={() => {
            unlockedRef.current = true;
            router.push(`/case-studies/${selected.slug}`);
          }}
        />
      )}
    </>
  );
});
