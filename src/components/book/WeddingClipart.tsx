import type { ReactNode } from "react";
import type { WeddingClipartId } from "@/lib/book/studio";
import { ACC, HEART, PAPER } from "./ThemeClipart";

/**
 * More original wedding and engagement clip art, drawn on a 100x100 canvas in the same two-tone style as the
 * other theme pieces: main shapes use the item colour, lighter shapes use the second colour, cut-outs use paper.
 */
const BELL = (
  <>
    <path d="M50 20 C35 20 31 38 29 54 L24 66 H76 L71 54 C69 38 65 20 50 20Z" />
    <path d="M31 56 H69" fill="none" stroke={PAPER} strokeWidth="2.5" />
    <circle cx="50" cy="73" r="6" fill={ACC} />
    <circle cx="50" cy="16" r="4" />
  </>
);

export const weddingArt: Record<WeddingClipartId, ReactNode> = {
  "wed-cake": <><rect x="10" y="88" width="80" height="6" rx="3" /><rect x="14" y="64" width="72" height="24" rx="3" /><rect x="24" y="44" width="52" height="20" rx="3" fill={ACC} opacity=".75" /><rect x="34" y="30" width="32" height="14" rx="3" /><path d="M14 68 Q21 78 28 68 T42 68 T56 68 T70 68 T84 68 V64 H14Z" fill={PAPER} /><path d="M24 48 Q29 56 34 48 T44 48 T54 48 T64 48 T74 48 L76 48 V44 H24Z" fill={PAPER} /><circle cx="26" cy="80" r="2" fill={PAPER} /><circle cx="38" cy="80" r="2" fill={PAPER} /><circle cx="50" cy="80" r="2" fill={PAPER} /><circle cx="62" cy="80" r="2" fill={PAPER} /><circle cx="74" cy="80" r="2" fill={PAPER} /><g transform="translate(42 10) scale(.22)"><path d={HEART} fill={ACC} /></g></>,

  "wed-dress": <><path d="M38 8 H46 Q50 18 54 8 H62 L60 46 H40Z" /><rect x="38" y="44" width="24" height="6" rx="2" fill={ACC} /><path d="M40 50 H60 L92 94 Q50 102 8 94Z" /><path d="M50 54 V96 M45 54 L28 94 M55 54 L72 94 M42 54 L16 92 M58 54 L84 92" fill="none" stroke={PAPER} strokeWidth="1.8" strokeLinecap="round" /><path d="M50 50 L40 58 M50 50 L60 58" fill="none" stroke={ACC} strokeWidth="4" strokeLinecap="round" /></>,

  "wed-bowtie": <><path d="M8 30 L44 46 V54 L8 70Z" /><path d="M92 30 L56 46 V54 L92 70Z" /><rect x="40" y="40" width="20" height="20" rx="5" fill={ACC} /><path d="M16 42 L36 49 M16 58 L36 51 M84 42 L64 49 M84 58 L64 51" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" /><path d="M45 44 V56 M50 43 V57 M55 44 V56" fill="none" stroke={PAPER} strokeWidth="1.4" strokeLinecap="round" /></>,

  "wed-bells": <><g transform="translate(35 22) rotate(20) scale(.66) translate(-50 -16)">{BELL}</g><g transform="translate(65 22) rotate(-20) scale(.66) translate(-50 -16)" fill={ACC}>{BELL}</g><ellipse cx="40" cy="14" rx="11" ry="6" transform="rotate(-18 40 14)" /><ellipse cx="60" cy="14" rx="11" ry="6" transform="rotate(18 60 14)" /><circle cx="50" cy="17" r="5" fill={ACC} /></>,

  "wed-rose": <><path d="M50 62 Q47 80 51 97" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" /><path d="M50 82 Q70 70 82 76 Q70 90 50 86Z" fill={ACC} /><path d="M49 74 Q30 62 18 68 Q30 82 49 78Z" fill={ACC} opacity=".75" /><path d="M20 30 C18 56 34 68 50 68 C66 68 82 56 80 30 C70 38 60 34 50 40 C40 34 30 38 20 30Z" /><circle cx="50" cy="32" r="20" fill={ACC} /><path d="M50 32 m-3 0 a3 3 0 1 1 6 0 a6.5 6.5 0 1 1 -13 0 a10 10 0 1 1 20 0 a13.5 13.5 0 1 1 -27 0" fill="none" stroke={PAPER} strokeWidth="2.2" strokeLinecap="round" /><path d="M26 44 C32 56 40 60 50 62 M74 44 C68 56 60 60 50 62" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" /></>,

  "wed-arch": <><path d="M22 94 V50 A28 28 0 0 1 78 50 V94" fill="none" stroke="currentColor" strokeWidth="6" /><rect x="8" y="93" width="84" height="5" rx="2.5" /><circle cx="50" cy="22" r="8" fill={ACC} /><circle cx="31" cy="29" r="6.5" fill={ACC} opacity=".8" /><circle cx="69" cy="29" r="6.5" fill={ACC} opacity=".8" /><circle cx="22" cy="47" r="6" fill={ACC} /><circle cx="78" cy="47" r="6" fill={ACC} /><circle cx="22" cy="66" r="4.5" fill={ACC} opacity=".8" /><circle cx="78" cy="66" r="4.5" fill={ACC} opacity=".8" /><circle cx="50" cy="22" r="2.6" fill={PAPER} /><circle cx="22" cy="47" r="2.2" fill={PAPER} /><circle cx="78" cy="47" r="2.2" fill={PAPER} /><ellipse cx="40" cy="22" rx="6" ry="3" transform="rotate(-20 40 22)" /><ellipse cx="60" cy="22" rx="6" ry="3" transform="rotate(20 60 22)" /><g transform="translate(41 56) scale(.36)"><path d={HEART} fill={ACC} /></g></>,

  "wed-letter": <><rect x="8" y="24" width="84" height="58" rx="4" /><path d="M8 28 L50 62 L92 28V24H8Z" fill={ACC} /><path d="M8 82 L38 54 M92 82 L62 54" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" /><circle cx="50" cy="58" r="11" fill={PAPER} /><g transform="translate(37.5 44) scale(.26)"><path d={HEART} fill={ACC} /></g></>,

  "wed-tiara": <><path d="M10 72 L16 38 L33 56 L50 26 L67 56 L84 38 L90 72Z" /><rect x="8" y="72" width="84" height="9" rx="4.5" fill={ACC} /><circle cx="16" cy="33" r="4.5" fill={ACC} /><circle cx="50" cy="20" r="5.5" fill={ACC} /><circle cx="84" cy="33" r="4.5" fill={ACC} /><path d="M50 40 L57 54 L50 68 L43 54Z" fill={PAPER} /><path d="M30 62 L34 69 L26 69Z M70 62 L74 69 L66 69Z" fill={PAPER} /></>,

  "wed-car": <><path d="M22 70 Q20 56 30 54 Q36 38 50 36 H66 Q80 38 88 52 Q98 54 98 64 V70Z" /><path d="M42 54 Q46 42 54 40 H58 V54Z M63 54 V40 Q74 41 80 54Z" fill={PAPER} /><circle cx="40" cy="72" r="11" fill={ACC} /><circle cx="82" cy="72" r="11" fill={ACC} /><circle cx="40" cy="72" r="4.2" fill={PAPER} /><circle cx="82" cy="72" r="4.2" fill={PAPER} /><circle cx="95" cy="58" r="3.2" fill={ACC} /><path d="M22 66 Q12 70 8 78 M22 66 Q16 76 14 86" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><rect x="3" y="76" width="9" height="11" rx="2" fill={ACC} transform="rotate(14 7 81)" /><rect x="9" y="84" width="9" height="11" rx="2" fill={ACC} transform="rotate(-10 13 89)" /></>,

  "wed-lock": <><path d="M36 50 V32 A14 14 0 0 1 64 32 V50" fill="none" stroke={ACC} strokeWidth="6.5" strokeLinecap="round" /><g transform="translate(10 22) scale(.8)"><path d={HEART} /></g><circle cx="50" cy="58" r="5.5" fill={PAPER} /><path d="M47 60 L45 74 H55 L53 60Z" fill={PAPER} /></>,
};
