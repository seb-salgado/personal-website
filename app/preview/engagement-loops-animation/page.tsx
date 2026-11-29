import Link from "next/link"
import { notFound } from "next/navigation"
import { ENGAGEMENT_LOOP_ANIMATIONS } from "@/components/tipple-engagement-loops/animated-index"

// Dev-only page for animating the Tipple engagement-loops diagram, built on v57,
// the settled static design (see /preview/engagement-loops for its history), with
// no tuning panel. Each animated version is its own file (animated-a1.tsx, …), kept
// as it was when the next one starts; ?v=<id> picks one, and the latest is the
// default. A segmented control top-left switches between them.
export default async function EngagementLoopsAnimationPreview({
  searchParams,
}: {
  searchParams: Promise<{ v?: string }>
}) {
  if (process.env.NODE_ENV !== "development") notFound()

  const { v } = await searchParams
  const current =
    ENGAGEMENT_LOOP_ANIMATIONS.find((version) => version.id.toLowerCase() === v?.toLowerCase()) ??
    ENGAGEMENT_LOOP_ANIMATIONS[ENGAGEMENT_LOOP_ANIMATIONS.length - 1]
  const { Component } = current

  return (
    <>
      {/* Leaves room for the site's theme toggle top-right; wraps onto more rows when
          the versions outgrow the width. */}
      <nav aria-label="Animation versions" className="fixed top-4 left-4 z-10 max-w-[calc(100vw-80px)]">
        <div
          role="group"
          className="flex flex-wrap gap-0.5 p-0.5 rounded-lg bg-[var(--surface-1)] w-fit"
          style={{ boxShadow: "var(--shadow-2)" }}
        >
          {ENGAGEMENT_LOOP_ANIMATIONS.map((version) => {
            const active = version.id === current.id
            return (
              <Link
                key={version.id}
                href={`?v=${version.id}`}
                scroll={false}
                title={version.note}
                aria-current={active ? "page" : undefined}
                className={`px-2.5 py-1 rounded-md font-mono text-xs transition-colors ${
                  active
                    ? "bg-[var(--surface-3)] text-[var(--color-fg)] shadow-[var(--shadow-2)]"
                    : "text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                }`}
              >
                {version.id}
              </Link>
            )
          })}
        </div>
      </nav>

      <main className="min-h-screen flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-[840px]">
          <Component key={current.id} />
        </div>
      </main>
    </>
  )
}
