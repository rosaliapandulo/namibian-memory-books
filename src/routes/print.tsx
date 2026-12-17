import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrintSheets } from "@/components/book/PrintSheets";
import { PrintFilesPanel, type PrintFilesGenerator } from "@/components/book/PrintFilesPanel";
import { TaskOutline } from "@/components/book/TaskOutline";
import { supabase } from "@/integrations/supabase/client";
import { loadLocalDraft } from "@/lib/book/local-draft";
import { migrateStudio, type StudioDesign } from "@/lib/book/studio";
import { BLEED_OPTIONS_MM, clampBleed, DEFAULT_BLEED_MM, PRINT_SPEC_CONFIRMED, printSequence, sheetSize } from "@/lib/book/print-spec";
import type { RenderImage } from "@/lib/book/types";
import { PRINT_CONTRACT } from "@/lib/print/contract";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import { BTN_FLAT, PAGE_NARROW, PAGE_PAD } from "@/components/site/layout";

export const Route = createFileRoute("/print")({
  validateSearch: (search: Record<string, unknown>): { order?: string; bleed?: number } => ({
    ...(typeof search["order"] === "string" ? { order: search["order"] } : {}),
    ...(search["bleed"] !== undefined ? { bleed: clampBleed(search["bleed"]) } : {}),
  }),
  head: () => ({ meta: [{ title: "Print file | Goodness Bindery" }, { name: "robots", content: "noindex" }] }),
  component: PrintPage,
});

type Loaded = { bookId: string; title: string; design: StudioDesign; images: Record<string, RenderImage> };

/** Size of a stored photo, falling back to a square when the browser cannot read it. */
async function imageSize(blob: Blob): Promise<{ width: number; height: number }> {
  try {
    const bmp = await createImageBitmap(blob);
    const size = { width: bmp.width, height: bmp.height };
    bmp.close();
    return size;
  } catch {
    return { width: 1024, height: 1024 };
  }
}

/** The book being edited in this browser. */
async function loadFromDraft(urls: string[]): Promise<Loaded> {
  const draft = await loadLocalDraft();
  if (!draft?.studio) throw new Error("There is no book in this browser to print. Design one first.");
  const design = migrateStudio(draft);
  const images: Record<string, RenderImage> = {};
  for (const p of draft.photos) {
    const url = URL.createObjectURL(p.file);
    urls.push(url);
    images[p.id] = { id: p.id, url, ...(await imageSize(p.file)) };
  }
  return { bookId: draft.draftId ?? "local-draft", title: design.front.title || draft.title || "Untitled book", design, images };
}

/** An ordered book: the design snapshot and signed links to its original photos (administrators or the owner). */
async function loadFromOrder(orderItemId: string): Promise<Loaded> {
  const { data: item, error } = await supabase.from("order_items").select("id, title, design_snapshot, images").eq("id", orderItemId).maybeSingle();
  if (error || !item) throw new Error("This order item was not found, or you do not have access to it.");
  if (!item.design_snapshot) throw new Error("This order item has no saved design.");
  const rows = (Array.isArray(item.images) ? item.images : []) as { id: string; storage_path: string; width?: number | null; height?: number | null }[];
  const signed = rows.length ? await supabase.storage.from("photos").createSignedUrls(rows.map((r) => r.storage_path), 3600) : { data: [], error: null };
  if (signed.error) throw new Error("The photos could not be opened. Check that you are signed in as an administrator.");
  const images: Record<string, RenderImage> = {};
  rows.forEach((r, i) => {
    const url = signed.data?.[i]?.signedUrl;
    if (url) images[r.id] = { id: r.id, url, width: r.width ?? 1024, height: r.height ?? 1024 };
  });
  const design = migrateStudio({ studio: item.design_snapshot as unknown as StudioDesign, title: item.title, order: [], layouts: [] } as never);
  return { bookId: `order-${orderItemId.slice(0, 8)}`, title: item.title, design, images };
}

/** The "Files for the printer" panel. The PDF code is loaded only when the files are made, so the print page opens as fast as before. */
function PrintFilesSection({ loaded, bleed }: { loaded: Loaded; bleed: number }) {
  const sizes = useMemo(() => Object.fromEntries(Object.values(loaded.images).map((i) => [i.id, { width: i.width, height: i.height }])), [loaded.images]);
  const generate = useCallback<PrintFilesGenerator>(async ({ onProgress, signal }) => {
    const [{ generatePrintFiles }, { createDomRasterizer }] = await Promise.all([import("@/lib/print/pdf/generate"), import("@/lib/print/pdf/rasterize")]);
    return generatePrintFiles({ bookId: loaded.bookId, title: loaded.title, design: loaded.design, images: sizes, bleedMm: bleed, rasterizer: createDomRasterizer(), onProgress, signal });
  }, [loaded.bookId, loaded.title, loaded.design, sizes, bleed]);
  return <PrintFilesPanel design={loaded.design} images={sizes} bleedMm={bleed} unconfirmed={PRINT_CONTRACT.unconfirmed || !PRINT_SPEC_CONFIRMED} generate={generate} />;
}

