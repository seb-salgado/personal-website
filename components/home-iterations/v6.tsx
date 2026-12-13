"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { DirectionalUnderline } from "@/components/ui/directional-underline";
import { testimonials } from "@/components/testimonials";
import { caseStudyCards, type CaseStudyCardData } from "@/lib/case-study-cards";
import { experience, socials } from "@/lib/home-content";
import { cn } from "@/lib/utils";
import { useCaseStudyGate, type HomeIterationProps } from "./shared";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// "Scroll Film": the scrollbar is the timeline. Pinning is plain `position: sticky` (no
// pin-spacers, nothing to jitter on touch); GSAP only scrubs transforms and opacity.
// Without `v6-film` on the root (reduced motion) every rule below falls back to a
// static, stacked page with everything visible.
const css = `
[data-home="carousel"] { translate: 0 var(--v6-drift, 0px); }

.v6-film .v6-stack { position: relative; --v6-hold: 40svh; }
.v6-film .v6-scene { position: sticky; top: 0; height: 100svh; }
.v6-film .v6-scene + .v6-hold { height: var(--v6-hold); }
.v6-film .v6-scene-plate { box-shadow: 0 -1px 0 var(--color-border), 0 -28px 56px -28px rgba(24, 25, 28, 0.14); }
.v6-mark { position: absolute; left: 0; top: calc(var(--i) * (100svh + var(--v6-hold))); width: 1px; height: 100svh; visibility: hidden; pointer-events: none; }
.v6-frame { aspect-ratio: 4 / 5; }
.v6-zoom { transition: transform 700ms cubic-bezier(0.23, 1, 0.32, 1); }
@media (hover: hover) { .v6-card:hover .v6-zoom { transform: scale(1.02); } }
@media (min-width: 768px) {
  .v6-film .v6-stack { --v6-hold: 50svh; }
  .v6-frame { aspect-ratio: 16 / 9; }
  .v6-film .v6-frame { aspect-ratio: auto; flex: 1 1 0%; min-height: 0; max-width: calc((100svh - 150px) * 2.1); }
}

.v6-role-body { transition: opacity 500ms cubic-bezier(0.23, 1, 0.32, 1); }
.v6-film .v6-role:not([data-lit="true"]) .v6-role-body { opacity: 0.3; }
.v6-photo { opacity: 0; transform: scale(1.04); transition: opacity 600ms cubic-bezier(0.23, 1, 0.32, 1), transform 900ms cubic-bezier(0.23, 1, 0.32, 1); }
.v6-photo[data-on="true"] { opacity: 1; transform: none; }
.v6-photos { display: none; }
@media (min-width: 768px) {
  .v6-film .v6-photos { display: block; }
  .v6-film .v6-inline-photo { display: none; }
}

.v6-film .v6-quotes-track { height: calc(100svh + 3 * 70svh); }
.v6-film .v6-quotes-stage { position: sticky; top: 0; height: 100svh; }
.v6-film .v6-quotes { display: grid; align-items: center; flex: 1 1 0%; }
.v6-film .v6-quote { grid-area: 1 / 1; }
.v6-film .v6-progress { display: block; }
@media (min-width: 768px) { .v6-film .v6-quotes-track { height: calc(100svh + 3 * 80svh); } }
`;

