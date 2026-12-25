import * as c from "./content";
import { Chapter, Cover, FEATURES, Intro, Opening, Outcomes, ReadPage, Takeaways, Together } from "./read";
import r from "./read.module.css";

/** Everything after the cover in one column, with each chapter's numbers after its video. */
export function ColumnStudy() {
  return (
    <ReadPage version="7" media="medium">
      <Cover fit="screen" />
      <div className={r.top}><Intro /><Outcomes className={r.outcomesColumn} /></div>
      <Opening />
      {FEATURES.map((chapter) => <Chapter key={chapter.id} chapter={chapter} numbers="after" />)}
      <Together flip />
      <Chapter chapter={c.underserved} numbers="after" />
      <Takeaways short />
    </ReadPage>
  );
}
