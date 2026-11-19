import type { ReactNode } from "react";
import type { StyleClipartId } from "@/lib/book/studio";

const INK = "#3a2a22";
/** Sticker look: a white edge around the whole outline, the colour fill with a dark outline, then the details. */
const sticker = (d: string, fill: string, details: ReactNode) => <g transform="translate(7 7) scale(.86)">
  <path d={d} fill="#fff" stroke="#fff" strokeWidth="8" strokeLinejoin="round" /><path d={d} fill={fill} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />{details}
</g>;
const HEART = "M50 86 C14 60 14 28 34 24 C42 22 48 26 50 32 C52 26 58 22 66 24 C86 28 86 60 50 86Z";
const heart = (x: number, y: number, s: number, fill: string) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d={HEART} fill={fill} stroke={INK} strokeWidth={1.4 / s} strokeLinejoin="round" /></g>;

/** Full-colour cartoon stickers for the book themes (fixed colours). Original art. */
export const styleStickers: Partial<Record<StyleClipartId, ReactNode>> = {
  "st-wed-rings": sticker("M15 64 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M41 64 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M50 8 L61 21 L50 36 L39 21Z", "#f2c14e", <>
    <circle cx="37" cy="64" r="15" fill="#fff" stroke={INK} strokeWidth="1.4" /><circle cx="63" cy="64" r="15" fill="#fff" stroke={INK} strokeWidth="1.4" />
    <path d="M50 8 L61 21 L50 36 L39 21Z" fill="#bfe6f5" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" /><path d="M39 21 H61 M50 8 L45 21 L50 36 M50 8 L55 21 L50 36" fill="none" stroke="#fff" strokeWidth="1.1" />
    <path d="M24 52 Q30 46 38 48" stroke="#fff6cf" strokeWidth="2.4" fill="none" strokeLinecap="round" /></>),
  "st-wed-cake": sticker("M12 92 H88 V66 H80 V46 H70 V30 H30 V46 H20 V66 H12Z M50 30 C42 22 42 12 47 12 C49 12 50 14 50 16 C50 14 51 12 53 12 C58 12 58 22 50 30Z", "#fde9ef", <>
    <path d="M12 74 H88 V92 H12Z" fill="#f7a8c0" stroke={INK} strokeWidth="1.4" /><path d="M20 52 H80 V66 H20Z" fill="#f7a8c0" stroke={INK} strokeWidth="1.4" />
    <path d="M12 66 Q20 74 28 66 T44 66 T60 66 T76 66 T88 66" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><path d="M20 46 Q28 54 36 46 T52 46 T68 46 T80 46" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    <circle cx="26" cy="83" r="2.2" fill="#fff" /><circle cx="40" cy="83" r="2.2" fill="#fff" /><circle cx="54" cy="83" r="2.2" fill="#fff" /><circle cx="68" cy="83" r="2.2" fill="#fff" /><circle cx="82" cy="83" r="2.2" fill="#fff" />
    <path d="M50 30 C42 22 42 12 47 12 C49 12 50 14 50 16 C50 14 51 12 53 12 C58 12 58 22 50 30Z" fill="#e5566e" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" /></>),

  "st-baby-duck": sticker("M12 62 Q12 46 32 46 Q44 46 52 54 Q70 56 82 50 Q88 70 70 84 Q58 90 40 88 Q14 84 12 62Z M64 30 a18 18 0 1 0 -36 0 a18 18 0 1 0 36 0Z M60 28 Q76 28 80 34 Q72 40 60 38Z", "#ffd54a", <>
    <path d="M60 28 Q76 28 80 34 Q72 40 60 38Z" fill="#f59a2a" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" /><path d="M30 66 Q44 76 58 64 Q50 58 40 60Z" fill="#f2b72a" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    <circle cx="50" cy="26" r="2.6" fill={INK} /><circle cx="49.2" cy="25.2" r=".8" fill="#fff" /><circle cx="38" cy="34" r="3.6" fill="#f5a0a0" opacity=".7" /><path d="M36 12 Q40 8 46 9" stroke="#fff6cf" strokeWidth="2.4" fill="none" strokeLinecap="round" /></>),
  "st-baby-teddy": sticker("M19 26 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M59 26 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M25 44 a25 25 0 1 0 50 0 a25 25 0 1 0 -50 0 M30 82 a20 16 0 1 0 40 0 a20 16 0 1 0 -40 0", "#c98b57", <>
    <circle cx="30" cy="26" r="5.5" fill="#e7b98a" /><circle cx="70" cy="26" r="5.5" fill="#e7b98a" /><ellipse cx="50" cy="84" rx="11" ry="9" fill="#e7b98a" />
    <ellipse cx="50" cy="52" rx="11" ry="8.5" fill="#f3d9b8" stroke={INK} strokeWidth="1.2" /><ellipse cx="50" cy="49" rx="4.5" ry="3.4" fill={INK} /><path d="M50 52 V56 M46 57 Q50 60 54 57" stroke={INK} strokeWidth="1.2" fill="none" strokeLinecap="round" />
    <circle cx="40" cy="38" r="2.6" fill={INK} /><circle cx="60" cy="38" r="2.6" fill={INK} /><path d="M42 69 L50 73 L42 77Z M58 69 L50 73 L58 77Z" fill="#e5566e" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" /></>),

  "st-bday-cake": sticker("M12 90 H88 V60 H12Z M20 60 V42 H80 V60 M40 42 V24 H46 V42 M54 42 V24 H60 V42", "#f7b6c8", <>
    <rect x="20" y="42" width="60" height="18" fill="#fff3d6" stroke={INK} strokeWidth="1.4" /><path d="M12 60 Q20 70 28 60 T44 60 T60 60 T76 60 T88 60 V56 H12Z" fill="#fff" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    <rect x="40" y="24" width="6" height="18" fill="#5fb0e8" stroke={INK} strokeWidth="1.2" /><rect x="54" y="24" width="6" height="18" fill="#f2c14e" stroke={INK} strokeWidth="1.2" />
    <path d="M43 22 Q49 14 43 8 Q37 14 43 22Z" fill="#ff9a3c" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" /><path d="M57 22 Q63 14 57 8 Q51 14 57 22Z" fill="#ff9a3c" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    <circle cx="26" cy="78" r="2.4" fill="#fff" /><circle cx="42" cy="78" r="2.4" fill="#fff" /><circle cx="58" cy="78" r="2.4" fill="#fff" /><circle cx="74" cy="78" r="2.4" fill="#fff" /></>),
  "st-bday-balloons": sticker("M20 34 a17 21 0 1 0 34 0 a17 21 0 1 0 -34 0 M48 30 a17 21 0 1 0 34 0 a17 21 0 1 0 -34 0 M33 58 a16 20 0 1 0 32 0 a16 20 0 1 0 -32 0", "#e5566e", <>
    <path d="M44 56 Q50 80 54 96 M65 52 Q58 78 54 96 M49 78 V96" fill="none" stroke={INK} strokeWidth="1.2" />
    <ellipse cx="65" cy="30" rx="17" ry="21" fill="#4aa8e0" stroke={INK} strokeWidth="1.6" /><ellipse cx="49" cy="58" rx="16" ry="20" fill="#f2c14e" stroke={INK} strokeWidth="1.6" />
    <path d="M44 74 l5 6 l5 -6Z M60 50 l5 6 l5 -6Z" fill="#f2c14e" stroke={INK} strokeWidth="1" strokeLinejoin="round" /><path d="M21 22 Q25 16 31 15 M56 18 Q60 12 66 12 M36 46 Q39 41 44 40" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" /></>),

  "st-grad-cap": sticker("M50 18 L95 40 L50 62 L5 40Z M24 52 V72 Q50 88 76 72 V52 L50 64Z M88 43 V68", "#2f3b52", <>
    <path d="M24 52 V72 Q50 88 76 72 V52 L50 64Z" fill="#3f5075" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" /><path d="M50 18 L95 40 L50 62 L5 40Z" fill="#2f3b52" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M50 18 L95 40" stroke="#6b7fa8" strokeWidth="1.6" /><circle cx="50" cy="40" r="3.4" fill="#f2c14e" /><path d="M50 40 L88 43 V68" fill="none" stroke="#f2c14e" strokeWidth="2.4" strokeLinecap="round" /><path d="M85 68 h6 l1 8 h-8Z" fill="#f2c14e" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" /></>),
  "st-grad-owl": sticker("M24 24 Q24 18 30 20 L50 28 L70 20 Q76 18 76 24 V66 Q76 92 50 92 Q24 92 24 66Z M50 4 L90 18 L50 32 L10 18Z", "#a97c50", <>
    <ellipse cx="50" cy="68" rx="17" ry="20" fill="#f1d6b0" /><circle cx="38" cy="46" r="11" fill="#fff" stroke={INK} strokeWidth="1.4" /><circle cx="62" cy="46" r="11" fill="#fff" stroke={INK} strokeWidth="1.4" />
    <circle cx="38" cy="46" r="5" fill={INK} /><circle cx="62" cy="46" r="5" fill={INK} /><circle cx="36.4" cy="44.4" r="1.6" fill="#fff" /><circle cx="60.4" cy="44.4" r="1.6" fill="#fff" />
    <path d="M45 54 H55 L50 64Z" fill="#f59a2a" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" /><path d="M42 72 l4 4 l4 -4 M50 80 l4 4 l4 -4 M38 82 l4 4 l4 -4" fill="none" stroke="#c98b57" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M50 4 L90 18 L50 32 L10 18Z" fill="#2f3b52" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" /><path d="M84 20 V34" stroke="#f2c14e" strokeWidth="2.4" strokeLinecap="round" /><circle cx="84" cy="36" r="3.2" fill="#f2c14e" /></>),

  "st-fam-home": sticker("M8 50 L50 14 L92 50 V90 H8Z M2 52 L50 10 L98 52 L90 54 L50 20 L10 54Z", "#f2d3a8", <>
    <path d="M2 52 L50 10 L98 52 L90 54 L50 20 L10 54Z" fill="#c4573c" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" /><rect x="42" y="62" width="16" height="28" fill="#7a4a2a" stroke={INK} strokeWidth="1.4" /><circle cx="54" cy="77" r="1.4" fill="#f2c14e" />
    <rect x="16" y="56" width="18" height="16" fill="#bfe6f5" stroke={INK} strokeWidth="1.4" /><rect x="66" y="56" width="18" height="16" fill="#bfe6f5" stroke={INK} strokeWidth="1.4" /><path d="M25 56 V72 M16 64 H34 M75 56 V72 M66 64 H84" stroke={INK} strokeWidth="1" />
    {heart(43, 24, 0.14, "#e5566e")}<path d="M10 90 Q25 84 40 90 M60 90 Q75 84 92 90" stroke="#6fa14b" strokeWidth="3" fill="none" strokeLinecap="round" /></>),
  "st-fam-braai": sticker("M16 54 A34 34 0 0 1 84 54Z M16 54 H84 Q84 80 50 84 Q16 80 16 54Z M34 82 L26 97 H33 L41 84Z M66 82 L74 97 H67 L59 84Z", "#454551", <>
    <path d="M16 54 H84 Q84 80 50 84 Q16 80 16 54Z" fill="#c4573c" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" /><rect x="44" y="14" width="12" height="7" rx="3" fill="#f2c14e" stroke={INK} strokeWidth="1.2" />
    <path d="M24 44 Q36 30 50 28" stroke="#7d7d8c" strokeWidth="2.4" fill="none" strokeLinecap="round" /><circle cx="36" cy="40" r="2.2" fill="#7d7d8c" /><circle cx="50" cy="35" r="2.2" fill="#7d7d8c" /><circle cx="64" cy="40" r="2.2" fill="#7d7d8c" />
    <path d="M84 50 H95" stroke={INK} strokeWidth="3.6" strokeLinecap="round" /><path d="M30 8 Q26 3 30 -1 M50 6 Q46 1 50 -3" stroke="#b9b9c4" strokeWidth="2.2" fill="none" strokeLinecap="round" /></>),

  "st-trv-suitcase": sticker("M38 30 V20 Q38 14 44 14 H56 Q62 14 62 20 V30 M12 30 H88 V86 H12Z", "#e8704a", <>
    <path d="M38 30 V20 Q38 14 44 14 H56 Q62 14 62 20 V30" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <rect x="12" y="30" width="76" height="56" rx="7" fill="#e8704a" stroke={INK} strokeWidth="1.8" /><rect x="24" y="30" width="8" height="56" fill="#c4573c" /><rect x="68" y="30" width="8" height="56" fill="#c4573c" />
    <circle cx="50" cy="58" r="9" fill="#fff" stroke={INK} strokeWidth="1.4" /><path d="M50 51 L52.4 56 L57.6 56.6 L53.8 60 L54.8 65 L50 62.6 L45.2 65 L46.2 60 L42.4 56.6 L47.6 56Z" fill="#f2c14e" stroke={INK} strokeWidth=".8" strokeLinejoin="round" />
    <rect x="18" y="44" width="10" height="5" rx="1.5" fill="#f2c14e" stroke={INK} strokeWidth="1" /><rect x="72" y="44" width="10" height="5" rx="1.5" fill="#f2c14e" stroke={INK} strokeWidth="1" /></>),
  "st-trv-plane": sticker("M50 6 Q56 6 56 16 V36 L92 56 V67 L56 55 V76 L68 86 V93 L50 89 L32 93 V86 L44 76 V55 L8 67 V56 L44 36 V16 Q44 6 50 6Z", "#f4f7fa", <>
    <path d="M44 36 L8 56 V67 L44 55Z M56 36 L92 56 V67 L56 55Z" fill="#3b7bd6" opacity=".9" /><path d="M44 76 L32 86 V93 L50 89 L68 93 V86 L56 76Z" fill="#3b7bd6" opacity=".9" />
    <path d="M50 6 Q56 6 56 16 V36 L56 76 L50 89 L44 76 V36 V16 Q44 6 50 6Z" fill="#f4f7fa" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" /><path d="M50 12 Q53 12 53 18 H47 Q47 12 50 12Z" fill="#6aa9e8" /><circle cx="50" cy="28" r="2" fill="#6aa9e8" /><circle cx="50" cy="38" r="2" fill="#6aa9e8" /><circle cx="50" cy="48" r="2" fill="#6aa9e8" /></>),

  "st-frd-pizza": sticker("M6 26 Q50 4 94 26 L50 96Z", "#f2b84b", <>
    <path d="M15 35 Q50 18 85 35 L50 86Z" fill="#ffd96a" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" /><circle cx="38" cy="44" r="6.5" fill="#d94a3d" stroke={INK} strokeWidth="1.3" /><circle cx="62" cy="46" r="6.5" fill="#d94a3d" stroke={INK} strokeWidth="1.3" /><circle cx="50" cy="64" r="6" fill="#d94a3d" stroke={INK} strokeWidth="1.3" />
    <path d="M48 50 q4 -6 8 0 q-4 5 -8 0Z M30 54 q4 -5 7 0 q-4 4 -7 0Z" fill="#6fa14b" stroke={INK} strokeWidth="1" /><path d="M12 28 Q50 8 88 28" fill="none" stroke="#fff2c8" strokeWidth="2.4" strokeLinecap="round" opacity=".8" /></>),
  "st-frd-cheers": sticker("M10 34 H46 V86 H10Z M50 28 H86 V80 H50Z", "#f2b13a", <>
    <path d="M46 46 H56 Q62 46 62 54 V64 Q62 72 54 72 H46" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" /><path d="M10 52 H46" stroke="#fff" strokeWidth="0" />
    <path d="M10 34 Q12 20 22 24 Q27 14 36 22 Q46 18 46 34Z" fill="#fff" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M86 40 H94 Q99 40 99 48 V58 Q99 66 92 66 H86" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M50 28 Q52 14 62 18 Q67 8 76 16 Q86 12 86 28Z" fill="#fff" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" /><path d="M18 46 V76 M28 46 V76 M58 40 V70 M68 40 V70" stroke="#fff3c8" strokeWidth="2.4" strokeLinecap="round" opacity=".8" /></>),

  "st-mrl-butterfly": sticker("M50 48 Q22 6 8 24 Q2 40 28 52Z M50 48 Q78 6 92 24 Q98 40 72 52Z M50 52 Q24 56 22 76 Q28 90 50 62Z M50 52 Q76 56 78 76 Q72 90 50 62Z", "#8fb8de", <>
    <path d="M50 52 Q24 56 22 76 Q28 90 50 62Z M50 52 Q76 56 78 76 Q72 90 50 62Z" fill="#f4c26b" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" /><circle cx="26" cy="26" r="5" fill="#fff" opacity=".85" /><circle cx="74" cy="26" r="5" fill="#fff" opacity=".85" /><circle cx="30" cy="70" r="3" fill="#fff" opacity=".85" /><circle cx="70" cy="70" r="3" fill="#fff" opacity=".85" />
    <rect x="47" y="30" width="6" height="46" rx="3" fill={INK} /><path d="M48 32 Q42 20 36 16 M52 32 Q58 20 64 16" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" /></>),
  "st-mrl-candle": sticker("M36 46 H64 V88 Q64 92 60 92 H40 Q36 92 36 88Z M24 88 H76 V95 H24Z M50 8 Q62 24 58 34 Q55 40 50 40 Q45 40 42 34 Q38 24 50 8Z", "#fff3d6", <>
    <rect x="24" y="88" width="52" height="7" rx="3.5" fill="#c9a57c" stroke={INK} strokeWidth="1.4" /><path d="M36 58 Q42 66 44 58 V50 H36Z" fill="#fff" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
    <path d="M50 8 Q62 24 58 34 Q55 40 50 40 Q45 40 42 34 Q38 24 50 8Z" fill="#ffb347" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" /><path d="M50 22 Q56 30 53 35 Q50 38 47 35 Q45 30 50 22Z" fill="#ffe27a" /><rect x="48.4" y="38" width="3.2" height="9" fill={INK} /></>),

  "st-mem-polaroid": sticker("M16 10 H84 V90 H16Z", "#fff", <>
    <rect x="16" y="10" width="68" height="80" rx="3" fill="#fff" stroke={INK} strokeWidth="1.8" /><rect x="23" y="17" width="54" height="52" fill="#bfe6f5" stroke={INK} strokeWidth="1.4" /><circle cx="62" cy="29" r="6" fill="#f2c14e" stroke={INK} strokeWidth="1.2" />
    <path d="M23 69 L40 44 L52 58 L62 46 L77 69Z" fill="#6fa14b" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" /><path d="M23 69 L33 54 L44 69Z" fill="#8fc062" />{heart(40, 76, 0.16, "#e5566e")}<rect x="38" y="4" width="24" height="9" fill="#f2c14e" opacity=".9" stroke={INK} strokeWidth="1" /></>),
  "st-mem-camera": sticker("M32 32 L38 20 H62 L68 32Z M8 30 H92 V84 H8Z", "#d9534f", <>
    <rect x="8" y="30" width="84" height="54" rx="9" fill="#d9534f" stroke={INK} strokeWidth="1.8" /><path d="M32 32 L38 20 H62 L68 32Z" fill="#b9413d" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" /><rect x="8" y="42" width="84" height="8" fill="#f4f1ea" opacity=".92" />
    <circle cx="50" cy="60" r="19" fill="#cfd6dd" stroke={INK} strokeWidth="1.8" /><circle cx="50" cy="60" r="12" fill="#3a4a63" stroke={INK} strokeWidth="1.4" /><circle cx="45" cy="55" r="3.4" fill="#bfe6f5" /><circle cx="80" cy="38" r="3.6" fill="#f2c14e" stroke={INK} strokeWidth="1" /><rect x="14" y="36" width="14" height="4" rx="2" fill="#fff" opacity=".8" /></>),
};
