import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  COVERS,
  DELIVERY_OPTIONS,
  MAX_PAGES,
  MIN_PAGES,
  PAGE_STEP,
  SIZES,
} from "@/lib/catalog";
import { usePriceSettings, usePricesShown } from "@/lib/pricing/price-store";
import { coverSurchargeLabel, deliveryPriceLabel, moneyLabel } from "@/lib/pricing/price-display";
import { sizeOutline } from "@/lib/size-outline";
import { PAGE_COUNTS, describeCounts } from "@/lib/book/trims";
import { BLOCK_GAP, BTN_FLAT, CARD, PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Photo book sizes and prices in N$ | Goodness Bindery" },
      {
        name: "description",
        content:
          "Prices in Namibian dollars for every photo book size, cover and page count, plus nationwide courier delivery.",
      },
      { property: "og:title", content: "Photo book sizes and prices | Goodness Bindery" },
      { property: "og:description", content: "Book sizes, cover types, page counts and delivery options." },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  const settings = usePriceSettings();
  const pricesShown = usePricesShown();
  return (
    <div className={`${PAGE_WIDTH} ${PAGE_PAD}`}>
      <p className="eyebrow text-xs! text-primary-deep">Sizes and pricing</p>
      <h1 className="mt-3 text-5xl md:text-6xl">Sizes and prices, in N$</h1>
      <p className="mt-4 max-w-[65ch] text-lg text-muted-foreground">
        Every photo book starts with {MIN_PAGES} pages. Add pages in blocks of {PAGE_STEP}, up to {MAX_PAGES}. A children&apos;s book has {describeCounts(PAGE_COUNTS.children)} pages.
        {pricesShown ? "" : " Prices are not set yet."}
      </p>

      {!pricesShown && (
        <p className="mt-2 max-w-xl text-muted-foreground">
          <Link to="/contact" className="underline underline-offset-4">Ask us for a quote</Link> and we will reply with the price for your book.
        </p>
      )}

      <p className="mt-12 text-sm text-muted-foreground">Every outline below is drawn to the same scale, so you can compare the sizes.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {SIZES.map((s) => {
          const o = sizeOutline(s);
          const kind = s.kinds.includes("photo") ? "photo" : "children";
          const fromPages = PAGE_COUNTS[kind][0];
          return (
          <div key={s.id} className={`${CARD} flex flex-col p-4 md:p-6`}>
            <div role="img" aria-label={`${s.name} drawn to scale, ${s.dimensions}`} className="flex aspect-square w-full items-center justify-center bg-background">
              <div
                className="border border-foreground bg-card"
                style={{ width: `${o.widthPct * 0.82}%`, height: `${o.heightPct * 0.82}%` }}
              />
            </div>
            <h2 className="mt-6 text-2xl md:text-3xl">{s.name}</h2>
            <p className="text-sm text-muted-foreground">{s.dimensions}</p>
            <p className="mt-3 flex-1 text-sm text-muted-foreground">{s.description}</p>
            <div className="mt-5 border-t border-border pt-4">
              {typeof settings.sizes[s.id]?.baseCents === "number" && (
                <p className="font-display text-3xl">{moneyLabel(settings.sizes[s.id]!.baseCents!)}</p>
              )}
              <p className="text-xs text-muted-foreground">
                {fromPages} pages{typeof settings.sizes[s.id]?.baseCents === "number" && typeof settings.sizes[s.id]?.extraPer10PagesCents === "number" ? ` · + ${moneyLabel(settings.sizes[s.id]!.extraPer10PagesCents!)} per extra ${PAGE_STEP} pages` : ""}
              </p>
            </div>
          </div>
          );
        })}
      </div>

      <div className={`${BLOCK_GAP} grid gap-12 md:grid-cols-2`}>
        <section>
          <h2 className="text-2xl md:text-3xl">Covers</h2>
          <ul className={`${CARD} mt-5 divide-y divide-border`}>
            {COVERS.map((c) => (
              <li key={c.id} className="flex items-start justify-between gap-4 p-5">
                <div>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-sm text-muted-foreground">{c.description}</p>
                </div>
                {coverSurchargeLabel(settings, c.id) && (
                  <span className="shrink-0 font-display text-xl">{coverSurchargeLabel(settings, c.id)}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">Delivery</h2>
          <ul className={`${CARD} mt-5 divide-y divide-border`}>
            {DELIVERY_OPTIONS.map((d) => (
              <li key={d.id} className="flex items-start justify-between gap-4 p-5">
                <div>
                  <p className="font-medium">{d.name}</p>
                  <p className="text-sm text-muted-foreground">{d.description}</p>
                </div>
                {deliveryPriceLabel(settings, d.id) && (
                  <span className="shrink-0 font-display text-xl">{deliveryPriceLabel(settings, d.id)}</span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            You pay by bank transfer. After you place your order we send you our bank details, and your book goes to print once your payment is confirmed.
          </p>
        </section>
      </div>

      <div className={`${BLOCK_GAP} border-t border-border pt-12 text-center`}>
        <h2 className="text-3xl md:text-4xl">Start your book</h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Your design saves automatically in this browser, so you can come back and keep editing on the same device.
        </p>
        <Button asChild size="lg" className={`mt-6 ${BTN_FLAT}`}>
          <Link to="/occasions">Start your book</Link>
        </Button>
      </div>
    </div>
  );
}
