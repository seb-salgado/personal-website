import type { HomeProps } from "./shared";
import { Diptych } from "./diptych";
import { Cinema } from "./cinema";
import { Archive } from "./archive";
import { Folio } from "./folio";
import { Deck } from "./deck";

// Keyed by home version
const layouts = { 11: Diptych, 12: Cinema, 13: Archive, 14: Folio, 15: Deck };
export type Design = keyof typeof layouts;

export function Designs({ design, ...props }: HomeProps & { design: Design }) {
  const Layout = layouts[design];
  return <Layout {...props} />;
}
