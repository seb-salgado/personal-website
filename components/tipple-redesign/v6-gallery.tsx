import * as c from "./content";
import { Chapter, Cover, FEATURES, Opening, Outcomes, ReadPage, Takeaways, Together } from "./read";
import { Facts } from "./parts";
import s from "./study.module.css";
import r from "./read.module.css";

/** The whole cover, media as wide as the page, and each chapter's numbers under its title. */
export function GalleryStudy() {
  return (
    <ReadPage version="6" media="wide">
      <Cover fit="natural" />
      <div className={r.top}>
        <header className={`study-width ${r.halves}`}><h1 className={s.h1}>{c.title}</h1><Facts className={r.facts} /></header>
        <Outcomes />
      </div>
      <Opening />
      {FEATURES.map((chapter) => <Chapter key={chapter.id} chapter={chapter} numbers="before" />)}
      <Together />
      <Chapter chapter={c.underserved} numbers="before" />
      <Takeaways />
    </ReadPage>
  );
}
