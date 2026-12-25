"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import type { Study } from "./types";
import s from "./navigation.module.css";

const links = ["Work", "About", "Surf"];
const sections = ["Work", "About", "Experience", "Testimonials"];
const index = [...sections, "Surf"];
const email = "hi@sebsalgado.com";

function Monogram() {
  return (
    <svg aria-hidden="true" width="59.5" height="32" viewBox="1 112 478 257" fill="currentColor">
      <path d="M132.627 317.237C94.7968 317.237 66.4748 298.827 66.2725 264.841H105.923C106.126 281.025 118.061 286.083 131.818 286.083C144.765 286.083 151.239 281.025 151.239 274.147C151.239 263.223 139.303 260.593 118.668 254.726C91.3577 246.836 70.7231 236.721 70.7231 210.625C70.7231 179.066 96.0106 165.916 127.367 165.916C162.77 165.916 188.664 184.528 189.878 213.457H150.227C148.811 203.342 140.112 197.273 127.367 197.273C117.252 197.273 110.172 200.51 110.172 208.197C110.172 217.098 118.264 220.133 138.291 225.797C167.625 234.294 191.294 243.195 191.294 271.517C191.294 299.434 169.446 317.237 132.627 317.237Z" />
      <path d="M353.627 317.237C315.797 317.237 287.475 298.827 287.272 264.841H326.923C327.126 281.025 339.061 286.083 352.818 286.083C365.765 286.083 372.239 281.025 372.239 274.147C372.239 263.223 360.303 260.593 339.668 254.726C312.358 246.836 291.723 236.721 291.723 210.625C291.723 179.066 317.011 165.916 348.367 165.916C383.77 165.916 409.664 184.528 410.878 213.457H371.227C369.811 203.342 361.112 197.273 348.367 197.273C338.252 197.273 331.172 200.51 331.172 208.197C331.172 217.098 339.264 220.133 359.291 225.797C388.625 234.294 412.294 243.195 412.294 271.517C412.294 299.434 390.446 317.237 353.627 317.237Z" />
      <path d="M258 240.5C258 311.469 220.469 369 129.5 369C38.5314 369 1 311.469 1 240.5C1 169.531 38.5314 112 129.5 112C220.469 112 258 169.531 258 240.5ZM37.9453 240.5C37.9453 291.064 58.9357 332.055 129.5 332.055C200.064 332.055 221.055 291.064 221.055 240.5C221.055 189.936 200.064 148.945 129.5 148.945C58.9357 148.945 37.9453 189.936 37.9453 240.5Z" />
      <path d="M479 240.5C479 311.469 441.469 369 350.5 369C259.531 369 222 311.469 222 240.5C222 169.531 259.531 112 350.5 112C441.469 112 479 169.531 479 240.5ZM258.945 240.5C258.945 291.064 279.936 332.055 350.5 332.055C421.064 332.055 442.055 291.064 442.055 240.5C442.055 189.936 421.064 148.945 350.5 148.945C279.936 148.945 258.945 189.936 258.945 240.5Z" />
    </svg>
  );
}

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
          <Monogram />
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
