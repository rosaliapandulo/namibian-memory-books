import { useState } from "react";
import { MessageCircle, Plus, SquareRoundCorner, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CollapsibleSection } from "./CollapsibleSection";
import { BUBBLE_NAMES, BUBBLE_SHAPES, type BubbleShape } from "@/lib/book/bubble-geometry";
import { isSafeCssColour } from "@/lib/book/readable-colour";
import { newTextPanel, PANEL_OPACITY } from "@/lib/book/text-panel";
import type { CoverItem, StudioDesign } from "@/lib/book/studio";
import { resolveKind } from "@/lib/book/trims";
import { bubbleDefaults, bubblePatch, flipBubbleTail, kidsFrameDefaults, kidsPresetPatch, panelFrameDefaults, panelPatch } from "@/lib/typography/kids-ops";
import { KIDS_STYLES, isKidsStyleId, type KidsStyleId } from "@/lib/typography/kids-styles";
import { getTextStyle, newTextFrame } from "@/lib/typography/styles";
import { cn } from "@/lib/utils";

const selectClass = "mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground";
const NAMED = [{ id: "ivory", name: "Ivory" }, { id: "sage", name: "Sage" }, { id: "rose", name: "Rose" }, { id: "terracotta", name: "Terracotta" }, { id: "ink", name: "Ink" }] as const;

/** The colours a panel or bubble can take: the book's own palette first, then the studio swatches. */
export function kidsColourChoices(design: Pick<StudioDesign, "palette">): Array<{ id: string; name: string }> {
  const p = design.palette;
  const fromPalette = p ? [{ id: p.accent, name: "Book accent" }, { id: p.cover, name: "Book cover colour" }, { id: p.paper, name: "Book paper" }].filter((c) => isSafeCssColour(c.id)) : [];
  return [...fromPalette, ...NAMED];
}
const chipCss = (id: string): string => (id === "ivory" ? "var(--studio-paper)" : id === "ink" ? "var(--studio-dark)" : /^(sage|rose|terracotta)$/.test(id) ? `var(--studio-${id})` : id);

function Chips({ label, choices, value, onPick }: { label: string; choices: Array<{ id: string; name: string }>; value: string | undefined; onPick: (id: string) => void }) {
  return (
    <div role="group" aria-label={label} className="mt-2 flex flex-wrap gap-2">
      {choices.map((c) => (
        <button key={c.id} type="button" aria-label={`${label}: ${c.name}`} aria-pressed={value === c.id} onClick={() => onPick(c.id)} style={{ background: chipCss(c.id) }}
          className={cn("size-10 rounded-full border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", value === c.id ? "border-primary ring-2 ring-primary" : "border-border")} />
      ))}
    </div>
  );
}

/**
 * The "Children" section of the Text panel, for children's books only: big friendly text styles, text on a rounded
 * colour panel and speech, thought and shout bubbles. Every item it makes is an ordinary text item (src/lib/typography/kids-ops.ts),
 * so it moves, resizes and turns like the rest. Magazine frames stay in MagazineSection.
 */
