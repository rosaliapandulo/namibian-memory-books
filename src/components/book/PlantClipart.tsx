import type { ReactNode } from "react";
import type { PlantClipartId } from "@/lib/book/studio";

/**
 * Original Namibian plant art on a 100x100 canvas with a transparent background, in three looks:
 * - "st-" colour cartoon stickers (fixed colours, white edge, dark outline),
 * - "wc-plant-" watercolour plants (fixed colours, soft washes; uses the shared filter from WatercolourDefs),
 * - "line-" line art drawn in the item colour, so the colour control still works on them.
 */
const INK = "#3a2a22";
const PAPER = "var(--studio-paper)";
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Spiky rosette: n points of radius r around (cx, cy). */
const star = (cx: number, cy: number, r: number, n: number, inner = 0.45) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI / n) * i - Math.PI / 2;
    const rad = i % 2 ? r * inner : r;
    return `${i ? "L" : "M"}${r1(cx + rad * Math.cos(a))} ${r1(cy + rad * Math.sin(a))}`;
  }).join(" ") + " Z";

/** Pointed succulent leaf growing from (cx, cy), leaning deg degrees from upright. */
const blade = (cx: number, cy: number, deg: number, len: number, w: number) => {
  const a = (deg * Math.PI) / 180;
  const [ux, uy, px, py] = [Math.sin(a), -Math.cos(a), Math.cos(a), Math.sin(a)];
  const p = (along: number, side: number) => `${r1(cx + ux * along + px * side)} ${r1(cy + uy * along + py * side)}`;
  return `M${p(0, -w / 2)} Q${p(len * 0.5, -w * 0.62)} ${p(len, 0)} Q${p(len * 0.5, w * 0.62)} ${p(0, w / 2)} Z`;
};
const blades = (degs: number[], len: number, w: number) => degs.map((d) => blade(50 + d * 0.1, 82, d, len - Math.abs(d) * 0.07, w)).join(" ");

// Shared shapes ------------------------------------------------------------------------------------------
const SAND = "M10 86 Q50 78 90 86 Q50 95 10 86 Z";
const quiverTrunk = "M41 92 Q45 72 44 58 L27 42 L32 37 L46 49 L47 32 L53 32 L54 49 L68 37 L73 42 L56 58 Q55 72 59 92 Z";
const quiverCrown = `${star(28, 35, 13, 9)} ${star(72, 35, 13, 9)} ${star(50, 25, 14, 9)}`;
const welLeft = "M50 62 Q30 50 10 60 Q6 68 12 74 Q18 66 26 66 Q14 76 18 84 Q28 72 38 72 Q30 82 36 88 Q44 76 50 70 Z";
const welRight = "M50 62 Q70 50 90 60 Q94 68 88 74 Q82 66 74 66 Q86 76 82 84 Q72 72 62 72 Q70 82 64 88 Q56 76 50 70 Z";
const welCrown = "M39 63 Q50 52 61 63 Q59 71 50 71 Q41 71 39 63 Z";
const welCones: [number, number][] = [[43, 50], [50, 46], [57, 50]];
const thornTrunk = "M45 92 Q48 74 44 60 L30 47 L34 43 L48 54 L50 44 L54 44 L55 54 L68 43 L72 47 L58 60 Q56 76 60 92 Z";
const thornCanopy = "M8 44 Q10 26 34 22 Q50 14 68 22 Q92 26 92 44 Q78 50 64 46 Q50 52 36 46 Q22 50 8 44 Z";
const aloeBack = blades([-80, -56, -30, 30, 56, 80], 44, 11);
const aloeFront = blades([-11, 11], 30, 10);
const aloeStalk = "M48.6 82 V36 H51.4 V82 Z";
const aloeFlower = "M50 6 Q59 22 56 37 Q50 41 44 37 Q41 22 50 6 Z";
const stoneBig = "M30 80 Q26 56 41 54 Q50 54 50 61 Q50 54 59 54 Q74 56 70 80 Q50 86 30 80 Z";
const stoneLeft = "M10 82 Q8 66 18 65 Q24 65 24 70 Q24 65 30 66 Q36 68 34 82 Q22 86 10 82 Z";
const stoneRight = "M66 83 Q64 68 73 67 Q79 67 79 72 Q79 67 85 68 Q92 70 90 83 Q78 87 66 83 Z";
const stoneClefts = "M50 61 V82 M24 70 V84 M79 72 V85";
const daisy = star(50, 49, 13, 12, 0.55);

