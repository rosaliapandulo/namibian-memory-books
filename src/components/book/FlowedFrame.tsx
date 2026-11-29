import type { CSSProperties } from "react";
import type { CoverItem } from "@/lib/book/studio";
import { frameStyle, type FrameView } from "@/lib/typography/book-flow";
import { splitMarked } from "@/lib/import/footnotes";
import { DEFAULT_LANGUAGE, HTML_LANG, type TextLanguage } from "@/lib/typography/hyphenate";

/**
 * The lines of one magazine text frame, drawn exactly as the flow engine broke them (src/lib/typography/flow.ts).
 * Every line is its own row that never wraps, so the editor, the flip book and the print page show the same
 * text in the same place. All sizes are relative to the frame's own width, so a frame drawn smaller or larger
 * (a thumbnail, the print sheet with its bleed) keeps its shape. `hyphens: auto` and `lang` stay on the frame
 * so text that is copied or re-flowed by the browser still follows the language.
 */
export function FlowedFrame({ item, view, colour, language = DEFAULT_LANGUAGE }: { item: CoverItem; view: FrameView; colour: string; language?: TextLanguage }) {
  const scale = item.w / view.frameW;
  const style = frameStyle(item);
  const colPct = (view.columnW / view.frameW) * 100;
  const gapPct = (view.gap / view.frameW) * 100;
  const align = view.justify ? "left" : (item.align ?? (style.align === "center" ? "center" : "left"));
  const justify = view.justify;
  const valign = item.valign === "bottom" ? "flex-end" : item.valign === "middle" ? "center" : "flex-start";
  const box: CSSProperties = {
    fontFamily: view.font.family,
    fontSize: `${view.font.size * scale}cqw`,
    fontWeight: view.font.weight,
    fontStyle: view.font.italic ? "italic" : "normal",
    letterSpacing: view.font.tracking ? `${view.font.tracking}em` : undefined,
    textTransform: view.font.uppercase ? "uppercase" : undefined,
    lineHeight: view.leading,
    color: colour,
    hyphens: "auto",
    WebkitHyphens: "auto",
    display: "flex",
    gap: `${gapPct}%`,
    width: "100%",
    height: "100%",
    overflow: "hidden",
  };
  return (
    <div data-text-frame={item.frame?.preset} data-lines={view.lineCount} data-scale={Number(scale.toFixed(4))} lang={HTML_LANG[language]} style={box}>
      {view.columns.map((col, c) => (
        <div key={c} data-frame-column style={{ width: `${colPct}%`, flex: "none", display: "flex", flexDirection: "column", justifyContent: valign }}>
          {col.map((line, i) => (
            <div key={i} data-frame-line={line.paraEnd ? "last" : "full"}
              style={{ whiteSpace: "nowrap", textAlign: justify && !line.paraEnd ? "justify" : align, textAlignLast: justify && !line.paraEnd ? "justify" : undefined, marginTop: line.gapBefore ? `${view.paragraphGap * view.leading}em` : undefined }}>
              <LineText text={line.text} />{line.hyphen ? "-" : ""}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The warning on a frame whose story does not fit and is not linked on. Shown in the editor only, never in the flip book or print. */
export function OverflowBadge() {
  return (
    <span data-frame-overflow role="status" className="pointer-events-none absolute bottom-0 right-0 whitespace-nowrap rounded-sm bg-destructive px-[1.2cqw] py-[0.3cqw] text-[2cqw] font-sans font-medium normal-case tracking-normal text-white">
      Text does not fit
    </span>
  );
}

/** One line of words; a footnote number (digits between two word joiners, src/lib/import/footnotes.ts) is drawn small and raised. */
function LineText({ text }: { text: string }) {
  return <>{splitMarked(text).map((p, i) => (p.sup ? <sup key={i} data-footnote-ref style={{ fontSize: "0.62em", lineHeight: 0, verticalAlign: "super" }}>{p.text}</sup> : p.text))}</>;
}
