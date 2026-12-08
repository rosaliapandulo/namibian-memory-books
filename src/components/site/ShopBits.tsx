import type { ReactNode } from "react";
import { BookCoverArtwork } from "@/components/site/BookCoverArtwork";
import { Link } from "@tanstack/react-router";
import { SIZES, getCover } from "@/lib/catalog";
import { PAGE_COUNTS } from "@/lib/book/trims";
import { usePriceSettings, usePricesShown } from "@/lib/pricing/price-store";
import { lineUnitCents, type PriceSettings } from "@/lib/pricing/pricing-model";
import { moneyLabel } from "@/lib/pricing/price-display";
import type { ShopProduct } from "@/lib/shop";
import { AUTH_BYPASS } from "@/lib/dev-auth";

/** "From N$ x" once the admin has priced this cover and at least one size; otherwise null (show nothing). */
export function fromPriceLabel(product: ShopProduct, settings: PriceSettings): string | null {
  const kind = product.kind ?? "photo";
  const prices = SIZES.filter((s) => s.kinds.includes(kind)).map((s) => lineUnitCents(settings, { size: s.id, cover: product.cover, pages: PAGE_COUNTS[kind][0]!, kind })).filter((n): n is number => n !== null);
  return prices.length ? `From ${moneyLabel(Math.min(...prices))}` : null;
}

export function ProductCard({ product, showImage = true, artwork }: { product: ShopProduct; showImage?: boolean; artwork?: ReactNode }) {
  const settings = usePriceSettings();
  const pricesShown = usePricesShown();
  const cardImage = product.cardImage ?? product.images[0]!;
  const fromPrice = pricesShown ? fromPriceLabel(product, settings) : null;
  return (
    <Link to="/product/$slug" params={{ slug: product.slug }} className="group block rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background">
      {artwork ?? (showImage && (product.cover === "linen" ? (
        <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-xl bg-paper px-6">
          <div className="relative w-[82%] max-w-60 rotate-[-5deg]" aria-hidden="true">
            <div className="absolute -bottom-[4%] inset-x-[2%] h-[12%] rounded-b-sm bg-[#e2d7bf] shadow-[0_10px_15px_-4px_#2e1d1060]" />
            <div className="absolute inset-y-0 -left-[4%] w-[8%] rounded-l-sm bg-gradient-to-r from-[#9f8e70] to-[#c6b28c]" />
            <BookCoverArtwork title="Our wedding" photo="/samples/thumb/wedding-field.webp" tone="linen" />
          </div>
          <span className="absolute bottom-2 right-2 rounded-full bg-background/90 px-2 py-1 text-xs text-muted-foreground">Cover illustration</span>
        </div>
      ) : <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-paper">
        <img
          src={cardImage.src}
          srcSet={cardImage.srcSet}
          sizes={cardImage.srcSet ? "(min-width: 1264px) 282px, (min-width: 768px) 23vw, 45vw" : undefined}
          alt={product.name}
          width={800}
          height={1000}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: product.cardPosition ?? cardImage.position }}
          className="h-full w-full object-cover"
        />
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-[4px] bg-gold-soft px-3 py-1 text-xs font-medium text-gold-soft-foreground">
            {product.badge}
          </span>
        )}
      </div>))}
      {!showImage && product.badge && <p className="text-xs text-muted-foreground">{product.badge}</p>}
      <p className="mt-4 text-xs font-medium uppercase leading-[1.4] tracking-[0.14em] text-muted-foreground">
        {getCover(product.cover)?.name}
      </p>
      <h3 className="mt-1 font-display text-[22px] font-medium leading-[1.25] underline-offset-4 group-hover:underline group-focus-visible:underline">{product.name}</h3>
      {fromPrice && <p className="mt-1 text-sm tabular-nums text-muted-foreground">{fromPrice}</p>}
    </Link>
  );
}

/** Thin strip above the header. It says only the one real message; there is no repeat of it on phones. */
export function PromoBar() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-ink px-3 py-2 text-center text-xs font-medium uppercase leading-[1.4] tracking-[0.08em] sm:tracking-[0.14em] text-ink-foreground">
      <span>Design online for free · Printed in Namibia</span>
      {AUTH_BYPASS && <span className="rounded bg-gold px-2 py-0.5 text-ink max-sm:hidden">Preview mode: sign-in off</span>}
    </div>
  );
}
