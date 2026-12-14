"use client"

import { useState, type ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"
import { DirectionalUnderline } from "@/components/ui/directional-underline"
import { block, revealDelay } from "@/lib/reveal"

// One block in the page-load reveal chain. `index` is its position in that chain —
// see lib/reveal.ts for the delay schedule.
export function Reveal({
  index,
  className,
  children,
}: {
  index: number
  className?: string
  children: ReactNode
}) {
  const shouldReduceMotion = useReducedMotion()
  // The hint is only worth paying for while the animation runs; left on, it would pin
  // a compositor layer per block for the life of the page.
  const [settled, setSettled] = useState(false)

  return (
    <motion.div
      {...block(revealDelay(index), shouldReduceMotion)}
      onAnimationComplete={() => setSettled(true)}
      className={className}
      style={{
        willChange: shouldReduceMotion || settled ? "auto" : "filter, opacity",
      }}
    >
      {children}
    </motion.div>
  )
}

export function TextSection({
  heading,
  children,
}: {
  heading: string
  children: ReactNode
}) {
  return (
    <div className="max-w-column mx-auto flex flex-col gap-1">
      <h2 className="text-base font-medium text-[var(--color-fg)]">{heading}</h2>
      <div className="flex flex-col gap-2 text-base font-normal text-[var(--color-fg)] leading-[1.5em]">
        {children}
      </div>
    </div>
  )
}

export function MediaCaption({ children }: { children: ReactNode }) {
  return (
    <figcaption className="mt-4 text-sm leading-[1.4em] text-[var(--color-fg-muted)]">
      {children}
    </figcaption>
  )
}

export function ImageBlock({
  src,
  alt,
  width,
  height,
  placeholder = false,
  className,
  caption,
}: {
  src?: string
  alt: string
  width: number
  height: number
  placeholder?: boolean
  className?: string
  caption?: ReactNode
}) {
  if (placeholder || !src) {
    const block = (
      <div
        className={`w-full rounded-lg bg-[var(--color-surface)] ${className ?? ""}`}
        style={{ height }}
        aria-hidden="true"
      />
    )
    if (!caption) return block
    return (
      <figure className="w-full">
        {block}
        <MediaCaption>{caption}</MediaCaption>
      </figure>
    )
  }
  const block = (
    <div className="relative w-full rounded-lg overflow-hidden">
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className="w-full object-cover"
      />
      {className && (
        <div className={`absolute inset-0 rounded-lg pointer-events-none ${className}`} />
      )}
    </div>
  )
  if (!caption) return block
  return (
    <figure className="w-full">
      {block}
      <MediaCaption>{caption}</MediaCaption>
    </figure>
  )
}

export function VideoBlock({
  src,
  caption,
  priority = false,
}: {
  src: string
  caption?: ReactNode
  priority?: boolean
}) {
  // These clips are UI walkthroughs full of fine text, which video codecs soften
  // first (chroma subsampling + quantization). Deliver at full source resolution
  // with a high fixed quality (q_90) so text edges stay crisp on high-DPI screens.
  const webmSrc = src
    .replace("/upload/", "/upload/q_90,f_webm/")
    .replace(/\.mp4$/, ".webm")
  const mp4Src = src.replace("/upload/", "/upload/q_90,f_mp4/")
  const posterSrc = src
    .replace("/upload/", "/upload/so_0,q_auto:best,w_1920,c_limit,f_jpg/")
    .replace(/\.mp4$/, ".jpg")

  const block = (
    <div className="w-full rounded-lg overflow-hidden">
      <video
        autoPlay
        muted
        loop
        playsInline
        preload={priority ? "auto" : undefined}
        poster={priority ? posterSrc : undefined}
        className="w-full h-auto block"
      >
        <source src={webmSrc} type="video/webm" />
        <source src={mp4Src} type="video/mp4" />
      </video>
    </div>
  )
  if (!caption) return block
  return (
    <figure className="w-full">
      {block}
      <MediaCaption>{caption}</MediaCaption>
    </figure>
  )
}

export function MetadataRow({
  items,
}: {
  items: Array<{ label: string; value: string; href?: string }>
}) {
  return (
    <div
      className="grid gap-y-3"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map(({ label, value, href }) => (
        <div key={label} className="flex flex-col gap-0.5">
          <span className="text-base text-[var(--color-fg)]" style={{ opacity: 0.7 }}>
            {label}
          </span>
          {href ? (
            <DirectionalUnderline
              as="a"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center self-start text-base text-[var(--color-fg)]"
            >
              {value}
              <svg className="ml-[0.3em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </DirectionalUnderline>
          ) : (
            <span className="text-base text-[var(--color-fg)]">{value}</span>
          )}
        </div>
      ))}
    </div>
  )
}
