import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  COVERS,
  DELIVERY_OPTIONS,
  MAX_PAGES,
  MIN_PAGES,
  PAGE_STEP,
  SIZES,
  priceLabel,
  PRICES_SHOWN,
  IS_TEST_PRICING,
} from "@/lib/catalog";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Photo book sizes & prices in N$ — Namibian Memory Books" },
      {
        name: "description",
        content:
          "Transparent Namibian dollar pricing for every photo book size, cover and page count, plus nationwide courier delivery.",
      },
      { property: "og:title", content: "Photo book sizes & prices — Namibian Memory Books" },
      { property: "og:description", content: "Book sizes, cover types, page counts and delivery options." },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  return (
    <div className="container-page py-12 md:py-20">
      <p className="eyebrow text-primary-deep">Sizes & pricing</p>
      <h1 className="mt-3 text-5xl md:text-6xl">Sizes & prices, in N$</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        Every book starts with {MIN_PAGES} pages. Add pages in blocks of {PAGE_STEP}, up to {MAX_PAGES}.
        {" "}{IS_TEST_PRICING ? "These are test prices while final prices are confirmed with our printing partner. They are not final." : PRICES_SHOWN ? "Prices include VAT." : "Final prices are being confirmed with our printing partner and will be shown here soon."}
      </p>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SIZES.map((s) => (
          <div key={s.id} className="flex flex-col rounded-lg border border-border bg-card p-6 shadow-soft">
            <div className="flex h-28 items-end justify-center">
              <div
                className="bg-dune rounded-r-sm shadow-book"
                style={{ aspectRatio: String(s.aspect), height: s.id === "square-30" ? "100%" : "78%" }}
              />
            </div>
            <h2 className="mt-6 text-3xl">{s.name}</h2>
            <p className="text-sm text-muted-foreground">{s.dimensions}</p>
            <p className="mt-3 flex-1 text-sm text-muted-foreground">{s.description}</p>
            <div className="mt-5 border-t border-border pt-4">
              <p className="font-display text-3xl">{priceLabel(s.basePriceCents)}</p>
              <p className="text-xs text-muted-foreground">
                {MIN_PAGES} pages{PRICES_SHOWN ? ` · + ${priceLabel(s.extraPer10PagesCents)} per extra ${PAGE_STEP} pages` : ""}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="text-3xl">Covers</h2>
          <ul className="mt-5 divide-y divide-border rounded-lg border border-border bg-card">
            {COVERS.map((c) => (
              <li key={c.id} className="flex items-start justify-between gap-4 p-5">
                <div>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-sm text-muted-foreground">{c.description}</p>
                </div>
                <span className="shrink-0 font-display text-xl">
                  {PRICES_SHOWN ? (c.surchargeCents ? `+ ${priceLabel(c.surchargeCents)}` : "Included") : "To be confirmed"}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-3xl">Delivery</h2>
          <ul className="mt-5 divide-y divide-border rounded-lg border border-border bg-card">
            {DELIVERY_OPTIONS.map((d) => (
              <li key={d.id} className="flex items-start justify-between gap-4 p-5">
                <div>
                  <p className="font-medium">{d.name}</p>
                  <p className="text-sm text-muted-foreground">{d.description}</p>
                </div>
                <span className="shrink-0 font-display text-xl">
                  {PRICES_SHOWN ? (d.priceCents ? priceLabel(d.priceCents) : "Free") : "To be confirmed"}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            You pay by bank transfer. After you place your order we send you our bank details, and your book goes to print once your payment is confirmed.
          </p>
        </section>
      </div>

      <div className="mt-16 rounded-lg bg-ink-grad p-8 text-center text-ink-foreground md:p-12">
        <h2 className="text-4xl">Ready when you are</h2>
        <p className="mx-auto mt-3 max-w-md text-ink-muted">
          Your design saves automatically in this browser, so you can come back and keep editing on the same device.
        </p>
        <Button asChild variant="hero" size="lg" className="mt-6">
          <Link to="/occasions">Start your book</Link>
        </Button>
      </div>
    </div>
  );
}
