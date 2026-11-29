import Link from "next/link"
import { notFound } from "next/navigation"
import { ENGAGEMENT_LOOP_VERSIONS } from "@/components/tipple-engagement-loops"
import { ColorTuner } from "./color-tuner"

// Dev-only scratch page for iterating on the Tipple engagement-loops diagram
// outside the password-gated case study. ?v=<id> picks a version; the latest is the default.
export default async function EngagementLoopsPreview({
  searchParams,
}: {
  searchParams: Promise<{ v?: string }>
}) {
  if (process.env.NODE_ENV !== "development") notFound()

  const { v } = await searchParams
  const current =
    ENGAGEMENT_LOOP_VERSIONS.find((version) => version.id === v) ??
    ENGAGEMENT_LOOP_VERSIONS[ENGAGEMENT_LOOP_VERSIONS.length - 1]
  const { Component } = current

  return (
    <>
      {/* Leaves room for the site's theme toggle top-right; wraps onto more rows when
          the versions outgrow the width. */}
      <nav className="fixed top-4 left-4 z-10 max-w-[calc(100vw-80px)]">
        <div
          className="flex flex-wrap gap-0.5 p-0.5 rounded-lg bg-[var(--surface-1)] w-fit"
          style={{ boxShadow: "var(--shadow-2)" }}
        >
          {ENGAGEMENT_LOOP_VERSIONS.map((version) => {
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
                V{version.id}
              </Link>
            )
          })}
        </div>
      </nav>

      <main className="min-h-screen flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-[840px]">
          <ColorTuner
            supported={Number.parseInt(current.id, 10) >= 28}
            shape={Number.parseInt(current.id, 10) >= 48}
            version={current.id}
          >
            <Component key={current.id} />
          </ColorTuner>
        </div>
      </main>
    </>
  )
}
