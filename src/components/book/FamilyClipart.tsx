import type { ReactNode } from "react";
import type { FamilyClipartId } from "@/lib/book/studio";
import { ACC, HEART, PAPER } from "./ThemeClipart";

/**
 * More original family and home clip art, drawn on a 100x100 canvas in the same two-tone style as the
 * other theme pieces: main shapes use the item colour, lighter shapes use the second colour, cut-outs use paper.
 */
export const familyArt: Record<FamilyClipartId, ReactNode> = {
  "fam-braai": <><path d="M28 14 Q24 8 28 2 M50 12 Q46 6 50 0 M72 14 Q68 8 72 2" fill="none" stroke={ACC} strokeWidth="3" strokeLinecap="round" /><path d="M16 54 A34 34 0 0 1 84 54Z" /><rect x="44" y="14" width="12" height="6" rx="3" fill={ACC} /><path d="M16 54 H84 Q84 80 50 84 Q16 80 16 54Z" fill={ACC} /><path d="M84 50 H95" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" /><circle cx="34" cy="40" r="2.6" fill={PAPER} /><circle cx="50" cy="34" r="2.6" fill={PAPER} /><circle cx="66" cy="40" r="2.6" fill={PAPER} /><path d="M34 82 L26 97 M66 82 L74 97 M50 84 V97" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" /></>,

  "fam-basket": <><path d="M26 46 Q26 12 50 12 Q74 12 74 46" fill="none" stroke={ACC} strokeWidth="5.5" strokeLinecap="round" /><path d="M12 48 H88 L80 92 H20Z" /><path d="M16 60 H84 M18 72 H82 M19 83 H81" fill="none" stroke={PAPER} strokeWidth="2" /><path d="M30 48 V92 M44 48 V92 M58 48 V92 M72 48 V92" fill="none" stroke={PAPER} strokeWidth="1.2" opacity=".55" /><path d="M8 50 L16 34 H84 L92 50Z" fill={ACC} /><rect x="28" y="38" width="7" height="6" fill={PAPER} /><rect x="42" y="38" width="7" height="6" fill={PAPER} /><rect x="56" y="38" width="7" height="6" fill={PAPER} /><rect x="70" y="38" width="7" height="6" fill={PAPER} /></>,

  "fam-plate": <><path d="M8 16 V36 M12 16 V36 M16 16 V36" fill="none" stroke={ACC} strokeWidth="2.4" strokeLinecap="round" /><path d="M8 36 Q12 46 16 36 M12 44 V92" fill="none" stroke={ACC} strokeWidth="4" strokeLinecap="round" /><path d="M84 16 Q98 30 91 56 H84Z" fill={ACC} /><path d="M87.5 56 V92" fill="none" stroke={ACC} strokeWidth="4" strokeLinecap="round" /><circle cx="50" cy="52" r="28" /><circle cx="50" cy="52" r="20" fill="none" stroke={PAPER} strokeWidth="2" /><g transform="translate(35.5 38) scale(.29)"><path d={HEART} fill={PAPER} /></g></>,

  "fam-gallery": <><rect x="32" y="12" width="36" height="48" rx="2" /><rect x="37" y="17" width="26" height="38" fill={PAPER} /><g transform="translate(37 30) scale(.26)"><path d={HEART} fill={ACC} /></g><rect x="5" y="28" width="23" height="30" rx="2" fill={ACC} /><rect x="9" y="32" width="15" height="22" fill={PAPER} /><circle cx="16.5" cy="42" r="4.5" fill={ACC} /><rect x="72" y="28" width="23" height="30" rx="2" fill={ACC} /><rect x="76" y="32" width="15" height="22" fill={PAPER} /><path d="M78 52 L83.5 42 L89 52Z" fill={ACC} /><path d="M50 12 V4 M16.5 28 V20 M83.5 28 V20" fill="none" stroke="currentColor" strokeWidth="1.6" /><rect x="4" y="76" width="92" height="7" rx="3.5" /><rect x="22" y="66" width="10" height="10" rx="2" fill={ACC} /><path d="M70 76 V68 Q74 62 78 68 V76Z" fill={ACC} /></>,

  "fam-hand-in-hand": <><circle cx="28" cy="20" r="10" /><rect x="16" y="33" width="24" height="58" rx="12" /><circle cx="70" cy="46" r="8" fill={ACC} /><rect x="61" y="56" width="18" height="35" rx="9" fill={ACC} /><path d="M38 54 Q52 58 62 64" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /><g transform="translate(37 2) scale(.26)"><path d={HEART} fill={ACC} /></g></>,

  "fam-paw": <><path d="M50 52 C34 52 24 66 28 78 C32 90 44 86 50 86 C56 86 68 90 72 78 C76 66 66 52 50 52Z" /><ellipse cx="22" cy="48" rx="7.5" ry="10" transform="rotate(-24 22 48)" fill={ACC} /><ellipse cx="38" cy="30" rx="8" ry="11" transform="rotate(-8 38 30)" fill={ACC} /><ellipse cx="62" cy="30" rx="8" ry="11" transform="rotate(8 62 30)" fill={ACC} /><ellipse cx="78" cy="48" rx="7.5" ry="10" transform="rotate(24 78 48)" fill={ACC} /><g transform="translate(38 57) scale(.24)"><path d={HEART} fill={PAPER} /></g></>,

  "fam-bike": <><circle cx="22" cy="66" r="18" fill="none" stroke="currentColor" strokeWidth="4.5" /><circle cx="78" cy="66" r="18" fill="none" stroke="currentColor" strokeWidth="4.5" /><path d="M22 66 H50 L38 40 H66 L50 66 M66 42 L78 66 M30 36 H44 M62 34 H74" fill="none" stroke={ACC} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="22" cy="66" r="3.4" /><circle cx="78" cy="66" r="3.4" /><circle cx="50" cy="66" r="4.4" fill={ACC} /></>,

  "fam-kite": <><path d="M50 6 L82 38 L50 70 L18 38Z" /><path d="M50 6 L82 38 H50Z M50 38 H18 L50 70Z" fill={ACC} /><path d="M50 6 V70 M18 38 H82" fill="none" stroke={PAPER} strokeWidth="1.8" /><path d="M50 70 Q36 78 50 86 T50 98" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /><circle cx="43" cy="79" r="4" fill={ACC} /><circle cx="56" cy="90" r="4" /></>,

  "fam-swing": <><rect x="4" y="94" width="92" height="4" rx="2" fill={ACC} /><path d="M8 94 L42 10 M92 94 L58 10" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /><rect x="36" y="6" width="28" height="7" rx="3.5" /><path d="M41 13 V62 M59 13 V62" fill="none" stroke={ACC} strokeWidth="2.6" /><rect x="34" y="60" width="32" height="7" rx="3.5" fill={ACC} /></>,

  "fam-key": <><circle cx="26" cy="32" r="17" /><circle cx="26" cy="32" r="7" fill={PAPER} /><rect x="40" y="29" width="54" height="7" rx="3" /><rect x="76" y="36" width="7" height="12" rx="2" /><rect x="86" y="36" width="7" height="9" rx="2" /><path d="M26 49 Q26 60 32 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><g transform="translate(14 50) scale(.56)"><path d={HEART} fill={ACC} /></g></>,
};
