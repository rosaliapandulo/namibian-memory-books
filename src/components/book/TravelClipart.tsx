import type { ReactNode } from "react";
import type { TravelClipartId } from "@/lib/book/studio";
import { ACC, PAPER } from "./ThemeClipart";

/**
 * More original travel and holiday clip art, drawn on a 100x100 canvas in the same two-tone style as the
 * other theme pieces: main shapes use the item colour, lighter shapes use the second colour, cut-outs use paper.
 */
export const travelArt: Record<TravelClipartId, ReactNode> = {
  "trv-passport": <><rect x="20" y="8" width="60" height="84" rx="5" /><rect x="20" y="8" width="10" height="84" rx="4" fill={ACC} /><circle cx="55" cy="38" r="16" fill="none" stroke={PAPER} strokeWidth="2.6" /><path d="M39 38 H71 M55 22 Q47 38 55 54 Q63 38 55 22Z" fill="none" stroke={PAPER} strokeWidth="1.8" /><path d="M40 70 H70 M44 79 H66" fill="none" stroke={PAPER} strokeWidth="3.2" strokeLinecap="round" /></>,

  "trv-compass": <><circle cx="50" cy="10" r="6" fill="none" stroke={ACC} strokeWidth="4" /><rect x="45" y="16" width="10" height="5" rx="2" fill={ACC} /><circle cx="50" cy="58" r="38" /><circle cx="50" cy="58" r="31" fill={PAPER} /><path d="M50 30 V37 M50 79 V86 M22 58 H29 M71 58 H78" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" /><path d="M50 32 L60 58 H40Z" /><path d="M50 84 L60 58 H40Z" fill={ACC} /><circle cx="50" cy="58" r="3.4" fill={PAPER} /></>,

  "trv-hat": <><path d="M26 58 Q26 24 50 24 Q74 24 74 58Z" /><path d="M4 68 Q50 86 96 68 Q96 60 80 56 H20 Q4 60 4 68Z" /><rect x="26" y="42" width="48" height="11" fill={ACC} /><path d="M40 28 Q50 34 60 28" fill="none" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round" /><path d="M70 44 Q86 30 94 14 Q78 22 68 42Z" fill={ACC} /><path d="M14 68 Q50 80 86 68" fill="none" stroke={PAPER} strokeWidth="1.8" strokeLinecap="round" opacity=".6" /></>,

  "trv-backpack": <><path d="M38 24 Q38 8 50 8 Q62 8 62 24" fill="none" stroke={ACC} strokeWidth="5.5" strokeLinecap="round" /><rect x="24" y="20" width="52" height="70" rx="16" /><rect x="17" y="42" width="9" height="30" rx="4.5" fill={ACC} /><rect x="74" y="42" width="9" height="30" rx="4.5" fill={ACC} /><rect x="32" y="56" width="36" height="28" rx="8" fill={ACC} /><path d="M34 40 H66" fill="none" stroke={PAPER} strokeWidth="2.6" strokeDasharray="1 5" strokeLinecap="round" /><path d="M32 63 H68" fill="none" stroke={PAPER} strokeWidth="2" /><circle cx="50" cy="73" r="3.2" fill={PAPER} /></>,

  "trv-sailboat": <><path d="M12 70 H88 L76 88 H26Z" /><rect x="48" y="12" width="4" height="58" /><path d="M54 14 L84 64 H54Z" fill={ACC} /><path d="M46 24 L22 64 H46Z" /><path d="M52 10 L66 14 L52 18Z" fill={ACC} /><path d="M6 95 Q14 90 22 95 T38 95 T54 95 T70 95 T86 95" fill="none" stroke={ACC} strokeWidth="3" strokeLinecap="round" /></>,

  "trv-island": <><circle cx="20" cy="22" r="11" fill={ACC} opacity=".85" /><path d="M6 94 Q30 64 50 72 Q72 64 94 94Z" fill={ACC} /><path d="M48 78 Q52 54 62 32" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /><path d="M62 32 Q46 14 24 26 Q46 22 62 32Z" /><path d="M62 32 Q72 10 92 16 Q74 20 62 32Z" /><path d="M62 32 Q48 38 34 52 Q54 44 62 32Z" /><path d="M62 32 Q78 36 90 54 Q74 44 62 32Z" /><path d="M62 32 Q60 14 50 6 Q66 12 62 32Z" /><circle cx="60" cy="36" r="3.2" fill={ACC} /><circle cx="66" cy="36" r="3.2" fill={ACC} /></>,

  "trv-ticket": <><rect x="6" y="22" width="88" height="56" rx="6" /><path d="M70 22 V78" fill="none" stroke={PAPER} strokeWidth="2" strokeDasharray="3 4" /><circle cx="70" cy="22" r="5" fill={PAPER} /><circle cx="70" cy="78" r="5" fill={PAPER} /><path d="M18 38 H58" fill="none" stroke={PAPER} strokeWidth="4" strokeLinecap="round" /><path d="M18 56 H50 M44 49 L51 56 L44 63" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx="82" cy="50" r="5.5" fill={ACC} /><path d="M18 68 H34" fill="none" stroke={ACC} strokeWidth="4" strokeLinecap="round" /></>,

  "trv-mountain": <><circle cx="82" cy="20" r="9" fill={ACC} opacity=".6" /><path d="M50 88 L76 40 L100 88Z" fill={ACC} /><path d="M0 88 L36 30 L68 88Z" /><path d="M36 30 L46.5 49 L41 45 L36 52 L30 45 L24.2 49Z" fill={PAPER} /><path d="M36 30 V10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /><path d="M36 10 L58 16 L36 22Z" fill={ACC} /><rect x="0" y="88" width="100" height="7" /></>,

  "trv-signpost": <><rect x="46" y="8" width="8" height="86" rx="3" /><path d="M18 16 H72 L84 27 L72 38 H18Z" fill={ACC} /><path d="M82 42 H28 L16 53 L28 64 H82Z" /><path d="M22 70 H62 L72 79 L62 88 H22Z" fill={ACC} /><path d="M28 27 H60 M36 53 H70 M30 79 H54" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" /><rect x="30" y="92" width="40" height="6" rx="3" /></>,

  "trv-sunglasses": <><path d="M46 46 Q50 38 54 46" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /><path d="M10 44 L3 32 M90 44 L97 32" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" /><ellipse cx="28" cy="52" rx="22" ry="18" /><ellipse cx="72" cy="52" rx="22" ry="18" /><ellipse cx="28" cy="52" rx="17" ry="13" fill={ACC} /><ellipse cx="72" cy="52" rx="17" ry="13" fill={ACC} /><path d="M17 48 Q20 42 27 41 M61 48 Q64 42 71 41" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" /></>,
};
