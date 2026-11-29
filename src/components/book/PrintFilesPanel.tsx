import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Download, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BTN_FLAT } from "@/components/site/layout";
import type { StudioDesign } from "@/lib/book/studio";
import { checkPrintContract, type ImageSizes } from "@/lib/print/issues";
import { preflightSummary } from "@/lib/print/pdf/manifest";
import type { BuildProgress } from "@/lib/print/pdf/build";
import type { PrintFiles } from "@/lib/print/pdf/generate";

/** Makes the three files. Injected, so the panel can be tested without a browser canvas. */
export type PrintFilesGenerator = (opts: { onProgress: (p: BuildProgress) => void; signal: AbortSignal }) => Promise<PrintFiles>;

type State =
  | { status: "idle" }
  | { status: "working"; progress: BuildProgress | null }
  | { status: "ready"; files: PrintFiles }
  | { status: "error"; message: string };

/** Saves bytes as a file in the browser. The link is removed and the address released straight away. */
export function saveBytes(name: string, bytes: Uint8Array | string, type: string) {
  const blob = new Blob([bytes as BlobPart], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const PLAIN_ERRORS: [RegExp, string][] = [
  [/not on screen/i, "The pages are not on screen. Reload this page and try again."],
  [/too large/i, "A page is too large to draw in this browser. Try a computer with more memory."],
  [/photo or font could not be read/i, "A photo could not be read. Check that you are online and signed in, then try again."],
  [/memory|allocation|out of/i, "The browser ran out of memory. Close other tabs and try again."],
];
const plain = (e: unknown) => {
  const raw = e instanceof Error ? e.message : String(e);
  return PLAIN_ERRORS.find(([re]) => re.test(raw))?.[1] ?? "The files could not be made. Try again, or use Print / Save as PDF below.";
};

const SEVERITY_WORD = { block: "Serious problem", warn: "Warning", info: "Note" } as const;

export function PrintFilesPanel({ design, images, bleedMm, unconfirmed, generate, save = saveBytes }: {
  design: StudioDesign;
  images: ImageSizes;
  bleedMm: number;
  /** True while the print values have not been confirmed by the printer. */
  unconfirmed: boolean;
  generate: PrintFilesGenerator;
  save?: typeof saveBytes;
}) {
  const [state, setState] = useState<State>({ status: "idle" });
  const abort = useRef<AbortController | null>(null);
  const issues = useMemo(() => checkPrintContract(design, images), [design, images]);
  const counts = useMemo(() => ({ block: issues.filter((i) => i.severity === "block").length, warn: issues.filter((i) => i.severity === "warn").length, info: issues.filter((i) => i.severity === "info").length }), [issues]);
  useEffect(() => () => abort.current?.abort(), []);
  // A different bleed or book makes old files wrong: forget them.
  useEffect(() => { setState((s) => (s.status === "ready" ? { status: "idle" } : s)); }, [bleedMm, design]);

  async function make() {
    const ctl = new AbortController();
    abort.current = ctl;
    setState({ status: "working", progress: null });
    try {
      const files = await generate({ onProgress: (progress) => setState((s) => (s.status === "working" ? { status: "working", progress } : s)), signal: ctl.signal });
      if (!ctl.signal.aborted) setState({ status: "ready", files });
    } catch (e) {
      setState(ctl.signal.aborted ? { status: "idle" } : { status: "error", message: plain(e) });
    }
  }

  const working = state.status === "working";
  const ready = state.status === "ready" ? state.files : null;
  const p = state.status === "working" ? state.progress : null;
  const pct = p && p.total ? Math.round((p.done / p.total) * 100) : 0;
  const rows = [
    { key: "interior", title: "Interior PDF", text: "Every page of the book in one file, with crop marks, bleed and the page boxes set. Open it in a PDF viewer to check it.", file: ready?.interior, type: "application/pdf" },
    { key: "cover", title: "Cover PDF", text: "Back cover, spine and front cover laid flat in one file, with the wrap and fold marks.", file: ready?.cover, type: "application/pdf" },
    { key: "ticket", title: "Job ticket", text: "A small text file for the printer: sizes, bleed, spine, page count and the checks below.", file: ready ? { name: ready.ticket.name, bytes: ready.ticket.json } : undefined, type: "application/json" },
  ] as const;

  return (
    <section aria-labelledby="print-files-title" data-print-files-panel className="mx-auto mt-3 max-w-5xl rounded-[4px] border border-border bg-card p-4">
      <h2 id="print-files-title" className="font-display text-xl">Files for the printer</h2>
      {unconfirmed && (
        <p role="note" data-print-draft className="mt-2 flex items-start gap-2 text-sm text-warning-foreground dark:text-warning">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span><strong>Draft for the printer.</strong> The printer has not confirmed the sizes, the bleed, the paper or the spine yet, so these numbers are assumed. Every page carries a line outside the trim that says so.</span>
        </p>
      )}
      <p className="mt-2 text-sm text-muted-foreground">Text and artwork are drawn into each page as a 300 dpi picture, so the pages look exactly like the preview. Photos are used from your original files. Colours are RGB.</p>

      <div className="mt-3 text-sm" data-preflight-summary>
        <p role="status"><span className="font-medium">Checks before printing:</span> {preflightSummary(counts)}.{counts.block > 0 ? " You can still make the files, but a serious problem will print badly." : ""}</p>
        {issues.length > 0 && (
          <details className="mt-1">
            <summary className="min-h-11 cursor-pointer py-2">Show the checks ({issues.length})</summary>
            <ul className="space-y-1 pb-2">
              {issues.slice(0, 50).map((i) => <li key={i.id}><span className="font-medium">{SEVERITY_WORD[i.severity]}:</span> {i.message} <span className="text-muted-foreground">{i.fix}</span></li>)}
              {issues.length > 50 && <li className="text-muted-foreground">And {issues.length - 50} more. They are all in the job ticket.</li>}
            </ul>
          </details>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button className={BTN_FLAT} onClick={make} disabled={working} aria-busy={working}>
          {working ? <Loader2 className="animate-spin" aria-hidden="true" /> : <FileText aria-hidden="true" />}
          {ready ? "Make the files again" : "Make the files"}
        </Button>
        {working && <Button variant="outline" className={BTN_FLAT} onClick={() => abort.current?.abort()}>Cancel</Button>}
      </div>

      {working && (
        <div className="mt-3" role="status" aria-live="polite" data-print-progress>
          <p className="text-sm">{p ? `${p.part === "interior" ? "Interior" : "Cover"}: ${p.label}` : "Starting"}. Keep this page open.</p>
          <progress className="mt-1 h-2 w-full max-w-md" max={100} value={pct} aria-label="Progress making the files" />
        </div>
      )}
      {state.status === "error" && <p role="alert" data-print-error className="mt-3 text-sm text-destructive">{state.message}</p>}

      <ul className="mt-3 space-y-3">
        {rows.map((r) => (
          <li key={r.key} className="flex flex-wrap items-center gap-3" data-print-file={r.key}>
            <div className="min-w-0 flex-1 basis-64">
              <p className="font-medium">{r.title}</p>
              <p className="text-sm text-muted-foreground">{r.text}</p>
            </div>
            <Button variant="outline" className={BTN_FLAT} disabled={!r.file} onClick={() => r.file && save(r.file.name, r.file.bytes, r.type)} aria-label={`Download ${r.title.toLowerCase()}`}>
              <Download aria-hidden="true" />Download
            </Button>
          </li>
        ))}
      </ul>
      {!ready && !working && <p className="mt-2 text-sm text-muted-foreground">Press &quot;Make the files&quot; first. A big book can take a few minutes.</p>}
    </section>
  );
}