const arrow = (
  <svg className="ml-[0.3em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Cover({ study }: { study: CaseStudyCardData }) {
  const width = "w_2400";
  if (study.coverVideo) {
    return (
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={study.coverVideo.replace("/upload/", `/upload/so_0,q_auto:best,${width},c_limit,f_jpg/`).replace(/\.mp4$/, ".jpg")}
        className="h-full w-full object-cover"
      >
        <source src={study.coverVideo.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_webm/`).replace(/\.mp4$/, ".webm")} type="video/webm" />
        <source src={study.coverVideo.replace("/upload/", `/upload/q_auto:best,${width},c_limit,f_mp4/`)} type="video/mp4" />
      </video>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={study.coverImage} alt="" className="h-full w-full object-cover" />;
}

const container = "mx-auto w-full max-w-[1248px] px-6";
const heading = "text-base font-medium leading-[1.3] text-[var(--color-fg)]";

export default function V6({ onModalStateChange }: HomeIterationProps) {
  const reduced = useReducedMotion();
  const film = !reduced;
  const root = useRef<HTMLDivElement>(null);
  const { onCardClick, modal } = useCaseStudyGate(onModalStateChange);
  // The role the progress line has reached; everything up to it is lit.
  const [reached, setReached] = useState(-1);
  const lit = film ? reached : experience.length - 1;
  const studies = caseStudyCards.filter((s) => s.available);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !film) return;
      ScrollTrigger.config({ ignoreMobileResize: true });
      const q = gsap.utils.selector(el);
      const fg = getComputedStyle(el).getPropertyValue("--color-fg").trim() || "#18191C";
      const muted = getComputedStyle(el).getPropertyValue("--color-fg-muted").trim() || "#464749";

      // The experience hairline runs from the first logo's center to the last one's.
      const roles = q(".v6-role") as HTMLElement[];
      const line = q(".v6-line")[0] as HTMLElement;
      const measure = () => { line.style.height = `${roles[roles.length - 1].offsetTop}px`; };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767.98px)" }, (ctx) => {
        const desktop = !!ctx.conditions?.desktop;

        // Cut between acts: the carousel drifts a little slower and Work slides over it.
        const carousel = document.querySelector<HTMLElement>('[data-home="carousel"]');
        if (carousel) {
          gsap.fromTo(carousel, { "--v6-drift": "0px" }, {
            "--v6-drift": desktop ? "64px" : "32px",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
          });
        }

        // Work: each cover grows from a card to the full stage, holds, then the next
        // scene slides over it while it settles back.
        const scenes = q(".v6-scene") as HTMLElement[];
        const marks = q(".v6-mark") as HTMLElement[];
        scenes.forEach((scene, i) => {
          const s = gsap.utils.selector(scene);
          const mark = marks[i];
          gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: mark, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true } })
            .fromTo(s(".v6-frame"), { scale: desktop ? 0.7 : 0.82, borderRadius: desktop ? 34 : 24 }, { scale: 1, borderRadius: desktop ? 24 : 20 }, 0)
            .fromTo(s(".v6-media"), { scale: 1.16 }, { scale: 1 }, 0);
          gsap.fromTo(s(".v6-media"), { yPercent: 0 }, {
            yPercent: -2, scale: 1.04, ease: "none", immediateRender: false,
            scrollTrigger: { trigger: mark, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          });
          gsap.fromTo(s(".v6-line-in"), { opacity: 0, y: 14 }, {
            opacity: 1, y: 0, duration: 0.6, ease: "power4.out", stagger: 0.08,
            scrollTrigger: { trigger: mark, start: "top 28%", toggleActions: "play none none reverse", invalidateOnRefresh: true },
          });
          if (i > 0) {
            gsap.fromTo(scenes[i - 1].querySelector(".v6-scene-inner"), { scale: 1, opacity: 1 }, {
              scale: 0.94, opacity: 0.25, ease: "none", transformOrigin: "50% 40%",
              scrollTrigger: { trigger: mark, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
            });
          }
        });

        // Experience: the line draws with the scroll; each role lights as it gets there.
        const at = desktop ? "55%" : "62%";
        gsap.fromTo(q(".v6-line-fill"), { scaleY: 0 }, {
          scaleY: 1, ease: "none",
          scrollTrigger: { trigger: line, start: `top ${at}`, end: `bottom ${at}`, scrub: true, invalidateOnRefresh: true },
        });
        roles.forEach((role, i) => {
          ScrollTrigger.create({
            trigger: role,
            start: `top+=19 ${at}`,
            end: "max",
            onEnter: () => setReached((r) => Math.max(r, i)),
            onLeaveBack: () => setReached((r) => Math.min(r, i - 1)),
          });
        });

        // Testimonials: one stage, three quotes read word by word.
        const quotes = q(".v6-quote") as HTMLElement[];
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: q(".v6-quotes-track")[0], start: "top 30%", end: "bottom bottom", scrub: 0.3, invalidateOnRefresh: true },
        });
        quotes.forEach((quote, k) => {
          const words = quote.querySelectorAll(".v6-word");
          if (k > 0) tl.fromTo(quote, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.1 }, k);
          tl.fromTo(words, { opacity: 0.3, color: muted }, { opacity: 1, color: fg, duration: 0.06, stagger: 0.42 / words.length }, k + 0.06);
          tl.fromTo(quote.querySelector("figcaption"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.08 }, k + 0.54);
          if (k < quotes.length - 1) tl.to(quote, { opacity: 0, y: -28, duration: 0.1 }, k + 0.9);
        });
        tl.fromTo(q(".v6-progress-fill"), { scaleX: 0 }, { scaleX: 1, duration: quotes.length }, 0);

        // Footer: a soft landing, once.
        gsap.fromTo(q(".v6-land"), { opacity: 0, y: 16 }, {
          opacity: 1, y: 0, duration: 0.7, ease: "power4.out", stagger: 0.07,
          scrollTrigger: { trigger: q(".v6-footer")[0], start: "top 80%", once: true },
        });
      });

      // Covers, photos and fonts land late; keep every trigger where the layout really is.
      let timer: ReturnType<typeof setTimeout>;
      const refresh = () => { clearTimeout(timer); timer = setTimeout(() => ScrollTrigger.refresh(), 150); };
      const media = Array.from(el.querySelectorAll<HTMLElement>("video, img"));
      media.forEach((m) => m.addEventListener(m.tagName === "VIDEO" ? "loadeddata" : "load", refresh));
      document.fonts?.ready.then(refresh).catch(() => {});
      const observer = new ResizeObserver(refresh);
      if (el.parentElement) observer.observe(el.parentElement);

      return () => {
        clearTimeout(timer);
        observer.disconnect();
        media.forEach((m) => m.removeEventListener(m.tagName === "VIDEO" ? "loadeddata" : "load", refresh));
        ScrollTrigger.removeEventListener("refreshInit", measure);
        mm.revert();
      };
    },
    { scope: root, dependencies: [film], revertOnUpdate: true }
  );

  return (
    <div ref={root} className={cn("relative z-10 bg-[var(--color-bg)]", film && "v6-film")}>
      <style>{css}</style>

      {/* Work */}
      <section id="work" tabIndex={-1} className="scroll-mt-20 outline-none!">
        <div className={cn(container, "pb-8 pt-28 md:pt-40")}>
          <h2 className={heading}>Work</h2>
        </div>
        <div className={cn("v6-stack", !film && "flex flex-col gap-16 md:gap-24")}>
          {studies.map((study, i) => (
            <div key={study.slug} className="contents">
              {film && <div aria-hidden="true" className="v6-mark" style={{ "--i": i } as React.CSSProperties} />}
              <article className={cn("v6-scene bg-[var(--color-bg)]", i > 0 && film && "v6-scene-plate rounded-t-[28px]")}>
                <div className="v6-scene-inner h-full">
                  <Link
                    href={`/case-studies/${study.slug}`}
                    prefetch={false}
                    onClick={(e) => onCardClick(study, e)}
                    className="v6-card flex h-full flex-col justify-center px-3 py-3 outline-none md:px-6 md:pb-0 md:pt-6 focus-visible:[&_.v6-frame]:outline-2 focus-visible:[&_.v6-frame]:outline-offset-[-6px] focus-visible:[&_.v6-frame]:outline-[var(--color-fg)]"
                  >
                    <div className="v6-frame relative mx-auto w-full overflow-hidden rounded-[20px] bg-[var(--color-surface)] md:rounded-[24px]">
                      <div className="v6-zoom h-full w-full">
                        <div className="v6-media h-full w-full">
                          <Cover study={study} />
                        </div>
                      </div>
                    </div>
                    <div className="mx-auto grid w-full max-w-[1200px] gap-x-6 gap-y-1 px-3 pb-2 pt-4 md:grid-cols-12 md:px-0 md:py-7">
                      <h3 className={cn(heading, "v6-line-in md:col-span-6")}>{study.title}</h3>
                      <p className="v6-line-in text-sm leading-[1.5] text-[var(--color-fg-muted)] md:col-span-6" style={{ textWrap: "pretty" }}>
                        {study.description}
                      </p>
                    </div>
                  </Link>
                </div>
              </article>
              {film && <div aria-hidden="true" className="v6-hold" />}
            </div>
          ))}
        </div>
      </section>

      {/* Experience */}
      <section id="experience" tabIndex={-1} className={cn(container, "scroll-mt-20 pt-28 outline-none! md:pt-40")}>
        <h2 className={heading}>Experience</h2>
        <div className="mt-10 grid gap-x-6 md:mt-14 md:grid-cols-12">
          <ol className="relative flex flex-col gap-16 pb-8 md:col-span-6 md:gap-28 md:pb-40">
            {film && (
              <li aria-hidden="true" className="v6-line pointer-events-none absolute left-[18.5px] top-[19px] w-px bg-[var(--color-border)]">
                <span className="v6-line-fill block h-full w-full origin-top bg-[var(--color-fg)]" />
              </li>
            )}
            {experience.map((exp, i) => (
              <li key={exp.company} data-lit={i <= lit} className="v6-role relative flex gap-4 md:gap-6">
                <div
                  className="relative flex size-[38px] shrink-0 items-center justify-center overflow-hidden rounded-[10.36px] bg-[var(--color-surface)]"
                  style={{ boxShadow: "0 0 0 6px var(--color-bg)" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={exp.logo} alt="" className="h-full w-full object-cover" />
                </div>
                {/* Keeps the hairline from running on under the last role */}
                {film && i === experience.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-0 top-[44px] w-[38px] bg-[var(--color-bg)]" />}
                <div className="v6-role-body min-w-0 flex-1 pt-[7px]">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className={heading}>{exp.role}</h3>
                    <p className="shrink-0 text-sm leading-[1.5] text-[var(--color-fg-muted)] tabular-nums">{exp.period}</p>
                  </div>
                  <p className="text-sm leading-[1.5] text-[var(--color-fg-muted)]">{exp.company}</p>
                  {exp.description && (
                    <p className="mt-3 max-w-[460px] text-sm leading-[1.5] text-[var(--color-fg-muted)]" style={{ textWrap: "pretty" }}>
                      {exp.description}
                    </p>
                  )}
                  {exp.image && (
                    <div className="v6-inline-photo mt-5 aspect-[4/3] max-w-[460px] overflow-hidden rounded-[16px] bg-[var(--color-surface)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={exp.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {/* Desktop: the company photo for the role the line has reached */}
          <div aria-hidden="true" className="v6-photos md:col-span-5 md:col-start-8">
            <div className="sticky top-[calc(50svh-180px)] aspect-[4/3] overflow-hidden rounded-[24px] bg-[var(--color-surface)]">
              {experience.map((exp, i) => {
                // A role without a photo keeps the frame, with its logo
                const on = i === Math.max(reached, 0);
                return exp.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={exp.company} src={exp.image} alt="" data-on={on} className="v6-photo absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div key={exp.company} data-on={on} className="v6-photo absolute inset-0 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={exp.logo} alt="" className="size-[76px] rounded-[20.72px]" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" tabIndex={-1} className="scroll-mt-20 outline-none!">
        <div className="v6-quotes-track">
          <div className={cn("v6-quotes-stage flex flex-col", container, "pb-20 pt-28 md:pt-24", !film && "md:pt-40")}>
            <h2 className={heading}>Testimonials</h2>
            <div className={cn("v6-quotes mx-auto w-full max-w-[640px]", !film && "mt-10 flex flex-col gap-14 md:mt-14")}>
              {testimonials.map((t) => (
                <figure key={t.name} className="v6-quote">
                  <blockquote>
                    <p className="text-base leading-[1.5] text-[var(--color-fg)]" style={{ textWrap: "pretty" }}>
                      {t.quote.split(" ").map((word, w) => (
                        <span key={w}>
                          <span className="v6-word">{word}</span>{" "}
                        </span>
                      ))}
                    </p>
                  </blockquote>
                  <figcaption className="mt-6">
                    <p className="text-sm font-medium leading-[1.3] text-[var(--color-fg)]">{t.name}</p>
                    <p className="mt-0.5 text-sm leading-[1.5] text-[var(--color-fg-muted)]">
                      {t.role} {t.company}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div aria-hidden="true" className="v6-progress mx-auto hidden h-px w-full max-w-[640px] bg-[var(--color-border)]">
              <span className="v6-progress-fill block h-full w-full origin-left bg-[var(--color-fg)]" />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={cn("v6-footer", container, "pb-10 pt-16 md:pb-12 md:pt-24")}>
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-12 md:items-end">
          <div className="v6-land md:col-span-6">
            <p className="text-base leading-[1.5] text-[var(--color-fg-muted)]">Get in touch</p>
            <DirectionalUnderline as="a" href="mailto:hi@sebsalgado.com" className="text-base font-medium" style={{ lineHeight: 1.5, color: "var(--color-fg)" }}>
              hi@sebsalgado.com
            </DirectionalUnderline>
          </div>
          <ul className="flex flex-wrap justify-between gap-x-3 gap-y-1 md:col-span-6 md:gap-x-6">
            {socials.map((s) => (
              <li key={s.label} className="v6-land">
                <DirectionalUnderline
                  as="a"
                  href={s.href}
                  target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={s.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  className="flex min-h-10 items-center text-sm font-medium"
                  style={{ lineHeight: 1.5, color: "var(--color-fg)" }}
                >
                  {s.label}
                  {arrow}
                </DirectionalUnderline>
              </li>
            ))}
          </ul>
        </div>
      </footer>

      {modal}
    </div>
  );
}
