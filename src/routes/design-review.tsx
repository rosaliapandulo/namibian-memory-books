import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";

const OverviewPanel = lazy(() => import("@/components/admin/DesignReviewOverview"));
const TemplatesPanel = lazy(() => import("@/components/admin/TemplatesPanel"));
const AssetsPanel = lazy(() => import("@/components/admin/AssetsPanel"));

export const Route = createFileRoute("/design-review")({
  beforeLoad: () => {
    if (import.meta.env.MODE !== "demo" || import.meta.env["VITE_GOODNESS_DESIGN_REVIEW"] !== "1") throw notFound();
  },
  head: () => ({ meta: [{ title: "Seven-design review | Goodness Bindery" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: DesignReview,
});

const scenarios = [
  ["01", "Shop", "Compare the three covers, try a gallery, then switch to occasions."],
  ["02", "Homepage", "Open the linen sample. Check that it matches the featured cover."],
  ["03", "Templates", "Choose an occasion and a style, open a layout, then go back. Both filters should remain."],
  ["04", "Template Studio", "Change a layout, save the draft and reopen it. Review publishing without changing the public catalog."],
  ["05", "Asset Library", "Rename and archive a demo asset, then restore it. Keep download available and permanent deletion off."],
  ["06", "Book editor", "Open a blank sample book. Try focus mode, look at pages, and reopen a draft where you left it."],
  ["07", "Admin Overview", "Open a sample queue and check it matches the number shown on its dashboard card."],
] as const;
const action = "inline-flex min-h-11 items-center rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2";

function DesignReview() {
  const [panel, setPanel] = useState<"templates" | "assets" | "overview" | null>(null);
  return <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-8">
    <header className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mammon · review only</p>
      <h1 className="text-4xl md:text-5xl">Seven designs, one review</h1>
      <p className="max-w-prose text-muted-foreground">Try the storefront, editor and admin together. Admin changes use demo data in this browser. They don’t affect real products, assets or books.</p>
    </header>
    <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {scenarios.map(([number, title, text], i) => <li key={number} className="flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-5">
        <span className="text-xs font-semibold text-muted-foreground">{number}</span>
        <h2 className="text-2xl">{title}</h2><p className="grow text-sm text-muted-foreground">{text}</p>
        {i === 0 ? <Link className={action} to="/shop">Open Shop</Link>
          : i === 1 ? <Link className={action} to="/">Open homepage</Link>
          : i === 2 ? <Link className={action} to="/themes">Browse templates</Link>
          : i === 5 ? <Link className={action} to="/create" search={{ blank: true }}>Open editor</Link>
          : <button className={action} aria-controls="review-workspace" aria-expanded={panel === (i === 3 ? "templates" : i === 4 ? "assets" : "overview")} type="button" onClick={() => setPanel(i === 3 ? "templates" : i === 4 ? "assets" : "overview")}>Open {title}</button>}
      </li>)}
    </ol>
    <section id="review-workspace" aria-label="Admin review workspace" className="scroll-mt-8">
      {panel && <div className="space-y-5 rounded-xl border border-border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl">{panel === "templates" ? "Template Studio demo" : panel === "assets" ? "Asset Library demo" : "Admin Overview demo"}</h2>
          <button className={action} type="button" onClick={() => setPanel(null)}>Close demo</button>
        </div>
        <Suspense fallback={<p role="status">Opening demo workspace…</p>}>
          {panel === "templates" ? <TemplatesPanel demo /> : panel === "assets" ? <AssetsPanel demo /> : <OverviewPanel onOpen={setPanel} />}
        </Suspense>
      </div>}
    </section>
  </main>;
}
