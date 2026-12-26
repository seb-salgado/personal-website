"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { eyesTurnQuick } from "@/components/logo-hover/eyes";
import { Logo } from "@/components/logo-hover/logo";
import { looseHeavy } from "@/components/logo-hover/motions-2d";
import { gyroscopeQuick } from "@/components/logo-hover/motions-3d";
import { takeTurns } from "@/components/logo-hover/take-turns";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import type { Study } from "./types";
import s from "./navigation.module.css";

const links = ["Work", "About", "Surf"];
const sections = ["Work", "About", "Experience", "Testimonials"];
const index = [...sections, "Surf"];
const email = "hi@sebsalgado.com";

// A different animation each time you hover the logo, in this order. The gyroscope comes
// last: it needs three.js, which loads during the first hover.
const logoHover = takeTurns([eyesTurnQuick, looseHeavy, gyroscopeQuick]);

function Menu({ items, home }: { items: string[]; home: string }) {
  const panelId = "home-menu";
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div className={s.menu} ref={menu}>
      <button ref={toggle} type="button" className={s.toggle} aria-label="Menu"
        aria-controls={panelId} aria-expanded={open} onClick={() => setOpen(!open)} />
      <div id={panelId} className={s.panel} inert={!open} onClick={() => setOpen(false)}>
        {items.map((label, i) => (
          <a key={label} href={`${home}#${label.toLowerCase()}`}>
            <small aria-hidden="true">0{i + 1}</small>
            {label}
            <ArrowDownRight aria-hidden="true" />
          </a>
        ))}
        <a className={s.email} href={`mailto:${email}`}>{email}<ArrowUpRight aria-hidden="true" /></a>
      </div>
    </div>
  );
}

function Tabs({ study }: { study: Study }) {
  const reduce = useMotionPreference();
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const highlight = hovered ?? focused ?? (study === 15 ? "Work" : null);
  return (
    <motion.div className={s.tabs} onHoverEnd={() => setHovered(null)}>
      {links.map((label, i) => (
        <motion.a key={label} href={`#${label.toLowerCase()}`}
          onHoverStart={() => setHovered(label)}
          onFocus={() => setFocused(label)}
          onBlur={() => setFocused(null)}
        >
          {highlight === label && (study === 15 || study === 19) && (
            <motion.span className={s.highlight} layoutId={reduce ? undefined : `tab-${study}`}
              transition={{ type: "spring", duration: 0.32, bounce: 0.06 }} />
          )}
          {study === 18 && <small aria-hidden="true">0{i + 1}</small>}
          <span>{label}</span>
        </motion.a>
      ))}
    </motion.div>
  );
}

interface NavigationProps {
  study: Study;
  minimal: boolean;
  button?: "rounded" | "rounded-small";
  reveal?: boolean;
  /** "/" on other pages, whose links go to the home page's sections. */
  home?: string;
}

export function Navigation({ study, minimal, button, reveal, home = "" }: NavigationProps) {
  return (
    <header className={s.header} data-menu={study} data-button={button} data-reveal-header={reveal || undefined}>
      <nav className={`study-width ${s.nav}`} aria-label="Main">
        <a className={s.brand} href={home || "#top"} aria-label={`Sebastião Salgado, ${home ? "home" : "back to top"}`}>
          <Logo create={logoHover} className={s.logo} />
          {!minimal && study !== 16 && study !== 19 && "Sebastião Salgado"}
        </a>
        {study !== 16 && (
          <>
            {minimal ? (
              <div className={s.tabs}>
                {sections.map(label => (
                  <a key={label} href={`${home}#${label.toLowerCase()}`}>{label}</a>
                ))}
              </div>
            ) : <Tabs study={study} />}
            <a className={s.contact} href={`mailto:${email}`}>
              Contact{!minimal && <ArrowUpRight size={16} aria-hidden="true" />}
            </a>
          </>
        )}
        {study !== 19 && <Menu key={study} items={minimal ? sections : index} home={home} />}
      </nav>
    </header>
  );
}
