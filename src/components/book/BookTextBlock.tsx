import { useState } from "react";
import { ListOrdered } from "lucide-react";
import { Button } from "@/components/ui/button";
import { newCoverItem, type StudioDesign } from "@/lib/book/studio";
import { addContents, contentsPageIndex, updateContents, type ContentsResult } from "@/lib/import/contents";
import { BOOK_STYLES, bookFrameDefaults } from "@/lib/typography/book-styles";
import { frameFont, listFrames } from "@/lib/typography/book-flow";
import { canvasMeasure, loadFlowFonts } from "@/lib/typography/canvas-measure";

/** Names of the book styles used in the book now, in the order of the style list. */
export function stylesInUse(design: StudioDesign): string[] {
  const used = new Set(listFrames(design).map((f) => f.item.frame?.preset));
  return BOOK_STYLES.filter((s) => used.has(s.id)).map((s) => s.name);
}

/**
 * The "Book" block of the Text panel (roadmap C2): add a contents page after the title page, refresh its page
 * numbers on request, and see which book styles the pages use. Each press is one change that Undo reverses in one step.
 * The numbers are not updated by themselves. Footnotes are placed when a Word file is imported (choice in its summary).
 */
export function BookTextBlock({ getDesign, commit, say }: { getDesign: () => StudioDesign; commit: (d: StudioDesign) => void; say: (text: string) => void }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const design = getDesign();
  const has = contentsPageIndex(design) >= 0;
  const styles = stylesInUse(design);

  const run = async (make: (d: StudioDesign, env: { measure: typeof canvasMeasure }) => ContentsResult, done: (r: Extract<ContentsResult, { ok: true }>) => string) => {
    setError(""); setNote(""); setBusy(true);
    try {
      // The list line breaks are worked out with the real font, so ask for it first.
      await loadFlowFonts([frameFont(newCoverItem("text", bookFrameDefaults("book-list")))]);
      const r = make(getDesign(), { measure: canvasMeasure });
      if (!r.ok) { setError(r.message); return; }
      if (r.changed) commit(r.design);
      const text = `${done(r)}${r.warning ? ` ${r.warning}` : ""}`;
      setNote(text);
      say(text);
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-3 rounded-md border border-border p-3" data-book-block>
      <div>
        <p className="text-sm font-medium">Book</p>
        <p className="mt-1 text-xs text-muted-foreground">A contents page lists your chapters with their page numbers.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className="min-h-11 flex-1" disabled={busy || has} onClick={() => void run(addContents, (r) => `Added a contents page as page ${r.pageIndex + 1}, with ${r.entries.length} ${r.entries.length === 1 ? "heading" : "headings"}. Press Undo at the top to reverse.`)}><ListOrdered />Add a contents page</Button>
        <Button variant="outline" className="min-h-11 flex-1" disabled={busy || !has} onClick={() => void run(updateContents, (r) => (r.changed ? "The contents page now shows the current page numbers. Press Undo at the top to reverse." : "The contents page was already right."))}>Update contents</Button>
      </div>
      <p className="text-xs text-muted-foreground">The page numbers are not updated by themselves. After you add, remove or move pages, press Update contents.</p>
      {error && <p role="alert" data-book-error className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive">{error}</p>}
      {note && <p role="status" data-book-note className="text-xs text-muted-foreground">{note}</p>}
      <p className="text-xs text-muted-foreground">Footnotes: when you import a Word file that has notes, choose to put them at the foot of the page or at the end of the book.</p>
      {styles.length > 0 && <p className="text-xs text-muted-foreground" data-book-styles>Styles in this book: {styles.join(", ")}.</p>}
    </div>
  );
}
