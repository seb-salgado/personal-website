"use client";

import { useCallback, useState } from "react";
import { preload } from "react-dom";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { HomeVersionSwitcher } from "@/components/home-version-switcher";
import { useProjectPreviews } from "@/components/home/project-previews";
import { SelectedWorkCards, type PasswordModalState } from "@/components/selected-work-section";
import { socials } from "@/lib/home-content";
import { Navigation } from "./navigation";
import { Hero, RiseHero } from "./hero";
import { ExperienceList } from "./experience";
import { Experience, Quotes } from "./people";
import { Surf } from "./surf";
import type { FooterReveal, StudyLayout, WorkLayout } from "./types";
import { BesideWork } from "./work/beside";
import { BetweenWork } from "./work/between";
import { ListWork } from "./work/list";
import { StickyWork } from "./work/first/sticky";
import { StickyPlainWork } from "./work/first/sticky-plain";
import { BottomWork, SidesWork, TitlesWork, UnderShortWork, UnderWork } from "./work/motion";
import { StageWork } from "./work/first/stage";
import { IndexWork } from "./work/first/project-index";
import { SurfPair } from "./surf-pair";
import { SurfPeek } from "./surf-peek";
import s from "./study.module.css";

function Project({ slug, children }: { slug: string; children: string }) {
  return (
    <a className={s.project} href={`https://${slug}.sebsalgado.com/`} target="_blank" rel="noopener noreferrer">
      {children}<ArrowUpRight aria-hidden />
      <img alt="" loading="lazy" src={`/assets/carousel/${slug}.webp`} />
    </a>
  );
}

function Bio({ sideDevice, previews }: { sideDevice: boolean; previews?: ReturnType<typeof useProjectPreviews> }) {
  return (
    <div className={s.bio} onMouseEnter={previews?.preload}>
      <h2 className="study-heading">About</h2>
      <div>
        <p>Founding product designer at a stealth AI company, building consumer apps from zero to one.</p>
        <p>I work closely with the product team on experiments across onboarding, activation, and retention, with a focus on user value and long-term outcomes.</p>
        <p>
          In my free time, I build{" "}
          {previews ? previews.link("tools") : <Project slug="ui-sound-lab">UI Sound Lab</Project>} and{" "}
          {previews ? previews.link("shaders") : <Project slug="shader-playground">Shader Playground</Project>}
          {sideDevice ? "." : <>, and I <a className={previews ? undefined : s.surfLink} href="#surf">surf</a>.</>}
        </p>
      </div>
    </div>
  );
}

function Contact({ backToTop }: { backToTop: boolean }) {
  return (
    <footer id="contact" tabIndex={-1} className={`study-width ${s.contact}`}>
      <a className={s.email} href="mailto:hi@sebsalgado.com">hi@sebsalgado.com<ArrowUpRight strokeWidth={1.5} aria-hidden /></a>
      <div>
        {socials.filter(({ label }) => label !== "Email").map(({ label, href }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight aria-hidden /></a>
        ))}
        {backToTop && <a href="#top">Back to top<ArrowUp aria-hidden /></a>}
      </div>
    </footer>
  );
}

interface HomeStudyProps {
  study: StudyLayout;
  surfPeek?: boolean;
  typography?: "montreal";
  footer?: FooterReveal;
  work?: WorkLayout;
  /** Titles above the text in About and Testimonials, on 6 columns. */
  sections?: "stacked";
  /** Hovering a side project for two seconds opens its video. */
  previews?: "hold";
  /** Plain rows that share one image card on hover. */
  jobs?: "plain";
  /** A header button with 8px corners instead of the pill: 36px tall, or 32px when small. */
  button?: "rounded" | "rounded-small";
  /** The header arrives with the hero, once the font is ready. */
  header?: "reveal";
}

const workSections = {
  sticky: StickyWork, "sticky-plain": StickyPlainWork, stage: StageWork, index: IndexWork,
  beside: BesideWork, between: BetweenWork, list: ListWork,
  bottom: BottomWork, titles: TitlesWork, sides: SidesWork, under: UnderWork, "under-short": UnderShortWork,
};

export default function HomeStudy({ study, surfPeek, typography, footer, work, sections, previews: previewStyle, jobs, button, header }: HomeStudyProps) {
  const [blocked, setBlocked] = useState(false);
  const onModal = useCallback((state: PasswordModalState) => setBlocked(state !== "closed"), []);
  const minimal = study === 30;
  const previews = useProjectPreviews("underlined", previewStyle === "hold");
  const base = minimal ? 15 : study;
  const WorkSection = work && workSections[work];
  const sideDevice = !surfPeek && (base === 16 || base === 18);
  const headerReveals = minimal && header === "reveal";
  if (headerReveals) {
    for (const weight of ["Regular", "Medium"]) {
      preload(`/fonts/pp-neue-montreal/PPNeueMontreal-${weight}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
    }
  }
  const navigation = <Navigation study={base} minimal={minimal} button={button} reveal={headerReveals} />;
  const content = (
    <>
      {!headerReveals && navigation}
      {minimal ? <RiseHero header={headerReveals && navigation} /> : <Hero study={base} />}
      <div className={s.sections}>
        {WorkSection ? <WorkSection onModalStateChange={onModal} /> : (
          <section id="work" tabIndex={-1} className={`study-width ${s.work}`}>
            <h2 className="study-heading">{minimal ? "Work" : "Case studies"}</h2>
            <SelectedWorkCards layout="wide-zoom" morph={false} onModalStateChange={onModal} />
          </section>
        )}
        <section id="about" tabIndex={-1} className={`study-width ${s.about}`}>
          <Bio sideDevice={sideDevice} previews={minimal ? previews : undefined} />
          {sideDevice && <Surf study={base} blocked={blocked} />}
        </section>
        {jobs === "plain" ? <ExperienceList /> : <Experience study={base} />}
        <Quotes study={base} plain={minimal} />
        {!footer && <Contact backToTop={!minimal} />}
      </div>
    </>
  );
  const surfBlocked = blocked || previews.open || previews.closing;
  return (
    <main id="top" tabIndex={-1} className={s.page} data-study={study} data-footer={footer} data-sections={sections} data-font="neue-montreal" data-typography={typography}>
      {footer ? <div className={s.sheet}>{content}</div> : content}
      {previews.overlay}
      {footer === "paired" || footer === "paired-still" ? <SurfPair key={footer} blocked={surfBlocked} parallax={footer === "paired"} />
        : surfPeek ? <SurfPeek key={footer ? "reveal" : "peek"} blocked={surfBlocked} minimal={minimal} footer={footer} />
        : !sideDevice && <Surf study={base} blocked={blocked} />}
      <HomeVersionSwitcher />
    </main>
  );
}
