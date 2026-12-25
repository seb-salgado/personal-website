import * as c from "./content";
import { Chapter, Cover, FEATURES, Intro, Opening, Outcomes, ReadPage, Takeaways, Together } from "./read";
import r from "./read.module.css";

/** A cover from edge to edge, and each chapter's numbers next to the phone, on the same board. */
export function BoardsStudy() {
  return (
    <ReadPage version="8" media="wide">
      <Cover fit="bleed" />
      <div className={r.top}><Intro /><Outcomes className={r.outcomesMedium} /></div>
      <Opening />
      {FEATURES.map((chapter) => <Chapter key={chapter.id} chapter={chapter} numbers="beside" />)}
      <Together />
      <Chapter chapter={c.underserved} numbers="beside" />
      <Takeaways short />
    </ReadPage>
  );
}
