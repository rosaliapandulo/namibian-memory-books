import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SIZES, getCover, PRICES_SHOWN, IS_TEST_PRICING, TEST_PRICE_NOTE, bookPriceCents, priceLabel, MIN_PAGES } from "@/lib/catalog";
import type { ShopProduct } from "@/lib/shop";
import { cn } from "@/lib/utils";
import { AUTH_BYPASS } from "@/lib/dev-auth";

/** Days / hours / minutes until a date (no ticking seconds, which distract from the page). Renders zeros on the server. */
export function Countdown({ to, className }: { to: string; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  const diff = now === null ? 0 : Math.max(0, new Date(to).getTime() - now);
  const parts = [
    { label: "Days", value: Math.floor(diff / 86_400_000) },
    { label: "Hrs", value: Math.floor(diff / 3_600_000) % 24 },
    { label: "Mins", value: Math.floor(diff / 60_000) % 60 },
  ];
  return (
    <div className={cn("flex items-start gap-2 sm:gap-3", className)} role="timer" aria-label="Countdown">
      {parts.map((p, i) => (
        <div key={p.label} className="flex items-start gap-2 sm:gap-3">
          {i > 0 && <span className="pt-1 text-2xl opacity-40 sm:text-3xl">:</span>}
          <div className="text-center">
            <div className={cn("font-sans text-3xl font-semibold tabular-nums sm:text-5xl", i === 0 && "text-primary")}>
              {String(p.value).padStart(2, "0")}
            </div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.2em] opacity-60">{p.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function fromPriceLabel(product: ShopProduct): string {
  if (!PRICES_SHOWN) return "Price to be confirmed";
  const cheapest = Math.min(...SIZES.map((s) => bookPriceCents({ size: s.id, cover: product.cover, pages: MIN_PAGES })));
  return `From ${priceLabel(cheapest)}`;
}

export function ProductCard({ product }: { product: ShopProduct }) {
  return (
    <Link to="/product/$slug" params={{ slug: product.slug }} className="group block">
      <div className="relative overflow-hidden rounded-md bg-muted">
        <img
          src={product.cardImage ?? product.images[0]}
          alt={product.name}
          loading="lazy"
          style={product.cardPosition ? { objectPosition: product.cardPosition } : undefined}
          className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
            {product.badge}
          </span>
        )}
        <span className="absolute inset-x-3 bottom-3 translate-y-2 rounded-md bg-background/95 py-2 text-center text-xs font-medium uppercase tracking-wider opacity-0 shadow-soft transition-all group-hover:translate-y-0 group-hover:opacity-100">
          Quick view
        </span>
      </div>
      <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        {getCover(product.cover)?.name}
      </p>
      <h3 className="mt-1 font-sans text-base font-medium leading-snug">{product.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{fromPriceLabel(product)}</p>
    </Link>
  );
}

/** Thin announcement strip above the header. Chips stay whole; phones get the short message on one line. */
export function PromoBar() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 bg-ink px-3 py-1.5 text-center text-[10px] font-medium uppercase tracking-[0.1em] text-ink-foreground sm:text-[11px] sm:tracking-[0.18em]">
      <span className="promo-long">Design online for free · Printed in Namibia · Delivered nationwide</span>
      <span className="sm:hidden">Printed in Namibia</span>
      {IS_TEST_PRICING && <span className="promo-chip rounded bg-gold px-2 py-0.5 text-ink">{TEST_PRICE_NOTE}</span>}
      {AUTH_BYPASS && <span className="promo-chip rounded bg-gold px-2 py-0.5 text-ink max-sm:hidden">Preview mode: sign-in off</span>}
    </div>
  );
}
