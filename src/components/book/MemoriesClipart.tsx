import type { ReactNode } from "react";
import type { MemoriesClipartId } from "@/lib/book/studio";
import { ACC, HEART, PAPER } from "./ThemeClipart";

/**
 * More original keepsake and scrapbook clip art for general memory books, drawn on a 100x100 canvas in the same
 * two-tone style as the other theme pieces: main shapes use the item colour, lighter shapes use the second colour,
 * cut-outs use paper.
 */
/** A strip of washi tape with torn ends, 24 units tall, centred on y = 50. */
const TAPE = "M6 38 L3 41 L6 44 L3 47 L6 50 L3 53 L6 56 L3 59 L6 62 H94 L97 59 L94 56 L97 53 L94 50 L97 47 L94 44 L97 41 L94 38Z";
const tapeDots = [20, 32, 44, 56, 68, 80].map((x) => <circle key={x} cx={x} cy="50" r="2.4" fill={PAPER} />);
const calendarDays = [42, 56, 70].flatMap((y, row) =>
  [22, 38, 54, 70].map((x, col) => <rect key={`${row}${col}`} x={x} y={y} width="10" height="8" rx="2" fill={row === 1 && col === 2 ? ACC : PAPER} opacity={row === 1 && col === 2 ? 1 : 0.9} />),
);

export const memoriesArt: Record<MemoriesClipartId, ReactNode> = {
  "mem-album": <><rect x="14" y="8" width="72" height="84" rx="5" /><rect x="14" y="8" width="11" height="84" rx="4" fill={ACC} /><circle cx="19.5" cy="22" r="2.4" fill={PAPER} /><circle cx="19.5" cy="50" r="2.4" fill={PAPER} /><circle cx="19.5" cy="78" r="2.4" fill={PAPER} /><rect x="34" y="20" width="42" height="38" rx="2" fill={PAPER} /><path d="M34 58 L46 40 L54 50 L62 38 L76 58Z" fill={ACC} /><circle cx="66" cy="29" r="4" /><path d="M38 70 H72 M44 79 H66" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" /></>,

  "mem-postcard": <><rect x="6" y="20" width="88" height="60" rx="4" /><rect x="12" y="26" width="38" height="48" rx="2" fill={PAPER} /><path d="M12 74 L24 52 L32 62 L40 48 L50 74Z" fill={ACC} /><circle cx="38" cy="36" r="4.5" fill={ACC} /><path d="M56 30 V70" fill="none" stroke={PAPER} strokeWidth="1.8" strokeDasharray="3 3" /><rect x="70" y="27" width="18" height="21" rx="2" fill={ACC} /><rect x="73.5" y="30.5" width="11" height="14" fill="none" stroke={PAPER} strokeWidth="1.6" /><path d="M62 58 H88 M62 66 H82" fill="none" stroke={PAPER} strokeWidth="2.6" strokeLinecap="round" /></>,

  "mem-watch": <><rect x="43" y="2" width="14" height="9" rx="3" fill={ACC} /><circle cx="50" cy="19" r="7" fill="none" stroke="currentColor" strokeWidth="3.2" /><circle cx="50" cy="58" r="36" /><circle cx="50" cy="58" r="30" fill={PAPER} /><circle cx="50" cy="58" r="33" fill="none" stroke={ACC} strokeWidth="2" /><path d="M50 33 V38 M50 78 V83 M25 58 H30 M70 58 H75" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><path d="M50 58 V42 M50 58 L62 65" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /><circle cx="50" cy="58" r="3.6" fill={ACC} /></>,

  "mem-locket": <><path d="M22 4 Q32 28 50 38 Q68 28 78 4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><g transform="translate(10 22) scale(.8)"><path d={HEART} /></g><circle cx="50" cy="37" r="4.5" fill={ACC} /><g transform="translate(22 33.8) scale(.56)"><path d={HEART} fill={PAPER} /></g><g transform="translate(35 47.8) scale(.3)"><path d={HEART} fill={ACC} /></g></>,

  "mem-bottle": <><g transform="translate(5 3) scale(.9) rotate(-28 50 50)"><rect x="43" y="0" width="14" height="9" rx="2" fill={ACC} /><path d="M43 9 H57 V26 L70 40 V84 Q70 94 60 94 H40 Q30 94 30 84 V40 L43 26Z" /><rect x="39" y="46" width="22" height="36" rx="4" fill={PAPER} /><path d="M43 55 H57 M43 63 H57 M43 71 H52" fill="none" stroke={ACC} strokeWidth="2.6" strokeLinecap="round" /></g><path d="M2 96 Q12 90 22 96 T42 96 T62 96 T82 96 T98 96" fill="none" stroke={ACC} strokeWidth="3.2" strokeLinecap="round" /></>,

  "mem-journal": <><rect x="20" y="8" width="62" height="84" rx="5" /><rect x="20" y="8" width="10" height="84" rx="4" fill={ACC} /><rect x="66" y="8" width="5" height="84" fill={ACC} /><rect x="35" y="22" width="26" height="24" rx="2" fill={PAPER} /><path d="M39 30 H57 M39 38 H52" fill="none" stroke={ACC} strokeWidth="2.6" strokeLinecap="round" /><path d="M46 92 V99 L50 95 L54 99 V92Z" fill={ACC} /><g transform="translate(40 56) scale(.22)"><path d={HEART} fill={PAPER} /></g></>,

  "mem-box": <><rect x="10" y="48" width="80" height="42" rx="4" /><path d="M10 48 V38 Q10 14 50 14 Q90 14 90 38 V48Z" fill={ACC} /><path d="M30 16 V90 M70 16 V90" fill="none" stroke={PAPER} strokeWidth="3" /><g transform="translate(39 17) scale(.22)"><path d={HEART} fill={PAPER} /></g><rect x="41" y="42" width="18" height="20" rx="3" fill={PAPER} /><circle cx="50" cy="50" r="3.4" /><path d="M48.5 52 H51.5 L52 58 H48Z" /></>,

  "mem-cassette": <><rect x="6" y="22" width="88" height="56" rx="6" /><rect x="14" y="28" width="72" height="28" rx="3" fill={PAPER} /><rect x="14" y="28" width="72" height="7" fill={ACC} /><circle cx="34" cy="45" r="7" fill="none" stroke="currentColor" strokeWidth="3" /><circle cx="66" cy="45" r="7" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M41 45 H59" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M24 78 L30 62 H70 L76 78Z" fill={ACC} /><circle cx="42" cy="70" r="3" fill={PAPER} /><circle cx="58" cy="70" r="3" fill={PAPER} /></>,

  "mem-calendar": <><rect x="14" y="14" width="72" height="78" rx="5" /><path d="M14 36 V19 Q14 14 19 14 H81 Q86 14 86 19 V36Z" fill={ACC} /><rect x="30" y="6" width="6" height="16" rx="3" /><rect x="64" y="6" width="6" height="16" rx="3" />{calendarDays}</>,

  "mem-tape": <><g transform="rotate(-14 50 50) translate(0 -10)"><path d={TAPE} />{tapeDots}</g><g transform="rotate(12 50 50) translate(0 12)"><path d={TAPE} fill={ACC} />{tapeDots}</g></>,
};
