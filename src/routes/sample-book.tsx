import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { StudioCoverView, StudioPageView } from "@/components/book/StudioBook";
import { useBookFlow } from "@/components/book/useBookFlow";
import { getInteriorData } from "@/lib/book/design-templates";
import { pageNumberFor } from "@/lib/book/page-extras";
import { spreadHalf } from "@/lib/book/spread";
import { buildSampleBook, SAMPLE_BOOK_IDS, type SampleBookId } from "@/lib/book/sample-book-registry";
import { templateImages, templateToDesign } from "@/lib/book/template-data";
import type { StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";

type Search = { book?: SampleBookId; source?: "builder" | "template" };

export const Route = createFileRoute("/sample-book")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(SAMPLE_BOOK_IDS.includes(s["book"] as SampleBookId) ? { book: s["book"] as SampleBookId } : {}),
    ...(s["source"] === "template" ? { source: "template" as const } : {}),
  }),
  head: () => ({ meta: [{ title: "Sample book review | Goodness Bindery" }, { name: "robots", content: "noindex" }] }),
  component: SampleBookReview,
});

type Sheet = { key: string; label: string; kind: "front" | "back" | "page"; index: number };

/** Dev review page: a sample book built as plain data, drawn by the same page renderer the editor, the flip book and print use. */
function SampleBookReview() {
  const search = Route.useSearch();
  const id = search.book ?? "namibia-sample-magazine";
  const fromTemplate = search.source === "template";
  const { design, images } = useMemo((): { design: StudioDesign; images: Record<string, RenderImage> } => {
    const built = buildSampleBook(id);
    const data = fromTemplate ? getInteriorData(id) : undefined;
    return data ? { design: templateToDesign(data), images: templateImages(data) } : { design: built.design, images: built.images };
  }, [id, fromTemplate]);

  const sheets = useMemo<Sheet[]>(() => [
    { key: "front", label: "Front cover", kind: "front", index: -1 },
    ...design.pages.map((_, index): Sheet => ({ key: `p${index}`, label: `Page ${index + 1}`, kind: "page", index })),
    { key: "back", label: "Back cover", kind: "back", index: -1 },
  ], [design]);
  // Position 0 is the front cover alone, then one position per spread (pages 1-2, 3-4, ...), then the back cover alone.
  const spreads = Math.ceil(design.pages.length / 2);
  const last = spreads + 1;
  const [position, setPosition] = useState(0);
  useEffect(() => setPosition(0), [id, fromTemplate]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setPosition((p) => Math.min(last, p + 1));
      if (e.key === "ArrowLeft") setPosition((p) => Math.max(0, p - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  const flow = useBookFlow(design);
  const view = (sheet: Sheet) => sheet.kind === "page"
    ? <StudioPageView palette={design.palette} flow={flow} language={design.language} font={design.front.font} page={design.pages[sheet.index]!} images={images} pageNumber={pageNumberFor(design, sheet.index)} spreadHalf={spreadHalf(design, sheet.index)} />
    : <StudioCoverView palette={design.palette} flow={flow} language={design.language} cover={sheet.kind === "front" ? design.front : design.back} images={images} binding={design.binding} />;
  const shown: Sheet[] = position === 0 ? [sheets[0]!] : position === last ? [sheets[sheets.length - 1]!] : [sheets[(position - 1) * 2 + 1]!, sheets[(position - 1) * 2 + 2]].filter((s): s is Sheet => !!s && s.kind === "page");
  const jump = (sheet: Sheet) => setPosition(sheet.kind === "front" ? 0 : sheet.kind === "back" ? last : Math.floor(sheet.index / 2) + 1);
  const label = position === 0 ? "Front cover" : position === last ? "Back cover" : shown.map((s) => s.label).join(" and ");

  return (
    <main className="mx-auto max-w-6xl px-4 py-8" data-sample-book={id}>
      <p className="text-xs uppercase tracking-widest text-muted-foreground">Developer review page. Not linked from the site.</p>
      <h1 className="mt-1 text-3xl">Sample book review</h1>
      <nav aria-label="Sample books" className="mt-4 flex flex-wrap gap-2 text-sm">
        {SAMPLE_BOOK_IDS.map((b) => (
          <Link key={b} to="/sample-book" search={{ book: b, ...(fromTemplate ? { source: "template" as const } : {}) }} aria-current={b === id ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-md border px-3 py-1.5 ${b === id ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{buildSampleBook(b).name}</Link>
        ))}
        <Link to="/sample-book" search={{ book: id, ...(fromTemplate ? {} : { source: "template" as const }) }} className="ml-auto inline-flex min-h-11 items-center rounded-md border border-border px-3 py-1.5">
          {fromTemplate ? "Showing: stored template data" : "Showing: builder"}
        </Link>
      </nav>

      <section aria-label="Flip through" className="mt-6">
        <div className="flex items-center justify-between gap-3 text-sm">
          <button type="button" className="min-h-11 rounded-md border border-border px-3 py-1.5 disabled:opacity-40" disabled={position === 0} onClick={() => setPosition(position - 1)}>Previous</button>
          <p aria-live="polite" className="font-medium">{label}</p>
          <button type="button" className="min-h-11 rounded-md border border-border px-3 py-1.5 disabled:opacity-40" disabled={position === last} onClick={() => setPosition(position + 1)}>Next</button>
        </div>
        <div className={`mt-4 ${shown.length === 2 ? "studio-open-book mx-auto max-w-[980px]" : "mx-auto max-w-[480px]"}`}>
          {shown.map((s) => <div key={s.key} className="min-w-0">{view(s)}</div>)}
        </div>
      </section>

      <section aria-label="Contact sheet" className="mt-10">
        <h2 className="text-xl">Contact sheet</h2>
        <ol className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {sheets.map((s) => (
            <li key={s.key}>
              <button type="button" onClick={() => { jump(s); window.scrollTo({ top: 0 }); }} className="block w-full text-left" aria-label={`Open ${s.label}`}>
                <div className="pointer-events-none overflow-hidden rounded-sm shadow-sm ring-1 ring-border">{view(s)}</div>
                <span className="mt-1 block text-[11px] text-muted-foreground">{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
