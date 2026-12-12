"use client"

import type { ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"

import { CaseStudyBreadcrumb } from "@/components/case-study-breadcrumb"
import { CaseStudyCardList } from "@/components/case-study-card"
import { DirectionalUnderline } from "@/components/ui/directional-underline"
import type { CaseStudyCardData } from "@/lib/case-study-cards"

const EASE = [0.23, 1, 0.32, 1] as const
const DURATION = 0.3

const socials = [
  { label: "X/Twitter", href: "https://x.com/sebsalgado2" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/sebastiao-salgado/" },
  { label: "GitHub", href: "https://github.com/seb-salgado" },
  { label: "Email", href: "mailto:hi@sebsalgado.com" },
]

function RevealItem({
  children,
  delay,
}: {
  children: ReactNode
  delay: number
}) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      style={{ willChange: shouldReduceMotion ? "auto" : "filter, opacity" }}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(8px)" }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, filter: "blur(0px)" }}
      transition={{
        duration: shouldReduceMotion ? 0.2 : DURATION,
        ease: EASE,
        delay,
      }}
    >
      {children}
    </motion.div>
  )
}

export function CaseStudiesIndexContent({
  studies,
}: {
  studies: CaseStudyCardData[]
}) {
  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-8">
      <div className="flex flex-col gap-4">
        <RevealItem delay={0}>
          <CaseStudyBreadcrumb />
        </RevealItem>
        <RevealItem delay={0.08}>
          <div className="flex flex-col gap-1">
            <h1 className="text-base font-semibold leading-[1.3] text-[var(--color-fg)]">
              Case studies
            </h1>
            <p className="text-base leading-[1.45] text-[var(--color-fg-muted)]">
              Selected product design work.
            </p>
          </div>
        </RevealItem>
      </div>

      <RevealItem delay={0.16}>
        <CaseStudyCardList studies={studies} />
      </RevealItem>

      <RevealItem delay={0.24}>
        <div className="flex justify-between gap-6 mt-[48px]">
          {socials.map((s) => (
            <DirectionalUnderline
              as="a"
              key={s.label}
              href={s.href}
              target={s.href.startsWith("mailto:") ? undefined : "_blank"}
              className="flex items-center text-base font-medium"
              style={{ lineHeight: 1.5, color: "var(--color-fg)" }}
            >
              {s.label}
              <svg
                className="ml-[0.3em] size-[0.55em]"
                fill="none"
                viewBox="-1 -1 12 12"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </DirectionalUnderline>
          ))}
        </div>
      </RevealItem>
    </div>
  )
}