function PrintPage() {
  const search = Route.useSearch();
  const [bleed, setBleed] = useState<number>(search.bleed ?? DEFAULT_BLEED_MM);
  const [state, setState] = useState<{ status: "loading" } | { status: "error"; message: string } | ({ status: "ready" } & Loaded)>({ status: "loading" });
  const urls = useRef<string[]>([]);

  useEffect(() => {
    const created = urls.current;
    let cancelled = false;
    (search.order && !AUTH_BYPASS ? loadFromOrder(search.order) : loadFromDraft(created))
      .then((loaded) => { if (!cancelled) setState({ status: "ready", ...loaded }); })
      .catch((err: unknown) => { if (!cancelled) setState({ status: "error", message: err instanceof Error ? err.message : "Could not load the book." }); });
    return () => { cancelled = true; created.forEach((u) => URL.revokeObjectURL(u)); created.length = 0; };
  }, [search.order]);

  if (state.status === "loading") return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin motion-reduce:animate-none" aria-label="Loading" /></div>;
  if (state.status === "error") {
    return <div className={`${PAGE_NARROW} ${PAGE_PAD}`}><h1 className="text-4xl">Print file</h1><p role="alert" className="mt-4 text-muted-foreground">{state.message}</p><Button asChild className={`mt-6 ${BTN_FLAT}`}><Link to="/create" search={{}}>Back to the editor</Link></Button></div>;
  }
  const { trimMm, trimHeightMm, sheetMm, sheetHeightMm } = sheetSize(state.design.sizeId, bleed);
  const sheets = printSequence(state.design).length;
  const emptySpaces = state.design.pages.reduce((n, pg) => n + pg.slots.filter((sl) => !sl.imageId).length, 0);
  const blankPages = state.design.pages.filter((pg) => pg.slots.length > 0 && pg.slots.every((sl) => !sl.imageId) && !pg.text && !pg.items?.length).length;
  return (
    <div className="print-root min-h-screen bg-muted/40">
      <div className="print-toolbar sticky top-0 z-10 border-b border-border bg-background px-4 py-3">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl">Print file</h1>
            <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">{state.title}</span> · {sheets} sheets (front cover, {state.design.pages.length} pages, back cover) · finished size {trimMm} × {trimHeightMm} mm · sheet {sheetMm} × {sheetHeightMm} mm with bleed</p>
          </div>
          <label className="text-sm">Bleed{" "}
            <select aria-label="Bleed" value={bleed} onChange={(e) => setBleed(Number(e.target.value))} className="ml-1 h-11 rounded-[4px] border border-input bg-background px-2">
              {BLEED_OPTIONS_MM.map((b) => <option key={b} value={b}>{b === 0 ? "None" : `${b} mm`}</option>)}
            </select>
          </label>
          <Button className={BTN_FLAT} onClick={() => window.print()}><Printer />Print / Save as PDF</Button>
        </div>
        {state.design.pages.some((pg) => pg.spread?.items.length) && <p role="note" className="mx-auto mt-2 max-w-5xl text-sm text-muted-foreground">This book has pictures across the fold. Each half stops exactly at the fold and gets bleed on the outer edges only. Tell the printer to use a layflat binding: with a glued spine, a few millimetres next to the fold disappear into the spine.</p>}
        {emptySpaces > 0 && <p role="status" className="mx-auto mt-2 max-w-5xl text-sm text-warning-foreground dark:text-warning">{emptySpaces} empty photo {emptySpaces === 1 ? "space" : "spaces"} will print as plain paper{blankPages > 0 ? `, including ${blankPages} blank ${blankPages === 1 ? "page" : "pages"}` : ""}.</p>}
        <p className="mx-auto mt-2 max-w-5xl text-sm text-muted-foreground">In the print window choose &quot;Save as PDF&quot;, margins &quot;None&quot;, scale 100% and turn on &quot;Background graphics&quot;. Sizes and bleed follow an assumed specification until the print partner confirms its own. The dashed red line (on screen only) marks the trim.</p>
        <TaskOutline id="print-file" auto={false} current={1} className="mx-auto mt-1 block max-w-5xl" />
      </div>
      <div className="print-toolbar px-4 pt-4"><PrintFilesSection loaded={state} bleed={bleed} /></div>
      <div className="p-4"><PrintSheets design={state.design} images={state.images} bleedMm={bleed} showGuides /></div>
    </div>
  );
}
