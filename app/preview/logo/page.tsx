import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LogoHoverGallery } from "@/components/logo-hover/gallery"

export const metadata: Metadata = { title: "Logo hover" }

// Dev-only page comparing hover animations for the SS logo: versions of the three
// favourites, and the first ten ideas.
export default async function LogoHoverPreview({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  if (process.env.NODE_ENV !== "development") notFound()
  const { set } = await searchParams
  return <LogoHoverGallery set={set} />
}
