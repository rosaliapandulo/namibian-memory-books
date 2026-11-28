import { CONTACT } from "@/lib/business";
import { moneyLabel } from "@/lib/pricing/price-display";
import { finishingQuoteLinks } from "@/lib/shop/finishing-quote";

const WHAT = "We check your layout, fix spacing and photo placement, and tidy the text. We will contact you to confirm before we start.";
const link = "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The finishing service in the order dialog. With a price set by the admin it is a tick box; without one it is a quote
 * request (WhatsApp or email) and nothing is added to the cart. When the checks found problems it is offered as a suggestion.
 */
export function FinishingOption({ priceCents, checked, onChange, problemCount, bookTitle }: {
  priceCents: number | undefined; checked: boolean; onChange: (v: boolean) => void; problemCount: number; bookTitle: string;
}) {
  const suggest = problemCount > 0;
  const heading = suggest ? "Not sure? Let us finish it for you" : "Finishing service";
  if (typeof priceCents !== "number") {
    const links = finishingQuoteLinks(CONTACT, bookTitle);
    return (
      <div className="rounded-[4px] border border-border bg-card p-4 text-sm" data-testid="finishing-quote">
        <p className="font-medium">{heading}</p>
        <p className="mt-1 text-muted-foreground">Finishing service: ask us for a quote. {WHAT}</p>
        {(links.whatsapp || links.email) && (
          <p className="mt-1 flex flex-wrap gap-x-5">
            {links.whatsapp && <a className={link} href={links.whatsapp} target="_blank" rel="noreferrer">Ask on WhatsApp</a>}
            {links.email && <a className={link} href={links.email}>Ask by email</a>}
          </p>
        )}
      </div>
    );
  }
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[4px] border border-border bg-card p-4 text-sm has-[:checked]:border-primary" data-testid="finishing-option">
      <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{suggest && <span className="block text-muted-foreground">{heading}</span>}Finish my book for me</span>
        <span className="block text-muted-foreground">{WHAT}</span>
      </span>
      <span className="shrink-0 tabular-nums">{priceCents === 0 ? "Free" : `${moneyLabel(priceCents)} per book`}</span>
    </label>
  );
}
