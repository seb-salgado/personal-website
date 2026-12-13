"use client";

import { useMotionPreference } from "@/hooks/use-motion-preference";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { block } from "@/lib/reveal";

const links = [
  { label: "Work", id: "work" },
  { label: "Experience", id: "experience" },
  { label: "Testimonials", id: "testimonials" },
];

const linkClass =
  "py-2 text-sm font-medium text-[var(--color-fg-muted)] transition-colors duration-150 hover:text-[var(--color-fg)]";

// Sits at the top of the page and scrolls away with it.
export function HomeNav() {
  const prefersReducedMotion = useMotionPreference();
  const behavior = prefersReducedMotion ? "instant" : "smooth";

  const goTo = (e: React.MouseEvent, id?: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!id) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const section = document.getElementById(id);
    section?.scrollIntoView({ behavior, block: "start" });
    // So the next Tab continues from the section, not from the menu
    section?.focus({ preventScroll: true });
  };

  return (
    <motion.header
      {...block(0, prefersReducedMotion)}
      className="absolute inset-x-0 top-0 z-40"
    >
      {/* On the 1200px grid */}
      <nav
        aria-label="Main"
        className="mx-auto flex h-[52px] w-full max-w-[1248px] items-center justify-between px-6"
      >
        {/* Placeholder logo */}
        <a href="/" aria-label="Back to top" onClick={(e) => goTo(e)} className="block py-2">
          <span className="block h-6 w-12 rounded-md bg-[var(--color-border)]" />
        </a>
        {links.map((link) => (
          <a key={link.id} href={`#${link.id}`} onClick={(e) => goTo(e, link.id)} className={`${linkClass} max-sm:hidden`}>
            {link.label}
          </a>
        ))}
        <Button
          render={<a href="mailto:hi@sebsalgado.com" />}
          className="transition-[transform,background-color,box-shadow] duration-150 active:scale-[0.97]"
        >
          Contact
        </Button>
      </nav>
    </motion.header>
  );
}
