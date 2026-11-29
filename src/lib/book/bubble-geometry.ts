/**
 * Speech and thought bubbles, drawn in code. A bubble is a text item with a `bubble` field: the item's box holds the
 * words (a text frame, centred) and the bubble is drawn behind it, a little larger than the box, with the tail below.
 * Shapes are paths on a 100 x 100 canvas that is stretched over the bubble's area, so every point is inside the
 * bounds (a test checks each tail tip). Pure: no DOM.
 */
export const BUBBLE_SHAPES = ["speech", "thought", "shout"] as const;
export type BubbleShape = (typeof BUBBLE_SHAPES)[number];
export const BUBBLE_TAILS = ["left", "right"] as const;
export type BubbleTail = (typeof BUBBLE_TAILS)[number];

export interface BubbleSpec {
  shape: BubbleShape;
  /** Which way the tail points (the side of the bubble it hangs from). */
  tail: BubbleTail;
  /** Studio swatch name or safe CSS colour. */
  fill: string;
  /** Studio swatch name or safe CSS colour. */
  outline: string;
}

export const BUBBLE_NAMES: Record<BubbleShape, string> = { speech: "Speech", thought: "Thought", shout: "Shout" };

/** The drawing area around the text box, as percent of the box: the bubble reaches past the words on every side, and the tail hangs below. */
export const BUBBLE_AREA = { left: -8, top: -10, width: 116, height: 150 } as const;
/** Bottom of the body on the 100 x 100 canvas (the rest is the tail). */
export const BODY_BOTTOM = 72;

export interface BubbleArt {
  /** Body outline. */
  body: string;
  /** Tail triangle (speech and shout). */
  tail?: string;
  /** A line over the join of tail and body, painted in the fill colour so no outline crosses the tail. */
  seam?: { x1: number; y1: number; x2: number; y2: number };
  /** Small circles that lead from a thought bubble (cx, cy, r). */
  dots?: ReadonlyArray<readonly [number, number, number]>;
  /** Where the tail ends, on the 100 x 100 canvas. */
  tip: { x: number; y: number };
}

const r = (n: number) => Math.round(n * 10) / 10;
const mirror = (x: number, tail: BubbleTail) => (tail === "left" ? 100 - x : x);

function speech(tail: BubbleTail): BubbleArt {
  const m = (x: number) => r(mirror(x, tail));
  const [x0, y0, x1, y1, rad] = [3, 3, 97, BODY_BOTTOM, 14] as const;
  const a = m(58), b = m(76), tip = { x: m(88), y: 97 };
  const body = `M${x0 + rad} ${y0}H${x1 - rad}Q${x1} ${y0} ${x1} ${y0 + rad}V${y1 - rad}Q${x1} ${y1} ${x1 - rad} ${y1}H${x0 + rad}Q${x0} ${y1} ${x0} ${y1 - rad}V${y0 + rad}Q${x0} ${y0} ${x0 + rad} ${y0}Z`;
  return { body, tail: `M${a} ${y1 - 1}L${tip.x} ${tip.y}L${b} ${y1 - 1}Z`, seam: { x1: a, y1: y1, x2: b, y2: y1 }, tip };
}

function thought(tail: BubbleTail): BubbleArt {
  const m = (x: number) => r(mirror(x, tail));
  // A cloud: bumps around an ellipse, each bump an arc between two points on it.
  const n = 9, cx = 50, cy = 37, rx = 42, ry = 31;
  const pt = (i: number) => { const t = (i / n) * Math.PI * 2 - Math.PI / 2; return [r(cx + rx * Math.cos(t)), r(cy + ry * Math.sin(t))] as const; };
  const [sx, sy] = pt(0);
  let body = `M${sx} ${sy}`;
  for (let i = 1; i <= n; i++) {
    const [x, y] = pt(i % n), [px, py] = pt(i - 1);
    const rad = r(Math.hypot(x - px, y - py) * 0.62);
    body += `A${rad} ${rad} 0 0 1 ${x} ${y}`;
  }
  body += "Z";
  return { body, dots: [[m(70), 82, 5], [m(80), 91, 3.4], [m(88), 97, 2.2]], tip: { x: m(88), y: 97 } };
}

function shout(tail: BubbleTail): BubbleArt {
  const m = (x: number) => r(mirror(x, tail));
  const n = 12, cx = 50, cy = 37, rx = 47, ry = 34;
  let body = "";
  for (let i = 0; i < n * 2; i++) {
    const t = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, k = i % 2 ? 0.72 : 1;
    body += `${i ? "L" : "M"}${r(cx + rx * k * Math.cos(t))} ${r(cy + ry * k * Math.sin(t))}`;
  }
  body += "Z";
  const tip = { x: m(82), y: 97 };
  return { body, tail: `M${m(56)} 62L${tip.x} ${tip.y}L${m(74)} 58Z`, tip };
}

export const bubbleArt = (shape: BubbleShape, tail: BubbleTail): BubbleArt => (shape === "thought" ? thought(tail) : shape === "shout" ? shout(tail) : speech(tail));

/** Every plain coordinate the art uses (the arc flags and radii are not coordinates, so only the points are listed). */
export function bubblePoints(art: BubbleArt): Array<readonly [number, number]> {
  const pts: Array<readonly [number, number]> = [[art.tip.x, art.tip.y]];
  for (const path of [art.body, art.tail ?? ""]) for (const m of path.matchAll(/([ML])(-?[\d.]+) (-?[\d.]+)/g)) pts.push([Number(m[2]), Number(m[3])]);
  for (const [x, y, rad] of art.dots ?? []) pts.push([x - rad, y - rad], [x + rad, y + rad]);
  return pts;
}

export const isBubbleShape = (v: unknown): v is BubbleShape => typeof v === "string" && (BUBBLE_SHAPES as readonly string[]).includes(v);
export const isBubbleTail = (v: unknown): v is BubbleTail => v === "left" || v === "right";

const COLOUR = /^([a-z]+|#[0-9a-f]{3,8}|(oklch|rgb|rgba|hsl)\([0-9a-z .,%/+-]+\))$/i;
/** The bubble as stored data, repaired. An unknown shape drops the bubble; a bad tail or colour gets the default. Never throws. */
export function sanitiseBubble(value: unknown): BubbleSpec | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as { shape?: unknown; tail?: unknown; fill?: unknown; outline?: unknown };
  if (!isBubbleShape(v.shape)) return undefined;
  const col = (c: unknown, d: string) => (typeof c === "string" && COLOUR.test(c.trim()) ? c.trim() : d);
  return { shape: v.shape, tail: isBubbleTail(v.tail) ? v.tail : "left", fill: col(v.fill, "ivory"), outline: col(v.outline, "ink") };
}

/** The same bubble with the tail on the other side. */
export const flipTail = (b: BubbleSpec): BubbleSpec => ({ ...b, tail: b.tail === "left" ? "right" : "left" });
