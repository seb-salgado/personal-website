import { LockKeyhole } from "lucide-react";
import s from "./stealth-cover.module.css";

export const palettes = {
  chalk: "Chalk",
  mist: "Blue mist",
  linen: "Linen",
} as const;
export const halftones = {
  drift: "Corner drift",
  waves: "Paper waves",
  ripple: "Ripple",
} as const;
export const originals = {
  frost: "Frosted glass",
  satin: "Satin shimmer",
  dots: "Halftone",
  type: "Typewriter",
  private: "Privacy note",
} as const;
export type Treatment = keyof typeof palettes | keyof typeof halftones | keyof typeof originals;

// Abstract screens behind the glass. No actual product artwork is needed.
function Screens() {
  return (
    <svg className={s.screens} viewBox="0 0 320 240" fill="none" aria-hidden>
      <g transform="rotate(-16 160 120)">
        <g transform="translate(7 -57)">
          <rect width="146" height="288" rx="24" fill="#fafbff" stroke="#424754" strokeWidth="5" />
          <rect x="12" y="46" width="122" height="104" rx="14" fill="#879aba" />
          <circle cx="73" cy="94" r="32" fill="#d9e8ff" />
          <rect x="44" y="169" width="58" height="8" rx="4" fill="#323849" />
          <rect x="25" y="188" width="96" height="6" rx="3" fill="#959baa" />
          <rect x="16" y="231" width="114" height="32" rx="16" fill="#383f51" />
        </g>
        <g transform="translate(172 14)">
          <rect width="146" height="288" rx="24" fill="#fdfcfb" stroke="#454853" strokeWidth="5" />
          <rect x="51" y="8" width="44" height="10" rx="5" fill="#292b32" />
          <rect x="14" y="40" width="72" height="12" rx="6" fill="#494c57" />
          <rect x="14" y="65" width="118" height="56" rx="12" fill="#e1e4eb" />
          <rect x="14" y="130" width="118" height="84" rx="12" fill="#dfab8c" />
          <circle cx="74" cy="172" r="28" fill="#b17059" />
          <rect x="14" y="226" width="118" height="32" rx="16" fill="#393c48" />
        </g>
      </g>
    </svg>
  );
}

export function StealthCover({ treatment, active = true }: { treatment: Treatment; active?: boolean }) {
  if (treatment === "private") {
    return <span className={s.note}><LockKeyhole size={14} strokeWidth={1.75} aria-hidden />Work is private</span>;
  }

  return (
    <span className={`${s.surface} ${s[treatment]} ${treatment in palettes ? s.soft : ""}`} data-active={active}>
      {treatment === "frost" && <Screens />}
      {treatment === "waves" && (
        <svg className={s.bands} viewBox="0 0 480 360" fill="none" aria-hidden>
          <path d="M-20 80 C146 12 211 184 362 92 S480 74 510 80" strokeWidth="28" opacity=".65" />
          <path d="M-20 273 C90 293 152 140 293 213 S403 240 510 171" strokeWidth="16" />
          <path d="M-20 211 C120 267 155 333 304 249 S416 253 510 290" strokeWidth="38" />
        </svg>
      )}
      <span className={s.label}>Coming soon</span>
    </span>
  );
}