type Part = [d: string, fill: string];

/** Sticker look: every part gets a white edge first, then its colour with a dark outline, then the details. */
const sticker = (parts: Part[], details?: ReactNode) => <g transform="translate(7 7) scale(.86)">
  {parts.map(([d], i) => <path key={`w${i}`} d={d} fill="#fff" stroke="#fff" strokeWidth="8" strokeLinejoin="round" />)}
  {parts.map(([d, fill], i) => <path key={i} d={d} fill={fill} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />)}
  {details}
</g>;

/** Watercolour look: a soft ground wash, then each part as a translucent wash that pools darker at its edge. */
const wash = (parts: Part[], details?: ReactNode) => <g filter="url(#nmb-wc)">
  <ellipse cx="50" cy="88" rx="40" ry="7" fill="#d8a765" opacity=".32" /><ellipse cx="40" cy="89" rx="20" ry="3.5" fill="#b9793f" opacity=".22" />
  {parts.map(([d, fill], i) => <path key={i} d={d} fill={fill} fillOpacity=".72" stroke={fill} strokeOpacity=".6" strokeWidth="1.4" strokeLinejoin="round" />)}
  {details}
</g>;

const lineArt = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const mark = { fill: "none", stroke: INK, strokeWidth: 1.2, strokeLinecap: "round" } as const;

