import { useRef, useState } from "react";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskOutline } from "./TaskOutline";
import type { StudioDesign } from "@/lib/book/studio";
import { BookTextBlock } from "./BookTextBlock";
import { extractNotes } from "@/lib/import/footnotes";
import { DocxError, formatCount, importNotes, readDocx, UNREADABLE_MESSAGE, type DocImport } from "@/lib/import/docx";
import { planImport, summaryLine, type ImportOptions, type ImportPlan } from "@/lib/import/to-book";
import { frameFont, listFrames } from "@/lib/typography/book-flow";
import { canvasMeasure, loadFlowFonts } from "@/lib/typography/canvas-measure";
import { DEFAULT_LANGUAGE, hyphenatorFor, loadHyphenator } from "@/lib/typography/hyphenate";

type Phase =
  | { kind: "reading" }
  | { kind: "ask"; doc: DocImport; options: ImportOptions; plan: ImportPlan; busy: boolean }
  | null;

const plural = (n: number, one: string) => `${formatCount(n)} ${n === 1 ? one : `${one}s`}`;

/**
 * Plans the import with the real fonts and the book's hyphenation, so the page count in the summary is the page
 * count the book gets. The fonts are asked for first; the plan is made again if the real font changes the lines.
 */
async function makePlan(design: StudioDesign, doc: DocImport, options: ImportOptions): Promise<ImportPlan> {
  const language = design.language ?? DEFAULT_LANGUAGE;
  await loadHyphenator(language);
  const run = () => planImport(design, doc, options, { measure: canvasMeasure, hyphenate: hyphenatorFor(language) });
  const first = run();
  const fonts = listFrames(first.design).map((f) => frameFont(f.item));
  if (await loadFlowFonts(fonts)) return run();
  return first;
}

/**
 * "Import from Word": pick a .docx file, see a short summary (words, pages, what is left out), then add the words
 * to the book as one change that Undo reverses in one step. Everything is read in this browser; nothing is uploaded.
 * Lives at the end of the Magazine section of the Text panel.
 */
export function WordImportPanel({ getDesign, commit, say }: { getDesign: () => StudioDesign; commit: (d: StudioDesign) => void; say: (text: string) => void }) {
  const [phase, setPhase] = useState<Phase>(null);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const token = useRef(0);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const mine = ++token.current;
    setError("");
    if (!/\.docx$/i.test(file.name)) { setError(UNREADABLE_MESSAGE); return; }
    setPhase({ kind: "reading" });
    try {
      const doc = await readDocx(await file.arrayBuffer());
      const options: ImportOptions = { columns: 1, size: "body", notes: "page" };
      const plan = await makePlan(getDesign(), doc, options);
      if (mine !== token.current) return;
      setPhase({ kind: "ask", doc, options, plan, busy: false });
    } catch (e) {
      if (mine !== token.current) return;
      setPhase(null);
      setError(e instanceof DocxError ? e.message : UNREADABLE_MESSAGE);
    }
  };

  const change = async (next: Partial<ImportOptions>) => {
    if (phase?.kind !== "ask") return;
    const options = { ...phase.options, ...next };
    const mine = ++token.current;
    setPhase({ ...phase, options, busy: true });
    try {
      const plan = await makePlan(getDesign(), phase.doc, options);
      if (mine === token.current) setPhase({ kind: "ask", doc: phase.doc, options, plan, busy: false });
    } catch { if (mine === token.current) { setPhase(null); setError("The words could not be placed. Nothing was changed."); } }
  };

  const add = () => {
    if (phase?.kind !== "ask") return;
    // Plan again on the book as it is now, so anything changed while the summary was open is kept.
    const design = getDesign();
    const language = design.language ?? DEFAULT_LANGUAGE;
    const plan = planImport(design, phase.doc, phase.options, { measure: canvasMeasure, hyphenate: hyphenatorFor(language) });
    token.current++;
    setPhase(null);
    if (!plan.pagesUsed) { setError(plan.warning || "There was no room to add the words. Nothing was changed."); return; }
    commit(plan.design);
    say(`Added ${plural(plan.wordsPlaced, "word")} on ${plural(plan.pagesUsed, "page")}, from page ${plan.firstPageIndex + 1}.${plan.warning ? ` ${plan.warning}` : ""}${plan.notes.messages.length ? ` ${plan.notes.messages.join(" ")}` : ""} Press Undo at the top to reverse.`);
  };

  const cancel = () => { token.current++; setPhase(null); };

  return (
    <>
    <div className="space-y-3 rounded-md border border-border p-3" data-word-import>
      <div>
        <p className="text-sm font-medium">Import from Word</p>
        <p className="mt-1 text-xs text-muted-foreground">Bring a story from a Word file into the book as pages of text. Using Google Docs? Choose File, Download, Microsoft Word (.docx), then pick that file here.</p>
      </div>
      <input ref={input} type="file" hidden aria-label="Choose a Word file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; void pick(f); }} />
      {!phase && (
        <>
          <Button variant="outline" className="min-h-11 w-full" onClick={() => input.current?.click()}><FileText />Import from Word</Button>
          <TaskOutline id="word-import" current={0} />
        </>
      )}
      {error && <p role="alert" data-word-import-error className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive">{error}</p>}
      {phase?.kind === "reading" && <p className="text-sm text-muted-foreground" role="status">Reading your document...</p>}
      {phase?.kind === "ask" && <Summary phase={phase} onChange={(n) => void change(n)} onAdd={add} onCancel={cancel} />}
    </div>
    <BookTextBlock getDesign={getDesign} commit={commit} say={say} />
    </>
  );
}

