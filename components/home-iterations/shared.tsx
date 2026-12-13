"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { CaseStudyPasswordModal } from "@/components/case-study-password-modal";
import type { PasswordModalState } from "@/components/selected-work-section";
import type { CaseStudyCardData } from "@/lib/case-study-cards";

export interface HomeIterationProps {
  /** Tells the page a password modal is up, so it can pause what's behind it. */
  onModalStateChange: (state: PasswordModalState) => void;
}

// The case studies are behind a password. Put `onCardClick` on each card's link (an <a>
// or <Link> to /case-studies/[slug]) and render `modal` once: a locked visitor gets the
// password pop-up, an unlocked one just follows the link.
export function useCaseStudyGate(onModalStateChange: HomeIterationProps["onModalStateChange"]): {
  onCardClick: (study: CaseStudyCardData, e: MouseEvent<HTMLAnchorElement>) => void;
  modal: ReactNode;
} {
  const router = useRouter();
  const [selected, setSelected] = useState<CaseStudyCardData | null>(null);
  const originRef = useRef<HTMLAnchorElement | null>(null);
  const unlockedRef = useRef(false);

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

  const onCardClick = useCallback((study: CaseStudyCardData, e: MouseEvent<HTMLAnchorElement>) => {
    if (unlockedRef.current || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (selected) return;
    originRef.current = e.currentTarget;
    setSelected(study);
    onModalStateChange("open");
  }, [selected, onModalStateChange]);

  const modal = selected && originRef.current ? (
    <CaseStudyPasswordModal
      key={selected.slug}
      study={selected}
      morph={false}
      origin={originRef.current}
      onCloseStart={() => onModalStateChange("closing")}
      onClose={() => { setSelected(null); onModalStateChange("closed"); }}
      onUnlock={() => {
        unlockedRef.current = true;
        router.push(`/case-studies/${selected.slug}`);
      }}
    />
  ) : null;

  return { onCardClick, modal };
}