export const plantArt: Record<PlantClipartId, ReactNode> = {
  // ---- Colour stickers ----
  "st-quiver-tree": sticker([[quiverTrunk, "#e3bf86"], [quiverCrown, "#6d9c63"]], <>
    <path d="M47 64 l5 3 M52 74 l-5 3 M49 84 l5 2 M36 44 l3 4 M64 44 l-3 4 M50 38 v5" {...mark} opacity=".6" />
    {[[28, 35], [72, 35], [50, 25]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="4.2" fill="#8fbb7c" /><circle cx={x} cy={y} r="2" fill="#f4c93e" stroke={INK} strokeWidth=".8" /></g>)}
  </>),
  "st-welwitschia": sticker([[SAND, "#ecd09a"], [welLeft, "#7fa65c"], [welRight, "#7fa65c"], [welCrown, "#a8683d"]], <>
    <path d="M44 63 Q28 58 14 64 M42 68 Q30 68 21 78 M45 71 Q40 78 37 84 M56 63 Q72 58 86 64 M58 68 Q70 68 79 78 M55 71 Q60 78 63 84" fill="none" stroke="#4f7a3c" strokeWidth="1.2" strokeLinecap="round" />
    {welCones.map(([x, y], i) => <g key={i}><path d={`M${x} ${y + 3} L${50 + (x - 50) * 0.5} 60`} {...mark} /><ellipse cx={x} cy={y} rx="3" ry="4.4" fill="#e2703a" stroke={INK} strokeWidth="1.2" /></g>)}
  </>),
  "st-camelthorn": sticker([[thornTrunk, "#8f5f3f"], [thornCanopy, "#7c9b4e"]], <>
    <path d="M18 38 Q26 28 38 30 M44 26 Q54 20 66 28 M70 34 Q80 32 86 40" fill="none" stroke="#a9c26e" strokeWidth="2.4" strokeLinecap="round" />
    {[[24, 42], [40, 38], [58, 34], [76, 42], [50, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.3" fill="#f4cf4a" stroke={INK} strokeWidth=".8" />)}
    <path d="M50 66 l4 3 M53 78 l-4 3 M51 86 l4 2" {...mark} opacity=".6" />
  </>),
  "st-aloe": sticker([[SAND, "#ecd09a"], [aloeStalk, "#86a455"], [aloeFlower, "#e8553a"], [aloeBack, "#5f9a6e"], [aloeFront, "#74ad7f"]], <>
    <path d="M46 31 l-3 4 M50 32 v5 M54 31 l3 4 M47 23 l-2 3 M53 23 l2 3 M50 15 v3" fill="none" stroke="#f9b45c" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M40 76 L22 68 M43 72 L31 56 M57 72 L69 56 M60 76 L78 68" fill="none" stroke="#3f7350" strokeWidth="1" strokeLinecap="round" opacity=".7" />
  </>),
  "st-lithops": sticker([[SAND, "#ecd09a"], [stoneBig, "#a9c0a0"], [daisy, "#f6cf4a"], [stoneLeft, "#cfae94"], [stoneRight, "#b7a8c7"]], <>
    <path d={stoneClefts} {...mark} strokeWidth="1.6" />
    <circle cx="50" cy="49" r="4" fill="#e79a2b" stroke={INK} strokeWidth="1" />
    {[[36, 66], [40, 74], [62, 68], [58, 76], [16, 74], [29, 76], [72, 77], [85, 76]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.3" fill={INK} opacity=".35" />)}
  </>),

  // ---- Watercolour plants ----
  "wc-plant-quiver": wash([[quiverTrunk, "#d9a35e"], [quiverCrown, "#5f8f62"]], <>
    <path d="M52 56 Q53 72 56 90 L59 92 Q55 72 56 58 Z" fill="#9a6431" opacity=".35" />
    {[[28, 35], [72, 35], [50, 25]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#f1c84a" opacity=".85" />)}
  </>),
  "wc-plant-welwitschia": wash([[welLeft, "#7c9f63"], [welRight, "#6f9658"], [welCrown, "#9c5f38"]], <>
    <path d="M12 74 Q18 66 26 66 Q14 76 18 84 Z M88 74 Q82 66 74 66 Q86 76 82 84 Z" fill="#b98a4a" opacity=".4" />
    {welCones.map(([x, y], i) => <ellipse key={i} cx={x} cy={y + 2} rx="2.8" ry="5" fill="#d9663a" opacity=".85" />)}
  </>),
  "wc-plant-camelthorn": wash([[thornTrunk, "#7d5238"], [thornCanopy, "#7f9a52"]], <>
    <path d="M8 44 Q22 50 36 46 Q50 52 64 46 Q78 50 92 44 Q70 40 50 42 Q28 40 8 44 Z" fill="#4f6b35" opacity=".4" />
    <ellipse cx="42" cy="28" rx="18" ry="5" fill="#fff" opacity=".2" />
    {[[22, 38], [38, 32], [60, 30], [78, 38]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#f0cc55" opacity=".9" />)}
  </>),
  "wc-plant-aloe": wash([[aloeStalk, "#8aa25a"], [aloeFlower, "#e0563c"], [aloeBack, "#5f9774"], [aloeFront, "#79ab86"]], <>
    <path d="M50 22 Q56 30 55 37 Q50 40 45 37 Q44 30 50 22 Z" fill="#f2a04e" opacity=".55" />
  </>),
  "wc-plant-lithops": wash([[stoneBig, "#9fb79a"], [daisy, "#f3cc4d"], [stoneLeft, "#c9a78d"], [stoneRight, "#ad9ec0"]], <>
    <path d={stoneClefts} fill="none" stroke="#5a4a44" strokeWidth="1.3" strokeLinecap="round" opacity=".6" />
    <circle cx="50" cy="49" r="3.6" fill="#dd8e2a" opacity=".9" />
  </>),

  // ---- Line art (item colour) ----
  "line-welwitschia": <g {...lineArt}>
    <path d={welLeft} /><path d={welRight} /><path d={welCrown} fill={PAPER} />
    {welCones.map(([x, y], i) => <g key={i}><path d={`M${x} ${y + 4} L${50 + (x - 50) * 0.5} 59`} strokeWidth="1.4" /><ellipse cx={x} cy={y} rx="3" ry="4.4" strokeWidth="1.6" /></g>)}
    <path d="M44 64 Q28 59 15 64 M56 64 Q72 59 85 64" strokeWidth="1.2" />
  </g>,
  "line-aloe": <g {...lineArt}>
    <path d="M50 82 V37" /><path d={aloeFlower} /><path d="M46 31 l-3 4 M50 32 v4 M54 31 l3 4 M47 23 l-2 3 M53 23 l2 3" strokeWidth="1.3" />
    <path d={aloeBack} fill={PAPER} /><path d="M22 88 Q50 84 78 88" strokeWidth="1.4" />
  </g>,
  "line-lithops": <g {...lineArt}>
    <path d={stoneBig} /><path d={daisy} fill={PAPER} strokeWidth="1.6" /><circle cx="50" cy="49" r="3.4" strokeWidth="1.6" />
    <path d={stoneLeft} fill={PAPER} /><path d={stoneRight} fill={PAPER} /><path d={stoneClefts} strokeWidth="1.5" />
    <path d="M6 90 H22 M40 91 H60 M80 90 H94" strokeWidth="1.3" />
  </g>,
};
