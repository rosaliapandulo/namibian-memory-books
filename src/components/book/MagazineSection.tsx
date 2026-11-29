import { useState, type ReactNode } from "react";
import { AlignVerticalJustifyCenter, ArrowDownToLine, ArrowUpToLine, Columns2, Columns3, Link2, Link2Off, Plus, RectangleVertical, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CollapsibleSection } from "./CollapsibleSection";
import type { CoverItem, StudioDesign } from "@/lib/book/studio";
import { linkTargets, listFrames, type BookFlow } from "@/lib/typography/book-flow";
import { columnsPatch, frameDefaults, frameFromText, justifyPatch, linkPatch, presetPatch, spreadFrameDefaults } from "@/lib/typography/frame-ops";
import { DEFAULT_LANGUAGE, isTextLanguage, LANGUAGE_NAMES, TEXT_LANGUAGES, type TextLanguage } from "@/lib/typography/hyphenate";
import { smartTypography } from "@/lib/typography/smart";
import { getTextStyle, TEXT_STYLES, type ColumnCount, type StyleId } from "@/lib/typography/styles";

const selectClass = "mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground";

/** Where a frame is, in plain words, for the "continues in" list. */
function placeName(design: StudioDesign, id: string): string {
  const found = listFrames(design).find((f) => f.item.id === id);
  if (!found) return "another frame";
  if (found.pageIndex === -1) return "Front cover";
  if (found.pageIndex === -2) return "Back cover";
  if (found.onSpread) { const left = found.pageIndex - (found.pageIndex % 2); return `Across pages ${left + 1} and ${left + 2}`; }
  return `Page ${found.pageIndex + 1}`;
}

/**
 * The "Magazine" section of the Text panel: add a text frame in a style, set its columns, link it to the next frame
 * so a long story flows on, and see at once when the story does not fit. The frame is an ordinary text item with a
 * `frame` field; the lines come from the flow engine (src/lib/typography).
 */
