"use client";

import { ChevronDown } from "lucide-react";

/** Only on localhost and Vercel previews. Same control as the home page's. */
export function VersionSwitcher({ current, versions }: { current: string; versions: Array<{ id: string; name: string }> }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 text-[var(--color-fg)]">
      <select
        aria-label="Case study version"
        value={current}
        onChange={(event) => window.location.assign(`?design=${event.currentTarget.value}`)}
        className="h-9 cursor-pointer appearance-none rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] pl-3 pr-8 text-[0.875rem] font-[500] shadow-sm hover:bg-[var(--color-surface)] pointer-coarse:h-11 pointer-coarse:text-[1rem]"
      >
        {versions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2" />
    </div>
  );
}
