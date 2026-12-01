import { Button } from "@/components/ui/button";
import { getCover, getSize } from "@/lib/catalog";
import { usePriceSettings } from "@/lib/pricing/price-store";
import { bookPriceLabel } from "@/lib/pricing/price-display";
import type { SavedItem } from "@/lib/saved-for-later";

/** Books the visitor set aside from the cart. They stay in My books; moving one back puts it in the cart. */
export function SavedForLater({ items, busyId, onMove, onDrop }: {
  items: SavedItem[];
  busyId: string | null;
  onMove: (item: SavedItem) => void;
  onDrop: (item: SavedItem) => void;
}) {
  const settings = usePriceSettings();
  if (items.length === 0) return null;
  return (
    <section aria-label="Saved for later" className="mt-10">
      <h2 className="text-2xl">Saved for later ({items.length})</h2>
      <p className="mt-1 text-sm text-muted-foreground">These are not in your order. Move a book back to the cart when you are ready.</p>
      <ul className="mt-4 divide-y divide-border rounded-[4px] border border-border bg-card">
        {items.map((item) => (
          <li key={item.projectId} className="flex flex-wrap items-center gap-4 p-5">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{item.title}</p>
              <p className="text-sm text-muted-foreground">
                {getSize(item.size)?.name ?? item.size} · {getCover(item.cover)?.name ?? item.cover} · {item.pages} pages · {item.quantity} {item.quantity === 1 ? "copy" : "copies"}
              </p>
            </div>
            {(() => { const label = bookPriceLabel(settings, { size: item.size, cover: item.cover, pages: item.pages }, item.quantity); return label ? <span className="font-display text-lg">{label}</span> : null; })()}
            <Button size="sm" disabled={busyId === item.projectId} onClick={() => onMove(item)}>Move to cart</Button>
            <Button size="sm" variant="ghost" disabled={busyId === item.projectId} aria-label={`Remove ${item.title} from saved`} onClick={() => onDrop(item)}>Remove</Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
