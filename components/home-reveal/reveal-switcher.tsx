import { ChevronDown, RotateCcw } from "lucide-react";
import { CAN_SWITCH } from "@/components/home-version-switcher";
import { cn } from "@/lib/utils";
import { REVEALS } from "./variants";
import type { useHomeReveal } from "./use-home-reveal";

const control =
  "h-9 cursor-pointer rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] text-[0.875rem] font-[500] shadow-sm transition-[transform,background-color] duration-150 hover:bg-[var(--color-surface)] pointer-coarse:h-11";

// Next to the version switcher, and like it, only local and on previews
export function RevealSwitcher({ id, setId, replay, slow, setSlow }: ReturnType<typeof useHomeReveal>) {
  if (!CAN_SWITCH) return null;

  return (
    <div
      data-surf-ignore
      className="fixed bottom-4 right-[calc(6.5rem+var(--scrollbar-gap,0px))] z-50 flex gap-2 text-[var(--color-fg)]"
      style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}
    >
      <button type="button" aria-label="Replay the reveal" onClick={replay} className={cn(control, "flex w-9 items-center justify-center active:scale-[0.97] pointer-coarse:w-11")}>
        <RotateCcw aria-hidden="true" className="size-4" />
      </button>
      <button
        type="button"
        aria-pressed={slow}
        onClick={() => setSlow(!slow)}
        className={cn(control, "px-3 active:scale-[0.97]", slow && "bg-[var(--color-fg)] text-[var(--color-bg)] hover:bg-[var(--color-fg)]")}
      >
        Slow
      </button>
      <div className="relative">
        <select
          aria-label="Hero reveal"
          value={id}
          onChange={(event) => setId(REVEALS[event.currentTarget.selectedIndex].id)}
          className={cn(control, "appearance-none pl-3 pr-8 pointer-coarse:text-[1rem]")}
        >
          {REVEALS.map((reveal) => (
            <option key={reveal.id} value={reveal.id}>R{reveal.id} {reveal.name}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--color-fg-muted)]" />
      </div>
    </div>
  );
}
