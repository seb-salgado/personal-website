"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { CaseStudyBreadcrumb } from "@/components/case-study-breadcrumb"
import { Reveal } from "@/components/case-study-primitives"
import { hasNeueMontreal } from "@/components/home-version-switcher"
import { DirectionalUnderline } from "@/components/ui/directional-underline"
import { cn } from "@/lib/utils"

type FooterLink = { label: string; href: string }

export function CaseStudyLayout({
  children,
  footerPrev,
  footerNext,
  readTime,
  breadcrumbPage,
  className,
}: {
  children: ReactNode
  footerPrev?: FooterLink
  footerNext?: FooterLink
  readTime?: string
  breadcrumbPage?: string
  className?: string
}) {
  return (
    <main
      data-font={hasNeueMontreal ? "neue-montreal" : undefined}
      data-type-scale="large"
      className={cn("min-h-screen flex items-start justify-center px-6 pt-10 md:pt-[60px] lg:pt-[80px] pb-10 md:pb-[60px] lg:pb-[80px]", className)}
    >
      <div className="relative w-full max-w-[840px] flex flex-col gap-[40px] md:gap-[80px]">
        {readTime && (
          <Reveal
            index={0}
            className="-mb-[20px] md:-mb-[40px] max-w-column mx-auto w-full flex justify-between items-center text-sm text-[var(--color-fg-muted)]"
          >
            <CaseStudyBreadcrumb currentPage={breadcrumbPage} />
            <span className="opacity-70">{readTime}</span>
          </Reveal>
        )}
        {children}

        {(footerPrev || footerNext) && (
          <div className="max-w-column mx-auto flex justify-between text-base text-[var(--color-fg)]">
            {footerPrev ? (
              <Link href={footerPrev.href}>
                <DirectionalUnderline>← {footerPrev.label}</DirectionalUnderline>
              </Link>
            ) : (
              <span />
            )}
            {footerNext && (
              <Link href={footerNext.href}>
                <DirectionalUnderline>{footerNext.label} →</DirectionalUnderline>
              </Link>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
