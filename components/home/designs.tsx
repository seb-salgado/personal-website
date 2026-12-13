import type { Design } from "@/components/home-version-switcher";
import type { HomeProps } from "./shared";
import { Diptych } from "./diptych";
import { Cinema } from "./cinema";
import { Archive } from "./archive";
import { Folio } from "./folio";
import { Deck } from "./deck";

const layouts = { 4: Diptych, 5: Cinema, 6: Archive, 7: Folio, 8: Deck };

export function Designs({ design, ...props }: HomeProps & { design: Design }) {
  const Layout = layouts[design];
  return <Layout {...props} />;
}
