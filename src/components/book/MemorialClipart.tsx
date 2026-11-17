import type { ReactNode } from "react";
import type { MemorialClipartId } from "@/lib/book/studio";
import { ACC, HEART, PAPER } from "./ThemeClipart";

/**
 * More original memorial and remembrance clip art, drawn on a 100x100 canvas in the same two-tone style as the
 * other theme pieces: main shapes use the item colour, lighter shapes use the second colour, cut-outs use paper.
 * Kept gentle and not tied to one faith or tradition.
 */
const rad = (deg: number) => (deg * Math.PI) / 180;
const star = (x: number, y: number, ro: number, ri: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = rad(-90 + 36 * i);
    const r = i % 2 === 0 ? ro : ri;
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
const spark = (x: number, y: number, r: number) =>
  `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`;

/** One wing, drawn for the left side from fanned feathers; the right side is its mirror image. */
const WING = [
  [214, 21], [199, 25], [184, 25], [169, 21], [154, 16],
].map(([deg, len], i) => {
  const a = rad(deg!);
  const cx = 44 + Math.cos(a) * (len! - 3);
  const cy = 54 + Math.sin(a) * (len! - 3);
  return <ellipse key={i} cx={cx.toFixed(1)} cy={cy.toFixed(1)} rx={len} ry="7.5" transform={`rotate(${deg} ${cx.toFixed(1)} ${cy.toFixed(1)})`} fill={i % 2 === 0 ? "currentColor" : ACC} />;
});
const sprigLeaves = [82, 68, 54, 40, 26].flatMap((y, i) => [
  <ellipse key={`l${i}`} cx="40" cy={y - 4} rx="11" ry="4" transform={`rotate(-35 40 ${y - 4})`} />,
  <ellipse key={`r${i}`} cx="60" cy={y - 4} rx="11" ry="4" transform={`rotate(35 60 ${y - 4})`} fill={ACC} />,
]);

export const memorialArt: Record<MemorialClipartId, ReactNode> = {
  "mrl-lily": <><path d="M50 60 Q54 80 48 98" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" /><path d="M50 84 Q74 74 84 56 Q76 90 50 92Z" fill={ACC} /><path d="M49 88 Q28 82 18 68 Q26 94 48 96Z" fill={ACC} opacity=".75" /><path d="M16 20 Q42 24 50 62 Q20 54 16 20Z" fill={ACC} /><path d="M84 20 Q58 24 50 62 Q80 54 84 20Z" fill={ACC} /><path d="M50 6 Q66 34 50 62 Q34 34 50 6Z" /><path d="M50 60 V36 M50 60 L41 40 M50 60 L59 40" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" /><circle cx="50" cy="34" r="2.4" fill={PAPER} /><circle cx="41" cy="38" r="2.4" fill={PAPER} /><circle cx="59" cy="38" r="2.4" fill={PAPER} /></>,

  "mrl-lantern": <><path d="M36 24 Q36 6 50 6 Q64 6 64 24" fill="none" stroke={ACC} strokeWidth="3.6" strokeLinecap="round" /><rect x="32" y="22" width="36" height="7" rx="3" /><rect x="30" y="28" width="40" height="50" rx="6" /><rect x="37" y="35" width="26" height="36" rx="3" fill={PAPER} /><path d="M50 40 Q58 50 56 58 Q50 64 44 58 Q42 50 50 40Z" fill={ACC} /><rect x="27" y="76" width="46" height="9" rx="3" fill={ACC} /><circle cx="50" cy="94" r="3" /></>,

  "mrl-wings": <g transform="translate(8 12) scale(.84)"><ellipse cx="50" cy="26" rx="12" ry="4.5" fill="none" stroke={ACC} strokeWidth="3.6" /><g>{WING}</g><g transform="translate(100 0) scale(-1 1)">{WING}</g><g transform="translate(35.5 40) scale(.29)"><path d={HEART} fill={ACC} /></g></g>,

  "mrl-tree": <><circle cx="50" cy="32" r="23" /><circle cx="28" cy="44" r="14" fill={ACC} /><circle cx="72" cy="44" r="14" fill={ACC} /><path d="M45 54 L43 84 H57 L55 54Z" /><path d="M50 58 V34 M50 48 L38 36 M50 48 L62 36" fill="none" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round" /><path d="M44 84 Q34 92 22 92 M50 84 V96 M56 84 Q66 92 78 92" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" /></>,

  "mrl-winged-heart": <><g transform="translate(19 14) scale(.62)"><path d={HEART} /></g><path d="M26 52 Q8 48 4 30 Q18 34 28 44Z" fill={ACC} /><path d="M25 60 Q6 62 2 46 Q16 48 27 54Z" fill={ACC} opacity=".8" /><path d="M27 68 Q12 74 6 62 Q18 62 29 64Z" fill={ACC} opacity=".6" /><g transform="translate(100 0) scale(-1 1)"><path d="M26 52 Q8 48 4 30 Q18 34 28 44Z" fill={ACC} /><path d="M25 60 Q6 62 2 46 Q16 48 27 54Z" fill={ACC} opacity=".8" /><path d="M27 68 Q12 74 6 62 Q18 62 29 64Z" fill={ACC} opacity=".6" /></g></>,

  "mrl-star": <><polygon points={star(50, 52, 42, 18)} /><polygon points={star(50, 52, 26, 11)} fill={ACC} /><circle cx="50" cy="52" r="5" fill={PAPER} /><path d={spark(86, 14, 9)} fill={ACC} /><path d={spark(12, 20, 6)} fill={ACC} /><path d={spark(14, 88, 7)} fill={ACC} /></>,

  "mrl-feather": <><path d="M78 8 C34 14 18 48 20 90 C30 72 40 64 58 56 C82 46 90 28 78 8Z" /><path d="M58 56 C82 46 90 28 78 8 C86 32 76 46 58 56Z" fill={ACC} /><path d="M24 90 C40 56 62 34 78 12" fill="none" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round" /><path d="M36 66 L28 60 M46 54 L40 46 M56 44 L54 34 M64 36 L68 28 M44 66 L50 70 M54 56 L62 58" fill="none" stroke={PAPER} strokeWidth="1.6" strokeLinecap="round" /></>,

  "mrl-bench": <><rect x="15" y="20" width="7" height="42" rx="3" /><rect x="78" y="20" width="7" height="42" rx="3" /><rect x="10" y="22" width="80" height="9" rx="3" fill={ACC} /><rect x="10" y="35" width="80" height="9" rx="3" fill={ACC} /><rect x="6" y="52" width="88" height="10" rx="3" /><rect x="14" y="62" width="7" height="28" rx="2" /><rect x="79" y="62" width="7" height="28" rx="2" /><rect x="2" y="90" width="96" height="5" rx="2.5" fill={ACC} /><rect x="42" y="25" width="16" height="4" rx="2" fill={PAPER} /></>,

  "mrl-sprig": <><path d="M50 96 V8" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />{sprigLeaves}<ellipse cx="50" cy="10" rx="4.4" ry="9" fill={ACC} /></>,

  "mrl-cloud-sun": <><circle cx="62" cy="40" r="17" fill={ACC} /><path d="M62 12 V4 M86 22 L92 16 M93 40 H98 M38 22 L32 16" fill="none" stroke={ACC} strokeWidth="3.6" strokeLinecap="round" /><path d="M24 88 Q8 88 8 74 Q8 60 24 60 Q26 46 42 46 Q54 46 58 56 Q62 54 68 54 Q84 54 84 70 Q84 88 68 88Z" /><path d="M24 76 Q36 82 48 76" fill="none" stroke={PAPER} strokeWidth="2.2" strokeLinecap="round" opacity=".7" /></>,
};
