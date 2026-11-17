import type { ReactNode } from "react";
import type { BirthdayClipartId } from "@/lib/book/studio";
import { ACC, PAPER } from "./ThemeClipart";

/**
 * More original birthday and party clip art, drawn on a 100x100 canvas in the same two-tone style as the
 * other theme pieces: main shapes use the item colour, lighter shapes use the second colour, cut-outs use paper.
 */
const rad = (deg: number) => (deg * Math.PI) / 180;
/** Short and long rays around (50, 50) for a firework burst. */
const rays = (n: number, r1: number, r2: number, r3: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = rad((360 / n) * i - 90);
    const r = i % 2 === 0 ? r3 : r2;
    return `M${(50 + r1 * Math.cos(a)).toFixed(1)} ${(50 + r1 * Math.sin(a)).toFixed(1)} L${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
const dots = (n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = rad((360 / n) * i - 90);
    return <circle key={i} cx={(50 + r * Math.cos(a)).toFixed(1)} cy={(50 + r * Math.sin(a)).toFixed(1)} r="3" fill={ACC} />;
  });

export const birthdayArt: Record<BirthdayClipartId, ReactNode> = {
  "bday-popper": <><path d="M8 94 L24 40 L60 76Z" /><path d="M16 68 L30 80 M20 54 L40 74" fill="none" stroke={PAPER} strokeWidth="2.5" strokeLinecap="round" /><ellipse cx="42" cy="58" rx="20" ry="8" transform="rotate(45 42 58)" fill={ACC} /><path d="M46 52 Q56 32 70 40 T90 28" fill="none" stroke={ACC} strokeWidth="3.2" strokeLinecap="round" /><path d="M52 60 Q72 56 78 70 T94 74" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" /><circle cx="56" cy="16" r="4" /><circle cx="76" cy="14" r="3" fill={ACC} /><circle cx="86" cy="46" r="3.6" /><circle cx="68" cy="26" r="3" fill={ACC} /><circle cx="90" cy="58" r="3" fill={ACC} /></>,

  "bday-blower": <><path d="M8 72 H40" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" /><path d="M40 72 C58 72 66 56 62 42 C58 28 40 28 38 40 C37 48 46 52 50 46" fill="none" stroke={ACC} strokeWidth="7" strokeLinecap="round" /><path d="M54 24 L62 10 M62 28 L76 20 M66 38 L82 36" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /><circle cx="8" cy="72" r="3" fill={PAPER} /><path d="M18 68 V76 M26 68 V76 M34 68 V76" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" /></>,

  "bday-pinata": <><path d="M50 2 V12" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /><polygon points="50,12 58.8,33.9 82.3,35.5 64.3,50.6 70,73.5 50,61 30,73.5 35.7,50.6 17.7,35.5 41.2,33.9" /><polygon points="50,24 54.6,37 68,37.6 57.6,46 61,59 50,51.6 39,59 42.4,46 32,37.6 45.4,37" fill={ACC} /><circle cx="50" cy="44" r="4.5" fill={PAPER} /><path d="M32 74 V92 M42 68 V96 M50 62 V98 M58 68 V96 M68 74 V92" fill="none" stroke={ACC} strokeWidth="3.2" strokeLinecap="round" /></>,

  "bday-crown": <><path d="M12 78 V36 L32 54 L50 24 L68 54 L88 36 V78Z" /><rect x="10" y="64" width="80" height="14" rx="3" fill={ACC} /><circle cx="12" cy="32" r="5" fill={ACC} /><circle cx="50" cy="19" r="6" fill={ACC} /><circle cx="88" cy="32" r="5" fill={ACC} /><circle cx="30" cy="58" r="3" fill={PAPER} /><circle cx="50" cy="48" r="3.4" fill={PAPER} /><circle cx="70" cy="58" r="3" fill={PAPER} /><path d="M18 71 H82" fill="none" stroke={PAPER} strokeWidth="2.2" strokeDasharray="1 6" strokeLinecap="round" /></>,

  "bday-icecream": <><path d="M28 52 L50 98 L72 52Z" /><path d="M30.9 58 L60.5 76 M36.6 70 L54.8 88 M69.1 58 L39.5 76 M63.4 70 L45.2 88" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" /><path d="M24 56 Q18 44 30 40 H70 Q82 44 76 56 Q70 64 62 58 Q56 68 50 58 Q44 68 38 58 Q30 64 24 56Z" fill={ACC} /><circle cx="50" cy="32" r="20" stroke={PAPER} strokeWidth="2.4" /><circle cx="50" cy="9" r="5" fill={ACC} /><path d="M50 4 Q52 0 58 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="42" cy="28" r="2" fill={PAPER} /><circle cx="56" cy="36" r="2" fill={PAPER} /></>,

  "bday-lollipop": <><rect x="46.5" y="56" width="7" height="42" rx="3.5" fill={ACC} /><circle cx="50" cy="34" r="29" /><path d="M50 34 m-3 0 a3 3 0 1 1 6 0 a7 7 0 1 1 -14 0 a11 11 0 1 1 22 0 a15 15 0 1 1 -30 0 a19 19 0 1 1 38 0" fill="none" stroke={PAPER} strokeWidth="3.4" strokeLinecap="round" /><path d="M50 66 L33 58 V74Z M50 66 L67 58 V74Z" fill={ACC} /><circle cx="50" cy="66" r="4" /></>,

  "bday-candles": <><rect x="8" y="88" width="84" height="6" rx="3" /><rect x="14" y="44" width="16" height="44" rx="3" /><rect x="42" y="36" width="16" height="52" rx="3" fill={ACC} /><rect x="70" y="50" width="16" height="38" rx="3" /><path d="M14 58 L30 52 M14 72 L30 66 M14 84 L30 78 M70 64 L86 58 M70 78 L86 72" fill="none" stroke={PAPER} strokeWidth="2.4" /><path d="M42 50 L58 44 M42 64 L58 58 M42 78 L58 72" fill="none" stroke={PAPER} strokeWidth="2.4" /><path d="M22 22 Q30 32 28 39 Q22 44 16 39 Q14 32 22 22Z" fill={ACC} /><path d="M50 14 Q58 24 56 31 Q50 36 44 31 Q42 24 50 14Z" /><path d="M78 28 Q86 38 84 45 Q78 50 72 45 Q70 38 78 28Z" fill={ACC} /></>,

  "bday-card": <><rect x="20" y="10" width="60" height="80" rx="4" /><rect x="27" y="17" width="46" height="66" rx="2" fill={PAPER} /><polygon points="50,40 54.1,50.3 65.2,51.1 56.7,58.2 59.4,68.9 50,63 40.6,68.9 43.3,58.2 34.8,51.1 45.9,50.3" /><path d="M30 20 H42 L36 32Z M44 20 H56 L50 32Z M58 20 H70 L64 32Z" fill={ACC} /><path d="M34 76 H66" fill="none" stroke={ACC} strokeWidth="3" strokeLinecap="round" /></>,

  "bday-slice": <><rect x="4" y="86" width="92" height="6" rx="3" /><path d="M10 84 H92 L10 40Z" /><path d="M10 56 H39.8 L54.7 64 H10Z" fill={ACC} /><path d="M10 40 L92 84" fill="none" stroke={ACC} strokeWidth="7" strokeLinecap="round" /><circle cx="22" cy="30" r="7" fill={ACC} /><path d="M22 24 Q24 16 31 15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /><circle cx="19" cy="75" r="2" fill={PAPER} /><circle cx="30" cy="70" r="2" fill={PAPER} /></>,

  "bday-firework": <><path d={rays(12, 16, 28, 38)} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />{dots(12, 44)}<circle cx="50" cy="50" r="9" fill={ACC} /><circle cx="50" cy="50" r="3.6" fill={PAPER} /></>,
};
