"use client"

import Link from "next/link"
import { useEffect, useState, type MouseEvent, type ReactNode } from "react"
import { motion } from "motion/react"
import { AnimatedBackground } from "@/components/motion-primitives/animated-background"
import type { CaseStudyCardData } from "@/lib/case-study-cards"
import { cn } from "@/lib/utils"

/** zoom: like stacked, but hovering zooms the cover instead of moving a highlight.
    horizontal: text in 4 of 12 columns on the left, cover in the other 8, from 768px up.
    column: stacked, in a 9 column wide list next to a section title. */
export type CaseStudyCardLayout = "stacked" | "zoom" | "horizontal" | "column" | "spacious-column"

// These have no highlight, so they don't need the padding for it
const zoomsCover = (layout: CaseStudyCardLayout) => layout === "zoom" || layout === "spacious-column"

export function CaseStudyCover({ study, layout, videoRef }: {
  study: CaseStudyCardData
  layout: CaseStudyCardLayout
  videoRef?: React.RefObject<HTMLVideoElement | null>
}) {
  // Twice the cover's widest size, for retina screens
  const width = { stacked: "w_1120", zoom: "w_1200", horizontal: "w_1584", column: "w_1788", "spacious-column": "w_1788" }[layout]
  if (study.coverVideo) {
    return (
      <video
        data-cover
        ref={videoRef}
        autoPlay={!videoRef}
        muted
        loop
        playsInline
        preload={videoRef ? "none" : "auto"}
        poster={study.coverVideo
          .replace("/upload/", `/upload/so_0,q_auto:best,${width},c_limit,f_jpg/`)
          .replace(/\.mp4$/, ".jpg")}
        className="h-full w-full object-cover"
      >
        <source
          src={study.coverVideo.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_webm/`).replace(/\.mp4$/, ".webm")}
          type="video/webm"
        />
        <source
          src={study.coverVideo.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_mp4/`)}
          type="video/mp4"
        />
      </video>
    )
  }
  if (study.coverImage) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img data-cover src={study.coverImage} alt="" className="h-full w-full object-cover" />
  }
  return (
    <div
      className="h-full w-full opacity-[0.09]"
      style={{
        backgroundImage:
          "linear-gradient(var(--color-fg) 1px, transparent 1px), linear-gradient(90deg, var(--color-fg) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    />
  )
}

interface CaseStudyCardProps {
  study: CaseStudyCardData
  cover?: ReactNode
  layout?: CaseStudyCardLayout
}

// The 12px padding is the room the hover highlight needs; the list pulls it back out so
// the cover and text line up with the page column. `cover` lets the password modal
// render a still copy of the card to morph out of.
export function CaseStudyCard({ study, cover, layout = "stacked" }: CaseStudyCardProps) {
  const horizontal = layout === "horizontal"
  const inColumn = layout === "column" || layout === "spacious-column"
  const Title = inColumn || layout === "zoom" ? "h3" : "h2"
  return (
    <div className={cn(!zoomsCover(layout) && "p-3", horizontal && "md:grid md:grid-cols-12 md:gap-x-6")}>
      <div
        className={cn(
          "aspect-[4/3] w-full overflow-hidden rounded-lg bg-[var(--color-surface)]",
          horizontal && "md:col-span-8"
        )}
      >
        {cover ?? <CaseStudyCover study={study} layout={layout} />}
      </div>
      <div className={cn(
        "flex flex-col gap-1",
        layout === "spacious-column" ? "pt-4 md:pt-6" : "pt-3",
        horizontal && "md:order-first md:col-span-4 md:pt-0"
      )}>
        {/* Under a section title it stays at 500, where the home grid turns font-medium into 600 */}
        <Title className={cn("text-base leading-[1.3] text-[var(--color-fg)]", inColumn ? "font-[500]" : layout === "zoom" ? "font-semibold" : "font-medium")}>
          {study.title}
        </Title>
        <p className={cn("text-sm leading-[1.45] text-[var(--color-fg-muted)]", layout === "zoom" && "text-pretty")}>
          {study.description}
        </p>
      </div>
    </div>
  )
}

interface CaseStudyCardListProps {
  studies: CaseStudyCardData[]
  layout?: CaseStudyCardLayout
  /** The card currently turned into a modal, hidden while it is. */
  openSlug?: string
  prefetch?: false
  onCardClick?: (study: CaseStudyCardData, e: MouseEvent<HTMLAnchorElement>) => void
}

export function CaseStudyCardList({ studies, layout = "stacked", openSlug, prefetch, onCardClick }: CaseStudyCardListProps) {
  const [isTouch, setIsTouch] = useState(false)

  useEffect(() => {
    setIsTouch(window.matchMedia("(hover: none)").matches)
  }, [])

  const zoomCover = zoomsCover(layout)
  const cards = studies.filter((study) => study.available).map((study, i) => {
    const card = <CaseStudyCard study={study} layout={layout} />
    return (
      <Link
        key={study.slug}
        data-id={study.slug}
        href={`/case-studies/${study.slug}`}
        prefetch={prefetch}
        className={cn(
          "relative block",
          zoomCover && "case-study-zoom",
          !zoomCover && layout !== "stacked" && i > 0 && "mt-2 md:mt-6"
        )}
        style={{ opacity: openSlug === study.slug ? 0 : 1 }}
        onClick={(e) => onCardClick?.(study, e)}
      >
        {zoomCover ? card : (
          <motion.div whileTap={{ scale: 0.98 }} transition={{ duration: 0.1, ease: [0.23, 1, 0.32, 1] }}>
            {card}
          </motion.div>
        )}
      </Link>
    )
  })

  if (zoomCover) return <div className={cn("flex flex-col", layout === "zoom" ? "gap-6" : "gap-20")}>{cards}</div>

  return (
    <div className="-m-3 flex flex-col">
      <AnimatedBackground
        enableHover={!isTouch}
        className="rounded-xl bg-black/[0.04] dark:bg-white/[0.06]"
        transition={{ type: "spring", stiffness: 400, damping: 35 }}
        resetKey={openSlug}
      >
        {cards}
      </AnimatedBackground>
    </div>
  )
}
