import type { ReactNode } from "react";
import type { StyleClipartId } from "@/lib/book/studio";

/**
 * Clean line art for the book themes, drawn in the item colour only (so the colour control works on it).
 * Every piece is open outlines, no fills, round joins.
 */
const L = { fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const BELL = "M50 22 C36 22 32 38 30 52 L26 64 H74 L70 52 C68 38 64 22 50 22Z";
const HEART = "M50 86 C14 60 14 28 34 24 C42 22 48 26 50 32 C52 26 58 22 66 24 C86 28 86 60 50 86Z";

export const styleLineArt: Partial<Record<StyleClipartId, ReactNode>> = {
  "line-wed-bells": <g {...L}><g transform="translate(34 20) rotate(18) scale(.62) translate(-50 -22)"><path d={BELL} /><circle cx="50" cy="72" r="6" /><path d="M32 54 H68" /></g><g transform="translate(66 20) rotate(-18) scale(.62) translate(-50 -22)"><path d={BELL} /><circle cx="50" cy="72" r="6" /><path d="M32 54 H68" /></g><path d="M50 14 C42 4 30 8 40 16 Z M50 14 C58 4 70 8 60 16 Z" /><path d="M46 22 L40 34 M54 22 L60 34" /></g>,
  "line-baby-pram": <g {...L}><path d="M10 54 H90 Q88 82 62 82 H38 Q12 82 10 54Z" /><path d="M10 54 A36 36 0 0 1 54 20 V54" /><path d="M22 42 Q20 48 18 54 M36 28 Q34 42 32 54" /><path d="M90 54 L95 24 H82" /><circle cx="30" cy="88" r="8" /><circle cx="70" cy="88" r="8" /><g transform="translate(39 56) scale(.22)"><path d={HEART} /></g></g>,
  "line-bday-hat": <g {...L}><path d="M50 12 L80 84 H20Z" /><rect x="16" y="84" width="68" height="7" rx="3.5" /><circle cx="50" cy="10" r="6" /><path d="M41 34 H59 M36 50 H64 M31 64 H69" /><circle cx="46" cy="24" r="1.4" /><circle cx="54" cy="42" r="1.4" /><circle cx="44" cy="58" r="1.4" /><circle cx="58" cy="72" r="1.4" /></g>,
  "line-grad-trophy": <g {...L}><path d="M28 12 H72 V36 Q72 60 50 64 Q28 60 28 36Z" /><path d="M28 20 H15 Q13 42 32 48 M72 20 H85 Q87 42 68 48" /><path d="M50 64 V78 M32 78 H68 V86 H32Z M24 86 H76 V94 H24Z" /><path d="M50 26 L53.5 34 L62 35 L55.5 40.5 L57.5 49 L50 44.5 L42.5 49 L44.5 40.5 L38 35 L46.5 34Z" /></g>,
  "line-fam-basket": <g {...L}><path d="M26 46 Q26 12 50 12 Q74 12 74 46" /><path d="M12 48 H88 L80 92 H20Z" /><path d="M16 60 H84 M18 72 H82 M19 83 H81" /><path d="M8 50 L16 34 H84 L92 50" /><path d="M30 38 V44 M44 38 V44 M58 38 V44 M72 38 V44" /></g>,
  "line-trv-camera": <g {...L}><path d="M32 32 L38 20 H62 L68 32" /><rect x="8" y="30" width="84" height="54" rx="9" /><circle cx="50" cy="57" r="19" /><circle cx="50" cy="57" r="11" /><circle cx="80" cy="42" r="3" /><path d="M14 40 H26" /><path d="M44 52 Q47 48 52 48" /></g>,
  "line-frd-chat": <g {...L}><path d="M10 14 H62 Q68 14 68 20 V46 Q68 52 62 52 H34 L20 64 V52 H16 Q10 52 10 46Z" /><path d="M38 58 H84 Q90 58 90 64 V80 Q90 86 84 86 H80 V94 L68 86 H44 Q38 86 38 80 V64 Q38 58 38 58Z" /><circle cx="26" cy="33" r="1.8" /><circle cx="39" cy="33" r="1.8" /><circle cx="52" cy="33" r="1.8" /><path d="M48 72 H78" /></g>,
  "line-mrl-star": <g {...L}><path d="M50 8 L61.5 36 L92 38.5 L68.5 58 L76 88 L50 72 L24 88 L31.5 58 L8 38.5 L38.5 36Z" /><path d="M50 26 L56 40 L71 41 L59.5 50.5 L63.5 65 L50 57 L36.5 65 L40.5 50.5 L29 41 L44 40Z" /></g>,
  "line-mem-journal": <g {...L}><rect x="20" y="8" width="62" height="84" rx="5" /><path d="M30 8 V92" /><path d="M66 8 V92" /><rect x="38" y="22" width="24" height="22" rx="2" /><path d="M42 30 H58 M42 37 H54" /><path d="M46 92 V99 L50 95 L54 99 V92" /><g transform="translate(40 56) scale(.22)"><path d={HEART} /></g></g>,
};
