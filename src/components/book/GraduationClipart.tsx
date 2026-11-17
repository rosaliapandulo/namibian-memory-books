import type { ReactNode } from "react";
import type { GraduationClipartId } from "@/lib/book/studio";
import { ACC, PAPER } from "./ThemeClipart";

/**
 * More original graduation and achievement clip art, drawn on a 100x100 canvas in the same two-tone style as the
 * other theme pieces: main shapes use the item colour, lighter shapes use the second colour, cut-outs use paper.
 */
const rad = (deg: number) => (deg * Math.PI) / 180;
/** A four-point sparkle centred on (x, y). */
const spark = (x: number, y: number, r: number) =>
  `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`;
/** A five-point star polygon centred on (x, y). */
const star = (x: number, y: number, ro: number, ri: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = rad(-90 + 36 * i);
    const r = i % 2 === 0 ? ro : ri;
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

/** Leaves along a curved branch (a quadratic curve from the bottom to the upper left); mirrored for the right-hand branch. */
const branch = (mirror: boolean) => {
  const [p0, c, p2] = [[50, 90], [4, 72], [18, 22]] as const;
  const pt = (t: number) => ({
    x: (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p2[0],
    y: (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p2[1],
    a: Math.atan2(2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p2[1] - c[1]), 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p2[0] - c[0])),
  });
  return [0.12, 0.3, 0.48, 0.66, 0.84].flatMap((t, i) =>
    [-1, 1].map((side) => {
      const { x, y, a } = pt(t);
      const lean = a + side * rad(52);
      // The leaf centre sits half a leaf along its own direction from the stem.
      const cx = x + Math.cos(lean) * 7;
      const cy = y + Math.sin(lean) * 7;
      const deg = (lean * 180) / Math.PI;
      return <ellipse key={`${i}${side}`} cx={(mirror ? 100 - cx : cx).toFixed(1)} cy={cy.toFixed(1)} rx="9" ry="3.4" transform={`rotate(${(mirror ? 180 - deg : deg).toFixed(1)} ${(mirror ? 100 - cx : cx).toFixed(1)} ${cy.toFixed(1)})`} fill={side === 1 ? "currentColor" : ACC} />;
    }),
  );
};

const CAP = (
  <>
    <path d="M50 24 L92 42 L50 60 L8 42Z" />
    <path d="M25 52 V68 Q50 82 75 68 V52 L50 63Z" fill={ACC} />
    <path d="M86 45 V68" fill="none" stroke="currentColor" strokeWidth="3" />
    <circle cx="86" cy="71" r="4" fill={ACC} />
  </>
);

export const graduationArt: Record<GraduationClipartId, ReactNode> = {
  "grad-gown": <><path d="M36 8 H64 L76 26 L94 78 L80 86 L71 58 V94 H29 V58 L20 86 L6 78 L24 26Z" /><path d="M36 8 H46 L44 94 H30Z" fill={ACC} /><path d="M64 8 H54 L56 94 H70Z" fill={ACC} /><path d="M34 24 H44 M33 40 H44 M32 56 H44 M56 24 H66 M56 40 H67 M56 56 H68" fill="none" stroke={PAPER} strokeWidth="2.2" strokeLinecap="round" /></>,

  "grad-trophy": <><path d="M28 10 H72 V36 Q72 60 50 64 Q28 60 28 36Z" /><path d="M28 20 H15 Q13 42 32 48 M72 20 H85 Q87 42 68 48" fill="none" stroke={ACC} strokeWidth="5.5" strokeLinecap="round" /><rect x="44" y="62" width="12" height="16" fill={ACC} /><rect x="32" y="78" width="36" height="8" rx="2" /><rect x="24" y="86" width="52" height="9" rx="2" fill={ACC} /><polygon points={star(50, 34, 12, 5)} fill={PAPER} /></>,

  "grad-owl": <><path d="M24 24 Q24 18 30 20 L50 28 L70 20 Q76 18 76 24 V66 Q76 92 50 92 Q24 92 24 66Z" /><ellipse cx="50" cy="68" rx="17" ry="20" fill={ACC} opacity=".75" /><circle cx="38" cy="46" r="11" fill={PAPER} /><circle cx="62" cy="46" r="11" fill={PAPER} /><circle cx="38" cy="46" r="5" /><circle cx="62" cy="46" r="5" /><path d="M45 54 H55 L50 64Z" fill={ACC} /><path d="M42 72 l4 4 l4 -4 M50 80 l4 4 l4 -4 M38 82 l4 4 l4 -4" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" /><path d="M50 4 L90 18 L50 32 L10 18Z" fill={ACC} /><path d="M84 20 V34" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /><circle cx="84" cy="36" r="3.4" /></>,

  "grad-laurel": <><path d="M50 92 Q4 74 18 22 M50 92 Q96 74 82 22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />{branch(false)}{branch(true)}<path d="M50 90 L40 82 V96Z M50 90 L60 82 V96Z" fill={ACC} /><circle cx="50" cy="90" r="3.6" /></>,

  "grad-rosette": <><path d="M36 54 L24 96 L38 88 L46 98 L52 62Z" fill={ACC} /><path d="M64 54 L76 96 L62 88 L54 98 L48 62Z" /><g>{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(50 + 27 * Math.cos(rad((360 / 14) * i))).toFixed(1)} cy={(38 + 27 * Math.sin(rad((360 / 14) * i))).toFixed(1)} r="8" />)}</g><circle cx="50" cy="38" r="25" fill={ACC} /><circle cx="50" cy="38" r="17" /><polygon points={star(50, 38, 11, 4.6)} fill={PAPER} /></>,

  "grad-pencil": <g transform="rotate(40 50 50)"><rect x="39" y="22" width="22" height="46" /><rect x="39" y="12" width="22" height="12" rx="3" fill={ACC} /><rect x="39" y="4" width="22" height="10" rx="4" /><path d="M39 68 H61 L50 96Z" fill={ACC} /><path d="M46 86 L50 96 L54 86Z" /><path d="M46 28 V62 M54 28 V62" fill="none" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round" /><path d="M39 18 H61" fill="none" stroke={PAPER} strokeWidth="2" /></g>,

  "grad-globe": <><path d="M14 50 Q18 86 50 84 Q82 86 86 50" fill="none" stroke={ACC} strokeWidth="4.5" strokeLinecap="round" /><circle cx="50" cy="42" r="30" /><path d="M34 32 Q44 24 52 32 Q46 42 36 44Z M54 46 Q66 42 70 54 Q64 68 56 62Z M38 54 Q46 56 44 68 Q36 64 38 54Z" fill={ACC} /><path d="M20 42 H80 M50 12 Q34 42 50 72 Q66 42 50 12Z" fill="none" stroke={PAPER} strokeWidth="1.6" /><rect x="46" y="82" width="8" height="8" /><rect x="30" y="88" width="40" height="7" rx="3" fill={ACC} /></>,

  "grad-bulb": <><path d="M50 12 C70 12 78 28 74 42 C72 52 62 56 62 68 H38 C38 56 28 52 26 42 C22 28 30 12 50 12Z" /><rect x="37" y="70" width="26" height="6" rx="2" fill={ACC} /><rect x="39" y="78" width="22" height="6" rx="2" fill={ACC} /><path d="M44 86 H56 Q54 94 50 94 Q46 94 44 86Z" /><path d="M41 44 L45.5 32 L50 44 L54.5 32 L59 44" fill="none" stroke={PAPER} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 20 L21 26 M86 20 L79 26 M6 46 H15 M85 46 H94 M50 2 V6" fill="none" stroke={ACC} strokeWidth="3.6" strokeLinecap="round" /></>,

  "grad-podium": <><rect x="34" y="42" width="32" height="52" /><rect x="5" y="58" width="29" height="36" fill={ACC} /><rect x="66" y="66" width="29" height="28" fill={ACC} opacity=".75" /><polygon points={star(50, 24, 13, 5.4)} fill={ACC} /><path d="M50 54 V78 M19 72 V86 M27 72 V86 M72 78 V88 M80 78 V88 M88 78 V88" fill="none" stroke={PAPER} strokeWidth="3.4" strokeLinecap="round" /></>,

  "grad-caps": <><g transform="translate(28 36) rotate(-22) scale(.5) translate(-50 -50)">{CAP}</g><g transform="translate(70 28) rotate(16) scale(.44) translate(-50 -50)" fill={ACC}>{CAP}</g><g transform="translate(50 72) rotate(-6) scale(.56) translate(-50 -50)">{CAP}</g><path d={spark(86, 58, 7)} fill={ACC} /><path d={spark(10, 68, 6)} fill={ACC} /><path d={spark(50, 10, 5)} fill={ACC} /></>,
};