export function MagazineSection({ design, item, flow, canSpread, onAdd, onPatch, onLanguage, wordImport }: {
  design: StudioDesign;
  /** The selected text item, if any (on the cover, the page or the spread). */
  item: CoverItem | undefined;
  flow: BookFlow | undefined;
  /** Whether the open pair is complete, so a frame can run across both pages. */
  canSpread: boolean;
  onAdd: (patch: Partial<CoverItem>, where: "here" | "spread") => void;
  onPatch: (patch: Partial<CoverItem>) => void;
  onLanguage: (language: TextLanguage) => void;
  /** The "Import from Word" block, shown at the end of the section. */
  wordImport?: ReactNode;
}) {
  const [newStyle, setNewStyle] = useState<StyleId>("body");
  const frame = item?.frame;
  const view = item && frame ? flow?.get(item.id) : undefined;
  const targets = item && frame ? linkTargets(design, item.id) : [];
  const language = design.language ?? DEFAULT_LANGUAGE;
  const pickedStyle = frame?.preset ?? newStyle;
  const style = getTextStyle(pickedStyle);

  return (
    <div data-only="text" className="space-y-3">
      <CollapsibleSection id="magazine-frames" title="Magazine" className="space-y-3">
        <div className="space-y-3">
          <div>
            <Label htmlFor="magazine-style" className="text-xs text-muted-foreground">Text style</Label>
            <select id="magazine-style" aria-label="Magazine text style" className={selectClass} value={pickedStyle}
              onChange={(e) => { const id = e.target.value as StyleId; if (item && frame) onPatch(presetPatch(item, id)); else setNewStyle(id); }}>
              {TEXT_STYLES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <p className="mt-1 text-xs text-muted-foreground">{style.hint}</p>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <Button variant="outline" size="sm" onClick={() => onAdd(frameDefaults(newStyle), "here")}><Plus />Add a text frame</Button>
            {canSpread && <Button variant="outline" size="sm" onClick={() => onAdd(spreadFrameDefaults(), "spread")}><Plus />Frame across both pages</Button>}
          </div>

          {item && !frame && (
            <Button variant="secondary" size="sm" className="w-full" onClick={() => onPatch(frameFromText(item, newStyle))}><Type />Make the selected text a {style.name.toLowerCase()} frame</Button>
          )}

          {item && frame && (
            <div className="space-y-3 rounded-md border border-border p-3" data-magazine-controls>
              <div>
                <Label className="text-xs text-muted-foreground">Columns</Label>
                <div className="mt-2 flex gap-2" role="group" aria-label="Columns">
                  {([1, 2, 3] as ColumnCount[]).map((n) => (
                    <Button key={n} size="sm" variant={frame.columns === n ? "secondary" : "outline"} aria-pressed={frame.columns === n} aria-label={`${n} column${n > 1 ? "s" : ""}`} onClick={() => onPatch(columnsPatch(item, n))}>
                      {n === 1 ? <RectangleVertical /> : n === 2 ? <Columns2 /> : <Columns3 />}{n}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant={view?.justify ? "secondary" : "outline"} aria-pressed={view?.justify ?? false} onClick={() => onPatch(justifyPatch(item, !(view?.justify ?? false)))}>Justified</Button>
                {(["top", "middle", "bottom"] as const).map((v) => (
                  <Button key={v} size="sm" variant={(item.valign ?? "top") === v ? "secondary" : "outline"} aria-pressed={(item.valign ?? "top") === v} aria-label={`Align text to the ${v} of the frame`} onClick={() => onPatch({ valign: v })}>
                    {v === "top" ? <ArrowUpToLine /> : v === "middle" ? <AlignVerticalJustifyCenter /> : <ArrowDownToLine />}{v[0]!.toUpperCase() + v.slice(1)}
                  </Button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div><Label htmlFor="magazine-width" className="text-xs text-muted-foreground">Width ({Math.round(item.w)}%)</Label>
                  <input id="magazine-width" aria-label="Frame width" type="range" min={10} max={item.w > 100 ? 190 : 90} step={1} value={Math.round(item.w)} className="mt-2 w-full accent-primary" onChange={(e) => onPatch({ w: Number(e.target.value) })} /></div>
                <div><Label htmlFor="magazine-height" className="text-xs text-muted-foreground">Height ({Math.round(item.h)}%)</Label>
                  <input id="magazine-height" aria-label="Frame height" type="range" min={6} max={90} step={1} value={Math.round(item.h)} className="mt-2 w-full accent-primary" onChange={(e) => onPatch({ h: Number(e.target.value) })} /></div>
              </div>

              {view?.continued
                ? <p className="text-xs text-muted-foreground">This frame shows the rest of a story from another frame. To change the words, select the frame the story starts in.</p>
                : <div>
                    <Label htmlFor="magazine-story" className="text-xs text-muted-foreground">Story</Label>
                    <Textarea id="magazine-story" aria-label="Frame story" className="mt-2" rows={6} value={item.text ?? ""}
                      onChange={(e) => onPatch({ text: e.target.value })}
                      onBlur={(e) => { const clean = smartTypography(e.target.value, language); if (clean !== e.target.value) onPatch({ text: clean }); }} />
                    <p className="mt-1 text-xs text-muted-foreground">Quote marks and dashes are tidied when you finish typing.</p>
                  </div>}

              <div>
                <Label htmlFor="magazine-next" className="text-xs text-muted-foreground">Story continues in</Label>
                <div className="mt-2 flex items-center gap-2">
                  <select id="magazine-next" aria-label="Link to next frame" className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={frame.next ?? ""}
                    onChange={(e) => onPatch(linkPatch(item, e.target.value || undefined))}>
                    <option value="">Nowhere (the story stops here)</option>
                    {frame.next && !targets.some((t) => t.id === frame.next) && <option value={frame.next}>{placeName(design, frame.next)}</option>}
                    {targets.map((t) => <option key={t.id} value={t.id}>{placeName(design, t.id)}{t.frame ? `: ${getTextStyle(t.frame.preset).name}` : ""}</option>)}
                  </select>
                  {frame.next ? <Link2 aria-hidden="true" className="size-4 shrink-0 text-primary" /> : <Link2Off aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
                </div>
                {!targets.length && !frame.next && <p className="mt-1 text-xs text-muted-foreground">Add another text frame on this page or the page facing it, then link them here.</p>}
              </div>

              {view?.overflowed && (
                <p data-overflow-note role="status" className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive">
                  The story does not fit. Make this frame bigger, use more columns, or link it to another frame so the rest carries on there.
                </p>
              )}
            </div>
          )}

          <div>
            <Label htmlFor="magazine-language" className="text-xs text-muted-foreground">Text language</Label>
            <select id="magazine-language" aria-label="Text language" className={selectClass} value={language} onChange={(e) => { if (isTextLanguage(e.target.value)) onLanguage(e.target.value); }}>
              {TEXT_LANGUAGES.map((l) => <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>)}
            </select>
            <p className="mt-1 text-xs text-muted-foreground">Sets how long words split at the end of a line, and the quote marks.</p>
          </div>
          {wordImport}
        </div>
      </CollapsibleSection>
    </div>
  );
}
