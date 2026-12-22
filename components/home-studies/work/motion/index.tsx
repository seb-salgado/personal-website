import { Fragment, useLayoutEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from "react";
import { useCaseStudyGate, type PasswordModalState } from "@/components/selected-work-section";
import { caseStudyCards as studies, type CaseStudyCardData } from "@/lib/case-study-cards";
import { Cover } from "../media";
import { useSteps } from "./use-steps";
import s from "./motion.module.css";

// V44 to V48: V43's work section with its text and cover arranged and changed in different ways.
// Same text styles and colors. Below 900px they are the same stacked cards.
interface WorkProps {
  onModalStateChange: (state: PasswordModalState) => void;
}

const order = (i: number) => ({ "--i": i }) as CSSProperties;
const place = (i: number, active: number) => (i === active ? "here" : i < active ? "past" : "next");

function useLinks({ onModalStateChange }: WorkProps) {
  const { handleClick, modal } = useCaseStudyGate({ morph: false, onModalStateChange });
  const link = (study: CaseStudyCardData) => ({
    href: `/case-studies/${study.slug}`,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => handleClick(study, e),
  });
  return { link, modal };
}
type Links = ReturnType<typeof useLinks>;

function Frame({ look, links: { link, modal }, track, pin, children }: {
  look: string;
  links: Links;
  track: RefObject<HTMLDivElement | null>;
  pin: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <section id="work" tabIndex={-1} className={`study-width ${s.section} ${look}`}>
      <h2 className="study-heading">Work</h2>
      <div className={s.track} ref={track} style={{ "--count": studies.length } as CSSProperties}>
        <div className={s.stage} ref={pin}>{children}</div>
      </div>
      <ul className={s.stacked}>
        {studies.map((study) => (
          <li key={study.slug}>
            <a {...link(study)}>
              <div className={s.card}><Cover study={study} /></div>
              <h3>{study.title}</h3>
              <p>{study.description}</p>
            </a>
          </li>
        ))}
      </ul>
      {modal}
    </section>
  );
}

function Covers({ link, isPlaying, active }: { link: Links["link"]; isPlaying: (i: number) => boolean; active: number }) {
  return (
    <div className={s.cover}>
      {studies.map((study, i) => (
        <a key={study.slug} className={s.layer} style={order(i)} data-place={place(i, active)} tabIndex={-1} aria-hidden {...link(study)}>
          <Cover study={study} active={isPlaying(i)} />
        </a>
      ))}
    </div>
  );
}

// V44: the section title lines up with the top of the cover and the text with its bottom. The next
// cover slides over the last one, and halfway the text rolls up to the next project.
export function BottomWork(props: WorkProps) {
  const links = useLinks(props);
  const { track, pin, active, isPlaying, show } = useSteps(studies.length, 0.8);
  return (
    <Frame look={s.bottom} links={links} track={track} pin={pin}>
      <div className={s.texts}>
        <span className={`study-heading ${s.title}`} aria-hidden>Work</span>
        {studies.map((study, i) => (
          <a key={study.slug} className={s.text} data-place={place(i, active)} onFocus={show(i)} {...links.link(study)}>
            <h3><span>{study.title}</span></h3>
            <p><span>{study.description}</span></p>
          </a>
        ))}
      </div>
      <Covers link={links.link} isPlaying={isPlaying} active={active} />
    </Frame>
  );
}

const GAP = 8; // px between titles
const TRIM = 12; // px, the empty space above and below the letters in a line

// Each title waits at the bottom of the cover, then rises to dock under the ones before it.
function placeTitles(pin: HTMLElement) {
  const column = pin.querySelector<HTMLElement>(`.${s.texts}`)!;
  const items = [...column.children] as HTMLElement[];
  const heights = items.map((item) => (item.firstElementChild as HTMLElement).offsetHeight + GAP);
  items.forEach((item, i) => {
    const sum = (list: number[]) => list.reduce((total, height) => total + height, 0);
    item.style.setProperty("--docked", `${sum(heights.slice(0, i))}px`);
    item.style.setProperty("--waiting", `${column.offsetHeight - sum(heights.slice(i)) + GAP + TRIM}px`);
  });
}

// V45: both titles are always there. The next one waits at the bottom of the cover, and carries
// its cover up with it as it rises to sit under the first.
export function TitlesWork(props: WorkProps) {
  const links = useLinks(props);
  const { track, pin, active, isPlaying, show } = useSteps(studies.length, 0.9, placeTitles);
  return (
    <Frame look={s.titles} links={links} track={track} pin={pin}>
      <div className={s.texts}>
        {studies.map((study, i) => (
          <a key={study.slug} className={s.text} style={order(i)} data-place={place(i, active)} onFocus={show(i)} {...links.link(study)}>
            <h3>{study.title}</h3>
            <p>{study.description}</p>
          </a>
        ))}
      </div>
      <Covers link={links.link} isPlaying={isPlaying} active={active} />
    </Frame>
  );
}

// V46: the cover changes sides. It slides across the grid, over one project's text and off the
// other's, and turns into the next cover on the way.
export function SidesWork(props: WorkProps) {
  const links = useLinks(props);
  const { track, pin, active, show } = useSteps(studies.length, 0.01);
  return (
    <Frame look={s.sides} links={links} track={track} pin={pin}>
      {studies.map((study, i) => (
        <a key={study.slug} className={s.text} data-side={i % 2 ? "right" : "left"} data-place={place(i, active)} onFocus={show(i)} {...links.link(study)}>
          <h3>{study.title}</h3>
          <p>{study.description}</p>
        </a>
      ))}
      <div className={s.slider} data-side={active % 2 ? "left" : "right"}>
        <Covers link={links.link} isPlaying={() => true} active={active} />
      </div>
    </Frame>
  );
}

function RisingWords({ children }: { children: string }) {
  return children.split(" ").map((word, i) => (
    <Fragment key={i}>{i > 0 && " "}<span className={s.word}><span>{word}</span></span></Fragment>
  ));
}

// Numbers each word by its line and its place in it, for the delays in the CSS. Like the hero's
// reveal, the title and description count as one text.
function numberWords(text: Element) {
  let line = -1;
  let inLine = 0;
  let bottom = -Infinity;
  text.querySelectorAll<HTMLElement>(`.${s.word}`).forEach((word) => {
    // Offsets, unlike rects, leave out the transforms
    if (word.offsetTop + word.offsetHeight / 2 > bottom) {
      line++;
      inLine = 0;
      bottom = word.offsetTop + word.offsetHeight;
    }
    word.style.setProperty("--line", String(line));
    word.style.setProperty("--in-line", String(inLine++));
  });
}

// V47: V44 with the text right under the section title, spaced like About. The next cover comes in
// as a card, with a shadow on the last one, which goes out of focus. The text changes with the
// hero's reveal (Rise, in home-reveal/variants.ts).
export function UnderWork(props: WorkProps) {
  return <Under {...props} look={s.under} share={0.8} />;
}

// V48: V47 with about 12% of a screen of stillness before and after the change instead of 42%.
// The change itself takes the same 56%. A share above 1 only works with two projects: with
// more, the changes would overlap.
export function UnderShortWork(props: WorkProps) {
  return <Under {...props} look={`${s.under} ${s.short}`} share={1.4} />;
}

function Under({ look, share, ...props }: WorkProps & { look: string; share: number }) {
  const links = useLinks(props);
  const { track, pin, active, isPlaying, show } = useSteps(studies.length, share);
  const texts = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const column = texts.current;
    if (!column) return;
    const observer = new ResizeObserver(() => column.querySelectorAll("a").forEach(numberWords));
    observer.observe(column);
    return () => observer.disconnect();
  }, []);
  return (
    <Frame look={look} links={links} track={track} pin={pin}>
      <div className={s.texts} ref={texts}>
        <span className="study-heading" aria-hidden>Work</span>
        {studies.map((study, i) => (
          <a key={study.slug} className={s.text} data-place={place(i, active)} onFocus={show(i)} {...links.link(study)}>
            <h3><RisingWords>{study.title}</RisingWords></h3>
            <p><RisingWords>{study.description}</RisingWords></p>
          </a>
        ))}
      </div>
      <Covers link={links.link} isPlaying={isPlaying} active={active} />
    </Frame>
  );
}
