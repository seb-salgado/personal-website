import { Fragment, type ReactNode } from "react";

// The pieces of text a reveal moves. At rest they're plain inline text.

/** One piece: a link with its comma, for example */
export function Word({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return children;
  return <span data-reveal-word className="whitespace-nowrap">{children}</span>;
}

/** Every word of a text on its own */
export function Words({ on, children }: { on: boolean; children: string }) {
  if (!on) return children;
  return children.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <Word on>{word}</Word>
    </Fragment>
  ));
}
