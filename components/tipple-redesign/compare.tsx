import type { Chapter } from "./content";
import s from "./study.module.css";

export function Compare({ results }: { results: NonNullable<Chapter["results"]> }) {
  return (
    <>
      <table className={s.compare}>
        <thead><tr><th scope="col"><span className="sr-only">Metric</span></th><th scope="col">{results.before}</th><th scope="col">{results.after}</th></tr></thead>
        <tbody>
          {results.rows.map(({ metric, before, after }) => <tr key={metric}><th scope="row">{metric}</th><td>{before ?? "–"}</td><td>{after}</td></tr>)}
        </tbody>
      </table>
      <p className={s.note}>{results.note}</p>
    </>
  );
}
