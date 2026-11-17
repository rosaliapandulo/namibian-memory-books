import type { ReactNode } from "react";
import type { BabyClipartId } from "@/lib/book/studio";
import { ACC, HEART, PAPER } from "./ThemeClipart";

/**
 * More original baby and newborn clip art, drawn on a 100x100 canvas in the same two-tone style as the
 * other theme pieces: main shapes use the item colour, lighter shapes use the second colour, cut-outs use paper.
 */
/** A four-point sparkle centred on (x, y). */
const spark = (x: number, y: number, r: number) =>
  `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`;

export const babyArt: Record<BabyClipartId, ReactNode> = {
  "baby-pram": <><path d="M10 54 H90 Q88 82 62 82 H38 Q12 82 10 54Z" /><path d="M10 54 A36 36 0 0 1 54 20 V54Z" fill={ACC} /><path d="M22 42 Q20 48 18 54 M36 28 Q34 42 32 54" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" /><path d="M90 54 L95 24 H82" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="30" cy="87" r="9" fill={ACC} /><circle cx="70" cy="87" r="9" fill={ACC} /><circle cx="30" cy="87" r="3.4" fill={PAPER} /><circle cx="70" cy="87" r="3.4" fill={PAPER} /><g transform="translate(39 56) scale(.22)"><path d={HEART} fill={PAPER} /></g></>,

  "baby-onesie": <><path d="M34 10 H42 Q50 20 58 10 H66 L92 26 L82 42 L72 36 V66 Q72 80 62 84 L58 94 H42 L38 84 Q28 80 28 66 V36 L18 42 L8 26Z" /><path d="M34 10 H42 Q50 20 58 10 H66 Q50 34 34 10Z" fill={ACC} /><path d="M10 28 L19 42 M90 28 L81 42" fill="none" stroke={ACC} strokeWidth="4" strokeLinecap="round" /><circle cx="45.5" cy="88" r="2" fill={PAPER} /><circle cx="54.5" cy="88" r="2" fill={PAPER} /><g transform="translate(41 46) scale(.18)"><path d={HEART} fill={PAPER} /></g></>,

  "baby-pacifier": <><circle cx="50" cy="21" r="14" fill="none" stroke={ACC} strokeWidth="5.5" /><path d="M50 38 C26 38 18 54 26 64 C34 72 66 72 74 64 C82 54 74 38 50 38Z" /><path d="M40 68 Q38 94 50 94 Q62 94 60 68Z" fill={ACC} /><circle cx="36" cy="54" r="3.4" fill={PAPER} /><circle cx="64" cy="54" r="3.4" fill={PAPER} /><circle cx="50" cy="54" r="6.5" fill={ACC} /></>,

  "baby-mobile": <><rect x="10" y="12" width="80" height="5" rx="2.5" /><rect x="47" y="3" width="6" height="10" rx="3" fill={ACC} /><path d="M22 17 V44 M50 17 V56 M78 17 V42" fill="none" stroke="currentColor" strokeWidth="2" /><g transform="translate(8 41) scale(.28)"><path d={HEART} fill={ACC} /></g><path d="M52.5 14.6 A36 36 0 1 0 78.2 66 A29 29 0 0 1 52.5 14.6Z" transform="translate(30 52) scale(.42)" /><path d="M78 42 L81 52 L90 52 L83 58 L86 68 L78 62 L70 68 L73 58 L66 52 L75 52Z" fill={ACC} /></>,

  "baby-crib": <><rect x="10" y="30" width="80" height="6" rx="3" /><rect x="10" y="66" width="80" height="6" rx="3" /><rect x="10" y="20" width="6" height="68" rx="3" /><rect x="84" y="20" width="6" height="68" rx="3" /><rect x="25" y="36" width="4" height="30" fill={ACC} /><rect x="37" y="36" width="4" height="30" fill={ACC} /><rect x="49" y="36" width="4" height="30" fill={ACC} /><rect x="61" y="36" width="4" height="30" fill={ACC} /><rect x="73" y="36" width="4" height="30" fill={ACC} /><circle cx="13" cy="16" r="5" fill={ACC} /><circle cx="87" cy="16" r="5" fill={ACC} /><circle cx="13" cy="93" r="4" /><circle cx="87" cy="93" r="4" /></>,

  "baby-bib": <><path d="M24 24 Q24 18 34 20 Q50 32 66 20 Q76 18 76 24 L86 62 Q88 92 50 94 Q12 92 14 62Z" /><path d="M30 22 L19 15 M70 22 L81 15" fill="none" stroke={ACC} strokeWidth="4.5" strokeLinecap="round" /><path d="M29 38 L24 62 Q24 82 50 86 Q76 82 76 62 L71 38" fill="none" stroke={PAPER} strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" /><g transform="translate(28 36) scale(.44)"><path d={HEART} fill={ACC} /></g></>,

  "baby-blocks": <><rect x="12" y="62" width="36" height="30" rx="3" /><rect x="52" y="62" width="36" height="30" rx="3" fill={ACC} /><g transform="rotate(-8 50 45)"><rect x="32" y="28" width="36" height="30" rx="3" /><g transform="translate(35 29) scale(.3)"><path d={HEART} fill={PAPER} /></g></g><circle cx="30" cy="77" r="8" fill={PAPER} /><path d="M70 69 L79 84 H61Z" fill={PAPER} /></>,

  "baby-booties": <><path d="M24 16 H48 V50 Q58 54 72 58 Q92 62 92 76 V84 H12 V76 Q12 66 24 62Z" /><rect x="21" y="10" width="30" height="12" rx="4" fill={ACC} /><rect x="10" y="82" width="84" height="10" rx="5" fill={ACC} /><path d="M24 54 H48" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" /><circle cx="36" cy="38" r="3" fill={PAPER} /><path d="M70 66 Q80 66 84 72" fill="none" stroke={PAPER} strokeWidth="2.5" strokeLinecap="round" /></>,

  "baby-horse": <><path d="M6 80 Q50 100 94 80" fill="none" stroke={ACC} strokeWidth="5.5" strokeLinecap="round" /><path d="M24 48 Q24 36 38 36 H60 Q68 36 70 28 L70 16 Q80 12 84 22 L90 36 Q92 42 84 44 L78 44 Q78 52 76 62 H70 V86 H62 V62 H42 L38 86 H30 L32 62 Q24 60 24 48Z" /><path d="M70 18 Q60 22 60 36 Q70 30 72 20Z" fill={ACC} /><path d="M24 44 Q12 46 12 62 Q22 58 28 50Z" fill={ACC} /><rect x="38" y="32" width="22" height="8" rx="4" fill={ACC} /><circle cx="80" cy="25" r="2.2" fill={PAPER} /></>,

  "baby-moon": <><path d="M52.5 14.6 A36 36 0 1 0 78.2 66 A29 29 0 0 1 52.5 14.6Z" /><path d={spark(76, 30, 9)} fill={ACC} /><path d={spark(86, 56, 6)} fill={ACC} /><path d={spark(66, 72, 5)} fill={ACC} opacity=".8" /></>,
};
