import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";

const OverviewPanel = lazy(() => import("@/components/admin/DesignReviewOverview"));
const TemplatesPanel = lazy(() => import("@/components/admin/TemplatesPanel"));
const AssetsPanel = lazy(() => import("@/components/admin/AssetsPanel"));

export const Route = createFileRoute("/design-review")({
  beforeLoad: () => {
    if (import.meta.env.MODE !== "demo" || import.meta.env["VITE_GOODNESS_DESIGN_REVIEW"] !== "1") throw notFound();
  },
  head: () => ({ meta: [{ title: "Goodness Bindery review and tester walkthrough" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: DesignReview,
});

const scenarios = [
  ["01", "Shop", "Compare the three covers, try a gallery, then switch to occasions."],
  ["02", "Homepage", "Open the linen sample. Check that it matches the featured cover."],
  ["03", "Templates", "Choose an occasion and a style, open a layout, then go back. Both filters should remain."],
  ["04", "Template Studio", "Move or resize a frame on one page, save the draft, then reopen it and compare the preview."],
  ["05", "Asset Library", "Check usage, rename or archive a demo asset, then restore it. Existing references should keep working."],
  ["06", "Book editor", "Try a sample crop, turn pages in the page tray, reopen a draft, then compare Reading view and Print proof."],
  ["07", "Admin Overview", "Open a sample queue and check it matches the number shown on its dashboard card."],
] as const;
const action = "inline-flex min-h-11 items-center rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2";

function DesignReview() {
  const [panel, setPanel] = useState<"templates" | "assets" | "overview" | null>(null);
  return <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-8">
    <header className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mammon · review only</p>
      <h1 className="text-4xl md:text-5xl">Goodness Bindery review</h1>
      <p className="max-w-prose text-muted-foreground">Try the storefront, editor and admin together. Admin changes use demo data in this browser. They don’t affect real products, assets or books.</p>
    </header>
    <details className="rounded-xl border border-border bg-card p-5" open>
      <summary className="cursor-pointer text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2">Independent tablet walkthrough</summary>
      <p className="mt-2 max-w-prose text-sm text-muted-foreground">Use sample photos in a fresh browser profile on the tablet. Try each step without coaching first. Repeat with a keyboard on a laptop.</p>
      <ol className="mt-3 max-w-prose list-decimal space-y-2 pl-6 text-sm">
        <li>Open the homepage sample and turn to an inside spread. Choose <strong>Start this book</strong> and check the selected format carries over. In a separate draft, try a theme from Templates.</li>
        <li>Add one photo to the cover and one inside. Select the photo, open Crop, trim an edge and pan the photo, then apply and Undo. The frame should not move.</li>
        <li>Apply a crop again. Swipe the page tray, then reorder two identifiable pages. Save, reload in the same browser and reopen the draft; check the crop, page order and active spread.</li>
        <li>Compare Reading view with Print proof. If a task fails or is hard to find, record the step, device, browser, expected result, what happened and a screenshot.</li>
      </ol>
      <p className="mt-3 text-xs text-muted-foreground">This is a test checklist, not tablet sign-off or print approval.</p>
    </details>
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
