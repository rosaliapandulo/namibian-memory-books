import { useEffect, useMemo, useRef, useState } from "react";
import { FINISHES, PRODUCT_CHOICE_KEY, type FinishId } from "@/lib/shop";
import { DEFAULT_FINISH, parseStoredChoice, resolveChoice } from "@/lib/order-choice";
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
  getSize,
  type CoverId,
  type SizeId, MAX_QUANTITY } from "@/lib/catalog";
import {
  STUDIO_ORDER_SIZES,
  printedPageCount,
  saveDesignToAccount,
  type SaveProgress, blankPagesNote } from "@/lib/book/cloud-save";
import type { StudioDesign } from "@/lib/book/studio";
import { FOIL_COLOURS, getLinenColour, type LinenConfig } from "@/lib/book/linen";
import { BOOK_KIND_NAME, bookLimits, trimsForKind, type TrimId } from "@/lib/book/trims";
import { usePriceSettings } from "@/lib/pricing/price-store";
import { bookPriceLabel } from "@/lib/pricing/price-display";
import { runPreflight } from "@/lib/book/preflight";
import { studioUsedImageIds } from "@/lib/book/studio";
import { useFileSizes } from "@/lib/photos/use-photo-sizes";
import { PreflightBlock } from "./PreflightBlock";
import { TaskOutline } from "./TaskOutline";
import { FinishingOption } from "./FinishingOption";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  design: StudioDesign;
  photos: { id: string; file: File }[];
  cloudProjectId?: string | undefined;
  onSaved: (projectId: string) => void;
  /** Adds empty pages to the design up to the printed count, so nothing prints blank by surprise. */
  onFillPages?: (target: number) => void;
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
  onFillPages,
}: Props) {
  const { user, ready } = useAuth();
  const priceSettings = usePriceSettings();
  const addToCart = useAddToCart();
  const navigate = useNavigate();
  const [size, setSize] = useState<SizeId>(design.sizeId && STUDIO_ORDER_SIZES.includes(design.sizeId) ? design.sizeId : STUDIO_ORDER_SIZES[0]!);
  const draftCover = design.coverStock ?? design.binding;
  const [cover, setCover] = useState<CoverId>(draftCover);
  const [finish, setFinish] = useState<FinishId | undefined>(draftCover === "linen" ? undefined : (design.finish ?? DEFAULT_FINISH));
  const [linenConfig, setLinenConfig] = useState<LinenConfig | undefined>(design.linen);
  // Options stay folded away unless a stored value is missing or invalid.
  const [editing, setEditing] = useState(false);
  // Take what the customer picked on the product page, falling back to the book itself, then to defaults.
  useEffect(() => {
    if (!open) return;
    let stored = null;
    try { stored = parseStoredChoice(localStorage.getItem(PRODUCT_CHOICE_KEY)); } catch { /* no saved choice */ }
    const storedMatchesCover = !stored?.cover || stored.cover === draftCover;
    const r = resolveChoice({
      // The book's own page shape wins over a product page choice made earlier: the order must match what was designed.
      stored: {
        ...(storedMatchesCover ? stored : {}),
        ...(design.sizeId ? { size: design.sizeId } : {}),
        cover: draftCover,
        ...(draftCover === "linen" ? { finish: undefined } : design.finish ? { finish: design.finish } : {}),
        ...(design.linen ? { linen: design.linen } : {}),
      },
      orderable: STUDIO_ORDER_SIZES,
      fallbackCover: draftCover,
      maxQuantity: MAX_QUANTITY,
    });
    setSize(r.size);
    setCover(r.cover);
    setFinish(r.cover === "linen" ? undefined : (r.finish ?? DEFAULT_FINISH));
    setLinenConfig(r.cover === "linen" ? (design.linen ?? r.linen) : undefined);
    setQuantity(r.quantity);
    setEditing(r.missing.length > 0);
  }, [open, design.sizeId, design.finish, design.coverStock, design.linen, draftCover]);
  const [quantity, setQuantity] = useState(1);
  const [progress, setProgress] = useState<SaveProgress | null>(null);
  const [busy, setBusy] = useState(false);
  const kind = bookLimits(design).kind;
  const limits = bookLimits(design);
  const pages = printedPageCount(design.pages.length, kind);
  const blank = blankPagesNote(design.pages.length, kind);
  // Checks before ordering: run while the dialog is open. They warn but never stop the order; a block level problem needs one tick.
  const used = useMemo(() => studioUsedImageIds(design), [design]);
  const { sizes: photoSizes, pending: photosPending } = useFileSizes(photos, used, open);
  const preflight = useMemo(() => runPreflight(design, photoSizes), [design, photoSizes]);
  const [understood, setUnderstood] = useState(false);
  useEffect(() => { if (!open) setUnderstood(false); }, [open]);
  // Finishing service: a paid extra. Only offered as a tick box when the admin has set a price; remembered with the book.
  const finishingPrice = priceSettings.finishingCents;
  const [finishing, setFinishing] = useState(design.finishingService === true);
  useEffect(() => { if (open) setFinishing(design.finishingService === true); }, [open, design.finishingService]);
  const wantsFinishing = finishing && typeof finishingPrice === "number";
  const mustTick = preflight.needsAcknowledge && !understood;
  const goToPage = (pageId: string) => { onOpenChange(false); window.dispatchEvent(new CustomEvent("studio:go-to-page", { detail: { pageId } })); };

  const sizeObj = getSize(size);
  const priceText = bookPriceLabel(priceSettings, { size, cover, pages: pages ?? 0, kind }, quantity);
  const activeLinen = cover === "linen" ? (design.linen ?? linenConfig) : undefined;
  const linenSummary = activeLinen
    ? activeLinen.coverStyle === "foil-imprint"
      ? `${getLinenColour(activeLinen.colour).name} · Foil imprint (${FOIL_COLOURS.find((f) => f.id === activeLinen.foilColour)?.name ?? "Gold Foil"})`
      : `${getLinenColour(activeLinen.colour).name} · Photo window`
    : null;
  const summaryLine = [
    sizeObj ? `${sizeObj.name} ${sizeObj.dimensions}` : size,
    BOOK_KIND_NAME[kind],
    COVERS.find((c) => c.id === cover)?.name ?? cover,
    cover === "linen"
      ? linenSummary
      : `${FINISHES.find((f) => f.id === (finish ?? DEFAULT_FINISH))?.name ?? finish ?? DEFAULT_FINISH} finish`,
    pages !== null ? `${pages} pages` : null,
    quantity > 1 ? `${quantity} copies` : null,
    wantsFinishing ? "Finishing service" : null,
    pages !== null ? priceText : null,
  ].filter(Boolean).join(" · ");

  const submitting = useRef(false);
  const submit = async () => {
    if (!user || pages === null || submitting.current || mustTick) return;
    submitting.current = true;
    try { await submitOnce(); } finally { submitting.current = false; }
  };
  const submitOnce = async () => {
    if (!user || pages === null) return;
    const effectiveFinish = cover === "linen" ? undefined : (finish ?? DEFAULT_FINISH);
    if (AUTH_BYPASS) {
      // Preview mode: keep the cart in this browser, upload nothing.
      addPreviewCartItem({
        title,
        size,
        cover,
        pages,
        quantity,
        ...(effectiveFinish ? { finish: effectiveFinish } : {}),
        ...(cover === "linen" && activeLinen ? { linen: activeLinen } : {}),
        finishingService: wantsFinishing,
        templateId: design.templateId ?? null,
        occasion: design.occasionId ?? null,
      });
      toast.success("Added to your preview cart (saved in this browser only)");
      onOpenChange(false);
      void navigate({ to: "/cart" });
      return;
    }
    setBusy(true);
    try {
      const { finish: _droppedFinish, ...designWithoutFinish } = design;
      const designForSave: StudioDesign = {
        ...designWithoutFinish,
        sizeId: size as TrimId,
        coverStock: cover,
        binding: cover === "softcover" ? "softcover" : "hardcover",
        ...(effectiveFinish ? { finish: effectiveFinish } : {}),
        finishingService: wantsFinishing ? true : undefined,
      };
      const projectId = await saveDesignToAccount({
        userId: user.id,
        existingId: cloudProjectId,
        title,
        // The book is printed in the shape that was ordered, so the design carries the chosen size.
        design: designForSave,
        photos,
        options: { size, cover, pages },
        onProgress: setProgress,
      });
      onSaved(projectId);
      await addToCart(projectId, quantity);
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
          <DialogTitle>Add to cart</DialogTitle>
          <DialogDescription>
            We save your design and photos to your account, then add the book to your cart.
          </DialogDescription>
        </DialogHeader>

        {pages === null ? (
          <p role="alert" className="text-sm text-destructive">
            Your book has {design.pages.length} interior pages. The most we can print is {limits.max}
            . Remove some pages to order it.
          </p>
        ) : (
          <div className="space-y-5">
            <div className="rounded-[4px] border border-border bg-card p-4">
              <p className="text-sm" data-testid="order-summary">{summaryLine}</p>
              <button type="button" className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-expanded={editing} onClick={() => setEditing(!editing)}>
                {editing ? "Done" : "Change"}
              </button>
            </div>
            {editing && (
              <div className="space-y-5">
              <fieldset className="space-y-2">
                <legend className="mb-1 text-sm font-medium">Size</legend>
                {STUDIO_ORDER_SIZES.filter((id) => trimsForKind(kind).some((t) => t.id === id)).map((id) => {
                  const s = getSize(id)!;
                  return (
                    <Choice
                      key={id}
                      name="size"
                      checked={size === id}
                      onChange={() => setSize(id)}
                      title={`${s.name} · ${s.dimensions}`}
                      detail={s.description}
                      {...(bookPriceLabel(priceSettings, { size: id, cover, pages, kind }) ? { price: bookPriceLabel(priceSettings, { size: id, cover, pages, kind })! } : {})}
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
                    onChange={() => {
                      setCover(c.id);
                      if (c.id === "linen") setFinish(undefined);
                      else setFinish((prev) => prev ?? design.finish ?? DEFAULT_FINISH);
                    }}
                    title={c.name}
                    detail={c.description}
                  />
                ))}
              </fieldset>
              {cover !== "linen" && (
                <fieldset className="space-y-2">
                  <legend className="mb-1 text-sm font-medium">Finish</legend>
                  {FINISHES.map((f) => (
                    <Choice key={f.id} name="finish" checked={finish === f.id} onChange={() => setFinish(f.id)} title={f.name} detail={f.description} />
                  ))}
                </fieldset>
              )}
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">Copies</span>
              <div className="flex items-center gap-1">
                <Button type="button" size="icon-sm" variant="outline" aria-label="Fewer copies" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}>−</Button>
                <span className="w-8 text-center tabular-nums" aria-live="polite">{quantity}</span>
                <Button type="button" size="icon-sm" variant="outline" aria-label="More copies" disabled={quantity >= MAX_QUANTITY} onClick={() => setQuantity(quantity + 1)}>+</Button>
              </div>
            </div>
            <TaskOutline id="order" current={0} />
            <PreflightBlock result={preflight} pending={photosPending} acknowledged={understood} onAcknowledge={setUnderstood} onGoToPage={goToPage} />
            <FinishingOption priceCents={finishingPrice} checked={finishing} onChange={setFinishing} problemCount={preflight.problemCount} bookTitle={title} />
            <TaskOutline id="finishing" auto={false} />
            {blank ? (
              <div role="status" className="rounded-md border border-warning/50 bg-warning/10 p-3 text-sm">
                <p>{blank.text}</p>
                {onFillPages && <Button type="button" size="sm" variant="outline" className="mt-2" onClick={() => { onFillPages(blank.printed); onOpenChange(false); }}>Add {blank.blank} page{blank.blank === 1 ? "" : "s"} to design</Button>}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Printed with {pages} interior pages.</p>
            )}
          </div>
        )}

        <DialogFooter className="sticky bottom-0 -mx-6 -mb-6 gap-2 border-t border-border bg-background px-6 py-4 sm:gap-0">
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
              disabled={busy || pages === null || mustTick}
              onClick={() => void submit()}
            >
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {busy && progress && progress.total > 0
                ? `Uploading photo ${Math.min(progress.done + 1, progress.total)} of ${progress.total}${progress.current ? ` (${progress.current.slice(0, 24)})` : ""}${progress.attempt ? `, try ${progress.attempt}` : ""}…`
                : busy
                  ? "Saving…"
                  : preflight.problemCount > 0 ? "Order anyway" : "Add to cart"}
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
