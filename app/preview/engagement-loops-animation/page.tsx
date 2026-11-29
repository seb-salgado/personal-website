import { notFound } from "next/navigation"
import { EngagementLoopsV57 } from "@/components/tipple-engagement-loops/v57"

// Dev-only page for animating the Tipple engagement-loops diagram. It starts from
// v57, the settled static design (see /preview/engagement-loops for its history),
// with no version tabs or tuning panel: v57 renders with its own default colours
// and ellipse height.
export default function EngagementLoopsAnimationPreview() {
  if (process.env.NODE_ENV !== "development") notFound()

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-20">
      <div className="w-full max-w-[840px]">
        <EngagementLoopsV57 />
      </div>
    </main>
  )
}
