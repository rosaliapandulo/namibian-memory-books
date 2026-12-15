import { getOccasion } from "@/lib/occasions";
import { getShopProduct, type FinishId } from "@/lib/shop";
import type { StoredProductChoice } from "@/lib/order-choice";
import { getLinenColour, normalizeLinenConfig, type LinenConfig } from "./linen";
import {
  migrateStudio,
  padStudioPages,
  syncLinenCover,
  type StudioDesign,
  type StudioPalette,
} from "./studio";
import { getBookTheme } from "./themes";
import {
  bookLimits,
  DEFAULT_TRIM_ID,
  isTrimId,
  PAGE_COUNTS,
  trimsForKind,
  type BookKind,
  type TrimId,
} from "./trims";

export interface ProductLaunchInput {
  productSlug?: string | undefined;
  product?: string | undefined;
  size?: string | undefined;
  finish?: string | undefined;
  occasion?: string | undefined;
  pages?: number | undefined;
  title?: string | undefined;
  linen?: Partial<LinenConfig> | undefined;
  coverPhotoId?: string | null | undefined;
  storedChoice?: StoredProductChoice | null | undefined;
}

const isFinish = (v: unknown): v is FinishId => v === "gloss" || v === "matte";

export function buildStudioFromProductChoice(input: ProductLaunchInput): StudioDesign {
  const slug = input.productSlug ?? input.product;
  const shopProduct = slug ? getShopProduct(slug) : undefined;
  const storedMatchesProduct =
    !slug || !input.storedChoice?.product || input.storedChoice.product === slug;
  const stored = storedMatchesProduct ? input.storedChoice : undefined;

  const rawKind =
    shopProduct?.kind ?? (slug === "childrens-picture-book" ? "children" : stored?.kind);
  const kind: BookKind = rawKind === "children" ? "children" : "photo";
  const allowedTrims = trimsForKind(kind).map((t) => t.id);

  const occasionSlug = input.occasion ?? shopProduct?.occasion;
  const occasion = occasionSlug ? getOccasion(occasionSlug) : undefined;
  const theme = getBookTheme(occasionSlug);

  const candidateSizes = [
    input.size,
    stored?.size,
    occasion?.suggestedSize,
    allowedTrims[0],
    DEFAULT_TRIM_ID,
  ];
  const sizeId: TrimId =
    candidateSizes.find((s): s is TrimId => isTrimId(s) && allowedTrims.includes(s)) ??
    allowedTrims[0] ??
    DEFAULT_TRIM_ID;

  const coverStock: "linen" | "hardcover" | "softcover" =
    shopProduct?.cover === "linen" ||
    slug === "linen-photo-book" ||
    (!shopProduct && stored?.cover === "linen")
      ? "linen"
      : shopProduct?.cover === "softcover" || (!shopProduct && stored?.cover === "softcover")
        ? "softcover"
        : "hardcover";

  const binding: "hardcover" | "softcover" = coverStock === "softcover" ? "softcover" : "hardcover";
  const finish: FinishId | undefined =
    coverStock === "linen"
      ? undefined
      : isFinish(input.finish)
        ? input.finish
        : isFinish(stored?.finish)
          ? stored.finish
          : "matte";

  const limits = bookLimits({ sizeId, kind });
  const requestedPages = input.pages ?? stored?.pages;
  const pageCount =
    typeof requestedPages === "number" && PAGE_COUNTS[limits.kind].includes(requestedPages)
      ? requestedPages
      : limits.min;

  const title = input.title ?? "";
  const base = migrateStudio({ title, order: [], layouts: [] });
  const pages = padStudioPages([], pageCount);

  if (coverStock === "linen") {
    const linen = normalizeLinenConfig(input.linen ?? stored?.linen);
    const spec = getLinenColour(linen.colour);
    const palette: StudioPalette = {
      paper: "#FFFDF9",
      ink: "#1C1B1A",
      accent: "#9C7824",
      cover: spec.clothBase,
      coverText: spec.darkCloth ? "#F4F1EA" : "#1E1D1B",
      italic: false,
    };
    const isFoil = linen.coverStyle === "foil-imprint";
    const draft: StudioDesign = {
      ...base,
      binding: "hardcover",
      coverStock: "linen",
      finish: undefined,
      sizeId,
      kind: limits.kind,
      linen,
      palette,
      pages,
      ...(theme ? { occasionId: theme.id } : {}),
      front: {
        ...base.front,
        style: isFoil ? "minimal" : "linen",
        colour: "template",
        textColour: "template",
        font: "serif",
        placement: isFoil ? "center" : "bottom",
        title: isFoil ? linen.foilName : title,
        subtitle: "",
        date: isFoil ? linen.foilDate : "",
        dedication: "",
        imageId: isFoil ? null : (input.coverPhotoId ?? null),
      },
      back: {
        ...base.back,
        style: "minimal",
        colour: "template",
        textColour: "template",
        font: "serif",
        placement: "center",
        title: "",
        subtitle: "",
        date: "",
        dedication: "",
        imageId: null,
      },
    };
    return syncLinenCover(draft, linen);
  }

  return {
    ...base,
    binding,
    coverStock,
    finish,
    sizeId,
    kind: limits.kind,
    pages,
    ...(theme ? { occasionId: theme.id } : {}),
    front: {
      ...base.front,
      style: "photo",
      colour: "ivory",
      textColour: "dark",
      font: "serif",
      placement: "bottom",
      title,
      subtitle: "",
      date: "",
      dedication: "",
      imageId: input.coverPhotoId ?? null,
    },
    back: {
      ...base.back,
      style: "minimal",
      colour: "ivory",
      textColour: "dark",
      font: "serif",
      placement: "center",
      title: "",
      subtitle: "",
      date: "",
      dedication: "",
      imageId: null,
    },
  };
}
