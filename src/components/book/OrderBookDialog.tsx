import { useEffect, useState } from "react";
import { PRODUCT_CHOICE_KEY } from "@/lib/shop";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { AUTH_BYPASS, addPreviewCartItem } from "@/lib/dev-auth";
import { useAddToCart } from "@/lib/cart";
import {
  COVERS,
  MAX_PAGES,
  bookPriceCents,
  getSize,
  priceLabel,
  type CoverId,
  type SizeId,
} from "@/lib/catalog";
import {
  STUDIO_ORDER_SIZES,
  printedPageCount,
  saveDesignToAccount,
  type SaveProgress,
} from "@/lib/book/cloud-save";
import type { StudioDesign } from "@/lib/book/studio";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  design: StudioDesign;
  photos: { id: string; file: File }[];
  cloudProjectId?: string | undefined;
  onSaved: (projectId: string) => void;
};

/** Chooses print options, saves the browser draft to the account and adds it to the cart. */
export function OrderBookDialog({
  open,
  onOpenChange,
  title,
  design,
  photos,
  cloudProjectId,
  onSaved,
}: Props) {
  const { user, ready } = useAuth();
  const addToCart = useAddToCart();
  const navigate = useNavigate();
  const [size, setSize] = useState<SizeId>(STUDIO_ORDER_SIZES[0]!);
  const [cover, setCover] = useState<CoverId>(
    design.binding === "softcover" ? "softcover" : "hardcover",
  );
  // Pre-select what the customer picked on a product page, when the editor can print it.
  useEffect(() => {
    if (!open) return;
    try {
      const choice = JSON.parse(localStorage.getItem(PRODUCT_CHOICE_KEY) ?? "null") as { size?: string; cover?: string } | null;
      if (choice?.size && (STUDIO_ORDER_SIZES as string[]).includes(choice.size)) setSize(choice.size as SizeId);
      if (choice?.cover === "softcover" || choice?.cover === "hardcover" || choice?.cover === "linen") setCover(choice.cover);
    } catch {
      /* no saved choice */
    }
  }, [open]);
  const [progress, setProgress] = useState<SaveProgress | null>(null);
  const [busy, setBusy] = useState(false);
  const pages = printedPageCount(design.pages.length);

  const submit = async () => {
    if (!user || pages === null) return;
    if (AUTH_BYPASS) {
      // Preview mode: keep the cart in this browser, upload nothing.
      addPreviewCartItem({ title, size, cover, pages, templateId: design.templateId ?? null, occasion: design.occasionId ?? null });
      toast.success("Added to your preview cart (saved in this browser only)");
      onOpenChange(false);
      void navigate({ to: "/cart" });
      return;
    }
    setBusy(true);
    try {
      const projectId = await saveDesignToAccount({
        userId: user.id,
        existingId: cloudProjectId,
        title,
        design,
        photos,
        options: { size, cover, pages },
        onProgress: setProgress,
      });
      onSaved(projectId);
      await addToCart(projectId);
      toast.success("Your book is saved to your account and in your cart");
      onOpenChange(false);
      void navigate({ to: "/cart" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save your book");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Order this book</DialogTitle>
          <DialogDescription>
            Choose how it should be printed. We save your design and photos to your account, then
            add it to your cart.
          </DialogDescription>
        </DialogHeader>

        {pages === null ? (
          <p role="alert" className="text-sm text-destructive">
            Your book has {design.pages.length} interior pages. The most we can print is {MAX_PAGES}
            . Remove some pages to order it.
          </p>
        ) : (
          <div className="space-y-5">
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm font-medium">Size</legend>
              {STUDIO_ORDER_SIZES.map((id) => {
                const s = getSize(id)!;
                return (
                  <Choice
                    key={id}
                    name="size"
                    checked={size === id}
                    onChange={() => setSize(id)}
                    title={`${s.name} · ${s.dimensions}`}
                    detail={s.description}
                    price={priceLabel(bookPriceCents({ size: id, cover, pages }))}
                  />
                );
              })}
            </fieldset>
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm font-medium">Cover</legend>
              {COVERS.map((c) => (
                <Choice
                  key={c.id}
                  name="cover"
                  checked={cover === c.id}
                  onChange={() => setCover(c.id)}
                  title={c.name}
                  detail={c.description}
                />
              ))}
            </fieldset>
            <p className="text-sm text-muted-foreground">
              Printed with {pages} interior pages
              {pages > design.pages.length
                ? ` (${pages - design.pages.length} left blank at the end)`
                : ""}
              .
            </p>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          {!ready ? null : !user ? (
            <div className="w-full space-y-3">
              <p className="text-sm text-muted-foreground">
                Sign in or create an account to order. Your design stays saved in this browser while
                you do.
              </p>
              <Button asChild className="w-full">
                <Link to="/auth" search={{ redirect: "/create" }}>
                  Sign in to continue
                </Link>
              </Button>
            </div>
          ) : (
            <Button
              className="w-full"
              disabled={busy || pages === null}
              onClick={() => void submit()}
            >
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {busy && progress && progress.total > 0
                ? `Uploading photos ${progress.done} of ${progress.total}…`
                : busy
                  ? "Saving…"
                  : "Save and add to cart"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Choice(props: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  detail: string;
  price?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-3 has-[:checked]:border-primary">
      <input
        type="radio"
        name={props.name}
        checked={props.checked}
        onChange={props.onChange}
        className="mt-1"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{props.title}</span>
        <span className="block text-xs text-muted-foreground">{props.detail}</span>
      </span>
      {props.price && <span className="text-xs text-muted-foreground">{props.price}</span>}
    </label>
  );
}
