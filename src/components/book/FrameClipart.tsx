import type { ReactNode } from "react";
import type { FrameClipartId } from "@/lib/book/studio";

/**
 * Hollow decorative frames on a 100x100 canvas. The middle stays empty so a photo shows through when the
 * frame is placed over it. Lines use the item colour; the thinner inner lines and small details use the
 * second colour (var(--clip-accent)), so each frame can be two-tone.
 */
const A = "var(--clip-accent, currentColor)";
const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const thin = { fill: "none", stroke: A, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const around = (n: number, r: number, f: (x: number, y: number, deg: number, i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => {
    const deg = (360 / n) * i;
    const a = (deg - 90) * Math.PI / 180;
    return f(50 + r * Math.cos(a), 50 + r * Math.sin(a), deg, i);
  });

/** Points evenly spaced along the border of the square from 8 to 92. */
const alongBorder = (perSide: number) => {
  const pts: [number, number][] = [];
  const step = 84 / perSide;
  for (let i = 0; i < perSide; i++) {
    const t = 8 + i * step;
    pts.push([t, 8], [92, t], [92 - i * step, 92], [8, 92 - i * step]);
  }
  return pts;
};

export const frameArt: Record<FrameClipartId, ReactNode> = {
  "frame-simple": <g><rect x="6" y="6" width="88" height="88" strokeWidth="1.5" {...line} /><rect x="12" y="12" width="76" height="76" strokeWidth="0.7" {...thin} /></g>,
  "frame-rounded": <g><rect x="6" y="6" width="88" height="88" rx="14" strokeWidth="1.5" {...line} /><rect x="12" y="12" width="76" height="76" rx="9" strokeWidth="0.7" {...thin} /></g>,
  "frame-stitched": <g><rect x="6" y="6" width="88" height="88" rx="6" strokeWidth="1.4" {...line} /><rect x="12" y="12" width="76" height="76" rx="3" strokeWidth="0.9" strokeDasharray="4 4" {...thin} /></g>,
  "frame-arch": <g><path d="M8 94 V46 Q8 6 50 6 Q92 6 92 46 V94 Z" strokeWidth="1.5" {...line} /><path d="M14 88 V46 Q14 12 50 12 Q86 12 86 46 V88 Z" strokeWidth="0.7" {...thin} /></g>,
  "frame-circle": <g><circle cx="50" cy="50" r="44" strokeWidth="1.5" {...line} /><circle cx="50" cy="50" r="38" strokeWidth="0.7" {...thin} /></g>,
  "frame-oval": <g><ellipse cx="50" cy="50" rx="36" ry="46" strokeWidth="1.5" {...line} /><ellipse cx="50" cy="50" rx="30" ry="40" strokeWidth="0.7" {...thin} /></g>,
  "frame-heart": <g><path d="M50 92 C8 62 2 36 13 21 C23 8 43 10 50 27 C57 10 77 8 87 21 C98 36 92 62 50 92 Z" strokeWidth="1.5" {...line} /><path d="M50 82 C16 57 11 38 19 26 C27 16 42 18 50 33 C58 18 73 16 81 26 C89 38 84 57 50 82 Z" strokeWidth="0.7" {...thin} /></g>,
  "frame-corners": <g><path d="M8 30 V8 H30 M70 8 H92 V30 M92 70 V92 H70 M30 92 H8 V70" strokeWidth="1.8" {...line} /><path d="M16 26 V16 H26 M74 16 H84 V26 M84 74 V84 H74 M26 84 H16 V74" strokeWidth="0.8" {...thin} /></g>,
  "frame-photo-corners": <g>{[[6, 6, 1, 1], [94, 6, -1, 1], [94, 94, -1, -1], [6, 94, 1, -1]].map(([x, y, sx, sy], i) =>
    <path key={i} d={`M${x} ${y} L${x! + 22 * sx!} ${y} L${x} ${y! + 22 * sy!} Z`} fill="currentColor" stroke={A} strokeWidth="0.9" strokeLinejoin="round" />)}</g>,
  "frame-dots": <g>{alongBorder(10).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 1.8 : 2.6} fill={i % 2 ? A : "currentColor"} />)}</g>,
  "frame-scallop": <g>{alongBorder(9).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.4" strokeWidth="1.1" {...line} />)}<rect x="14" y="14" width="72" height="72" strokeWidth="0.7" {...thin} /></g>,
  "frame-ornate": <g><rect x="10" y="10" width="80" height="80" strokeWidth="1.4" {...line} /><rect x="16" y="16" width="68" height="68" strokeWidth="0.6" {...thin} />
    {[[10, 10], [90, 10], [90, 90], [10, 90]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="4.5" strokeWidth="1.3" {...line} fill="var(--studio-paper)" /><circle cx={x} cy={y} r="2.2" fill={A} /></g>)}
    {[[50, 10], [90, 50], [50, 90], [10, 50]].map(([x, y], i) => <path key={i} d={`M${x! - 5} ${y} L${x} ${y! - 5} L${x! + 5} ${y} L${x} ${y! + 5} Z`} strokeWidth="1.2" {...line} fill="var(--studio-paper)" />)}</g>,
  "frame-wreath": <g>{around(16, 41, (x, y, deg, i) => <ellipse key={i} cx={x} cy={y} rx="3.4" ry="8" transform={`rotate(${deg + 38} ${x} ${y})`} fill={i % 2 ? A : "currentColor"} opacity={i % 2 ? 0.85 : 1} />)}<circle cx="50" cy="50" r="39" strokeWidth="0.6" {...thin} /></g>,
  "frame-sunburst": <g><circle cx="50" cy="50" r="33" strokeWidth="1.4" {...line} />{around(28, 40, (x, y, deg, i) => <path key={i} d={`M${x} ${y} L${50 + (i % 2 ? 46 : 49) * Math.cos((deg - 90) * Math.PI / 180)} ${50 + (i % 2 ? 46 : 49) * Math.sin((deg - 90) * Math.PI / 180)}`} strokeWidth={i % 2 ? 0.8 : 1.4} {...(i % 2 ? thin : line)} />)}</g>,
  "frame-bunting": <g><path d="M6 14 Q50 34 94 14" strokeWidth="1.2" {...line} />{[[16, 20], [30, 25], [44, 28], [58, 28], [72, 25], [86, 20]].map(([x, y], i) =>
    <path key={i} d={`M${x! - 6} ${y! - 1} L${x! + 6} ${y! - 1} L${x} ${y! + 13} Z`} fill={i % 2 ? A : "currentColor"} stroke="currentColor" strokeWidth="0.6" strokeLinejoin="round" />)}</g>,
};
