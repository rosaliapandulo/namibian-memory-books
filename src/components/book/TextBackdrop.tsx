import type { CSSProperties } from "react";
import { BODY_BOTTOM, BUBBLE_AREA, bubbleArt, type BubbleSpec } from "@/lib/book/bubble-geometry";
import { isSafeCssColour } from "@/lib/book/readable-colour";
import { PANEL_PAD_CQW, panelCss, type TextPanel } from "@/lib/book/text-panel";

/**
 * What is drawn behind a children's text frame: a rounded colour panel (`frame.panel`) and/or a speech, thought or
 * shout bubble (`bubble`). Both sit behind the words, are drawn the same in the editor, the flip book and the print
 * page (CoverItemsLayer draws every one of them), and are sized in cqw / percent of the text box, so they scale
 * with the page. See docs/childrens-book.md.
 */
/** Bubble outline thickness in cqw. */
const OUTLINE_CQW = 0.5;
const SWATCH = /^(ivory|terracotta|sage|ink|rose)$/;
/** A swatch name or safe CSS colour as a CSS value; anything else is not drawn. */
const colourCss = (c: string): string | undefined => c === "ivory" ? "var(--studio-paper)" : c === "ink" ? "var(--studio-dark)" : SWATCH.test(c) ? `var(--studio-${c})` : isSafeCssColour(c) ? c : undefined;

export function PanelBackdrop({ panel }: { panel: TextPanel }) {
  const background = panelCss(panel);
  if (!background) return null;
  const style: CSSProperties = { inset: `-${PANEL_PAD_CQW}cqw`, background, borderRadius: `${panel.radius ?? 4}cqw` };
  return <div data-text-panel={panel.colour} aria-hidden="true" className="pointer-events-none absolute" style={style} />;
}

export function BubbleBackdrop({ bubble }: { bubble: BubbleSpec }) {
  const art = bubbleArt(bubble.shape, bubble.tail);
  const fill = colourCss(bubble.fill) ?? "var(--studio-paper)", stroke = colourCss(bubble.outline) ?? "var(--studio-dark)";
  const area: CSSProperties = { left: `${BUBBLE_AREA.left}%`, top: `${BUBBLE_AREA.top}%`, width: `${BUBBLE_AREA.width}%`, height: `${BUBBLE_AREA.height}%` };
  // Outline widths are cqw (a share of the page width) with a non-scaling stroke, so the outline is the same thickness on every side and in print.
  const line = { style: { stroke, strokeWidth: `${OUTLINE_CQW}cqw`, strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" } as CSSProperties };
  return (
    <svg data-bubble={bubble.shape} data-bubble-tail={bubble.tail} aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute overflow-visible" style={area}>
      {art.tail && <path d={art.tail} fill={fill} {...line} />}
      <path d={art.body} fill={fill} {...line} />
      {art.seam && <line {...art.seam} style={{ stroke: fill, strokeWidth: `${OUTLINE_CQW * 3}cqw`, vectorEffect: "non-scaling-stroke" }} />}
      {art.dots?.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={fill} {...line} />)}
    </svg>
  );
}

/** The backdrop of a text item, or nothing. `BODY_BOTTOM` is re-exported so a test can check the tail sits below the body. */
export function TextBackdrop({ panel, bubble }: { panel?: TextPanel | undefined; bubble?: BubbleSpec | undefined }) {
  if (!panel && !bubble) return null;
  return <>{panel && <PanelBackdrop panel={panel} />}{bubble && <BubbleBackdrop bubble={bubble} />}</>;
}
export { BODY_BOTTOM };