export function KidsSection({ design, item, onAdd, onPatch }: {
  design: StudioDesign;
  /** The selected text item, if any. */
  item: CoverItem | undefined;
  onAdd: (patch: Partial<CoverItem>, where: "here" | "spread") => void;
  onPatch: (patch: Partial<CoverItem>) => void;
}) {
  const [newStyle, setNewStyle] = useState<KidsStyleId>("kid-story");
  const [panelColour, setPanelColour] = useState<string>("sage");
  if (resolveKind(design.sizeId, design.kind) !== "children") return null;
  const preset = item?.frame?.preset;
  const picked = isKidsStyleId(preset) ? preset : newStyle;
  const style = getTextStyle(picked);
  const choices = kidsColourChoices(design);
  const panel = item?.frame?.panel;
  const bubble = item?.bubble;

  return (
    <div data-only="text" data-kids-section className="space-y-3">
      <CollapsibleSection id="kids-text" title="Children" className="space-y-3">
        <div className="space-y-3">
          <div>
            <Label htmlFor="kids-style" className="text-xs text-muted-foreground">Children&apos;s text style</Label>
            <select id="kids-style" aria-label="Children's text style" className={selectClass} value={picked}
              onChange={(e) => { const id = e.target.value as KidsStyleId; if (item && isKidsStyleId(preset)) onPatch(kidsPresetPatch(item, id)); else setNewStyle(id); }}>
              {KIDS_STYLES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <p className="mt-1 text-xs text-muted-foreground">{style.hint}</p>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <Button variant="outline" size="sm" onClick={() => onAdd(kidsFrameDefaults(newStyle), "here")}><Plus />Add children&apos;s text</Button>
            <Button variant="outline" size="sm" onClick={() => onAdd(panelFrameDefaults(panelColour), "here")}><SquareRoundCorner />Add text on a colour panel</Button>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">Speech bubble</Label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {BUBBLE_SHAPES.map((shape) => (
                <Button key={shape} variant="outline" size="sm" aria-label={`Add ${BUBBLE_NAMES[shape].toLowerCase()} bubble`} onClick={() => onAdd(bubbleDefaults(shape), "here")}><MessageCircle />{BUBBLE_NAMES[shape]}</Button>
              ))}
            </div>
          </div>

          {item && item.kind === "text" && !item.frame && (
            <Button variant="secondary" size="sm" className="w-full" onClick={() => onPatch({ ...kidsPresetPatch({ ...item, frame: undefined }, newStyle), frame: newTextFrame(newStyle, 1) })}><Type />Make the selected text {style.name.toLowerCase()}</Button>
          )}

          {item && item.frame && (
            <div className="space-y-3 rounded-md border border-border p-3" data-kids-controls>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Label className="text-xs text-muted-foreground">Colour panel behind the words</Label>
                  <Button size="sm" variant={panel ? "secondary" : "outline"} aria-pressed={!!panel} onClick={() => onPatch(panelPatch(item, panel ? undefined : newTextPanel(panelColour)))}>{panel ? "On" : "Off"}</Button>
                </div>
                {panel && <>
                  <Chips label="Panel colour" choices={choices} value={panel.colour} onPick={(id) => { setPanelColour(id); onPatch(panelPatch(item, { ...panel, colour: id })); }} />
                  <Label htmlFor="kids-panel-opacity" className="mt-3 block text-xs text-muted-foreground">Panel strength ({Math.round(panel.opacity * 100)}%)</Label>
                  <input id="kids-panel-opacity" aria-label="Panel strength" type="range" min={PANEL_OPACITY.min * 100} max={100} step={5} value={Math.round(panel.opacity * 100)} className="mt-2 w-full accent-primary"
                    onChange={(e) => onPatch(panelPatch(item, { ...panel, opacity: Number(e.target.value) / 100 }))} />
                  <p className="mt-1 text-xs text-muted-foreground">The words switch to ivory or ink by themselves, so they stay easy to read.</p>
                </>}
                {!panel && <p className="mt-1 text-xs text-muted-foreground">Turn it on to put the words on a rounded colour panel.</p>}
              </div>

              {bubble && (
                <div data-kids-bubble>
                  <Label className="text-xs text-muted-foreground">Bubble</Label>
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Bubble shape">
                    {BUBBLE_SHAPES.map((s: BubbleShape) => <Button key={s} size="sm" variant={bubble.shape === s ? "secondary" : "outline"} aria-pressed={bubble.shape === s} onClick={() => onPatch(bubblePatch(item, { shape: s }))}>{BUBBLE_NAMES[s]}</Button>)}
                    <Button size="sm" variant="outline" aria-label={`Flip the tail (now ${bubble.tail})`} onClick={() => onPatch(flipBubbleTail(item))}>Flip the tail</Button>
                  </div>
                  <Chips label="Bubble colour" choices={choices} value={bubble.fill} onPick={(id) => onPatch(bubblePatch(item, { fill: id }))} />
                  <Chips label="Bubble outline" choices={NAMED.map((n) => ({ ...n }))} value={bubble.outline} onPick={(id) => onPatch(bubblePatch(item, { outline: id }))} />
                </div>
              )}
              <p className="text-xs text-muted-foreground">Type the words in the Story box above, or tap the text on the page. Move, resize and turn it on the page like any other item.</p>
            </div>
          )}
        </div>
      </CollapsibleSection>
    </div>
  );
}
