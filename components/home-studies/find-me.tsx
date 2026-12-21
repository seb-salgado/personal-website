"use client";

import { useEffect, useRef, useState } from "react";
import { socials } from "@/lib/home-content";
import { cn } from "@/lib/utils";
import s from "./find-me.module.css";

const email = "hi@sebsalgado.com";
const href = Object.fromEntries(socials.map(({ label, href }) => [label, href]));

function Social({ label, children }: { label: string; children: string }) {
  return <a className={s.link} href={href[label]} target="_blank" rel="noopener noreferrer">{children}</a>;
}

function Email() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <span className={s.email} data-copied={copied}>
      <button type="button" className={s.link} aria-label={`Email, copy ${email}`} onClick={copy}
        onPointerLeave={() => setCopied(false)}>
        email
      </button>
      {/* The address shows on hover, then confirms the copy without moving the sentence. */}
      <span className={s.tip} aria-hidden>{copied ? "Copied" : "Copy"} {email}</span>
      <span className="sr-only" role="status">{copied && `Copied ${email}`}</span>
    </span>
  );
}

interface FindMeProps {
  className?: string;
  light?: boolean;
  inert?: boolean;
  // Without it "out here" is plain text, for a device that is already in view
  onSurf?: (from: HTMLElement) => void;
}

export function FindMe({ className, light, inert, onSurf }: FindMeProps) {
  return (
    <p className={cn(s.text, light && s.light, className)} inert={inert}>
      You can find me on <Social label="X/Twitter">X</Social>, <Social label="LinkedIn">LinkedIn</Social>,{" "}
      <Social label="GitHub">GitHub</Social>, by <Email />, or, when the waves are good,{" "}
      {onSurf ? (
        <button type="button" className={s.link} aria-label="out here, watch my surf videos"
          onClick={event => onSurf(event.currentTarget)}>
          out here
        </button>
      ) : "out here"}.
    </p>
  );
}