function Summary({ phase, onChange, onAdd, onCancel }: { phase: Extract<Phase, { kind: "ask" }>; onChange: (o: Partial<ImportOptions>) => void; onAdd: () => void; onCancel: () => void }) {
  const { plan, options, doc, busy } = phase;
  const notes = importNotes(doc);
  const choice = (label: string, active: boolean, set: () => void) => (
    <Button size="sm" className="min-h-11 flex-1" variant={active ? "secondary" : "outline"} aria-pressed={active} disabled={busy} onClick={set}>{label}</Button>
  );
  return (
    <div className="space-y-3" role="group" aria-label="Import from Word">
      <TaskOutline id="word-import" current={1} />
      <p className="text-sm font-medium" role="status">{busy ? "Working out the pages..." : plan.pagesUsed || !plan.warning ? summaryLine(plan) : plan.warning}</p>
      <div>
        <p className="text-xs text-muted-foreground">Columns</p>
        <div className="mt-2 flex gap-2" role="group" aria-label="Columns">{choice("1 column", options.columns === 1, () => onChange({ columns: 1 }))}{choice("2 columns", options.columns === 2, () => onChange({ columns: 2 }))}</div>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Text size</p>
        <div className="mt-2 flex gap-2" role="group" aria-label="Text size">{choice("Body", options.size === "body", () => onChange({ size: "body" }))}{choice("Large, for children", options.size === "large", () => onChange({ size: "large" }))}</div>
      </div>
      {extractNotes(doc.paragraphs).notes.size > 0 && (
        <div>
          <p className="text-xs text-muted-foreground">Footnotes</p>
          <div className="mt-2 flex gap-2" role="group" aria-label="Footnotes">{choice("At the foot of the page", options.notes !== "end", () => onChange({ notes: "page" }))}{choice("At the end of the book", options.notes === "end", () => onChange({ notes: "end" }))}</div>
        </div>
      )}
      {!busy && plan.notes.messages.map((m) => <p key={m} data-word-import-warning role="status" className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive">{m}</p>)}
      {!busy && plan.warning && plan.pagesUsed > 0 && <p data-word-import-warning role="status" className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive">{plan.warning}</p>}
      {notes.map((n) => <p key={n} className="text-xs text-muted-foreground">{n}</p>)}
      <p className="text-xs text-muted-foreground">Your document never leaves this device.</p>
      <div className="flex gap-2">
        <Button size="sm" className="min-h-11" onClick={onAdd} disabled={busy || plan.pagesUsed === 0}>Add</Button>
        <Button size="sm" className="min-h-11" variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}
