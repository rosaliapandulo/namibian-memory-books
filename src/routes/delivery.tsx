import { createFileRoute, Link } from "@tanstack/react-router";
import { DELIVERY_OPTIONS } from "@/lib/catalog";
import { usePriceSettings } from "@/lib/pricing/price-store";
import { deliveryPriceLabel } from "@/lib/pricing/price-display";
import { ORDER_DEADLINES } from "@/lib/business";
import { CARD, PAGE_NARROW, PAGE_PAD } from "@/components/site/layout";

export const Route = createFileRoute("/delivery")({
  head: () => ({
    meta: [
      { title: "Delivery & order dates | Goodness Bindery" },
      {
        name: "description",
        content: "Delivery options across Namibia and last order dates for holidays.",
      },
      { property: "og:title", content: "Delivery & order dates | Goodness Bindery" },
      {
        property: "og:description",
        content: "Delivery options across Namibia and last order dates for holidays.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DeliveryPage,
});

function DeliveryPage() {
  const priceSettings = usePriceSettings();
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = ORDER_DEADLINES.filter((d) => d.orderBy >= today);
  return (
    <section className={`${PAGE_NARROW} ${PAGE_PAD}`}>
      <p className="eyebrow text-xs! text-primary-deep">Delivery</p>
      <h1 className="mt-3 text-4xl md:text-5xl">Delivery and order dates</h1>
      <p className="mt-4 max-w-[65ch] text-lg text-muted-foreground">
        Every book is printed to order. Delivery times below start once your book has been printed.
      </p>

      <h2 className="mt-12 text-2xl md:text-3xl">Delivery options</h2>
      <ul className={`${CARD} mt-4 divide-y divide-border`}>
        {DELIVERY_OPTIONS.map((d) => (
          <li
            key={d.id}
            className="flex items-start justify-between gap-4 p-5"
          >
            <span>
              <span className="block font-medium">{d.name}</span>
              <span className="block text-sm text-muted-foreground">{d.description}</span>
            </span>
            {deliveryPriceLabel(priceSettings, d.id) && (
              <span className="shrink-0 text-sm">{deliveryPriceLabel(priceSettings, d.id)}</span>
            )}
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl md:text-3xl">Last order dates</h2>
      {upcoming.length > 0 ? (
        <table className={`${CARD} mt-4 w-full overflow-hidden text-left text-sm`}>
          <caption className="sr-only">Last dates to order</caption>
          <thead className="bg-secondary/50 text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">For</th>
              <th scope="col" className="px-2 py-3 font-medium">Service</th>
              <th scope="col" className="px-4 py-3 font-medium">Order by</th>
            </tr>
          </thead>
          <tbody>
            {upcoming.map((d) => (
              <tr key={d.label + d.service} className="border-t border-border">
                <th scope="row" className="px-4 py-3 font-normal">{d.label}</th>
                <td className="px-2 py-3">{d.service}</td>
                <td className="px-4 py-3">
                  {new Date(d.orderBy).toLocaleDateString("en-NA", {
                    weekday: "short",
                    day: "numeric",
                    month: "long",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="mt-4 text-muted-foreground">
          No holiday deadlines are coming up. Need a book by a certain date?{" "}
          <Link to="/contact" className="underline">
            Ask us
          </Link>{" "}
          before you order.
        </p>
      )}
    </section>
  );
}
