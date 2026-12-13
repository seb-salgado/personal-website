"use client"

import { useEffect, useRef } from "react"

const SCREEN_MASK = "url('/assets/tipple/screen-mask-v2.png')"

// A phone-screen recording playing beneath the transparent bezel. `src` is the
// phone screen only (2x: 514×1114): the mask rounds its corners and the bezel sits on top.
export function TippleDeviceVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { rootMargin: "600px 0px" },
    )

    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="relative w-full aspect-[4/3] overflow-hidden rounded-lg">
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ top: "3.8095%", width: "33.9683%", aspectRatio: "428 / 873" }}
      >
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="auto"
          poster={poster}
          aria-label={label}
          className="absolute block"
          style={{
            left: "5.1402%",
            top: "2.0619%",
            width: "89.9533%",
            height: "95.7617%",
            maskImage: SCREEN_MASK,
            WebkitMaskImage: SCREEN_MASK,
            maskSize: "100% 100%",
            WebkitMaskSize: "100% 100%",
          }}
        >
          <source src={src} type="video/mp4" />
        </video>
        <img
          src="/assets/tipple/bezel.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      </div>
    </div>
  )
}
