import { localUuid } from "@/lib/local-uuid";
import { buildPages, type StoredDraft } from "./local-draft";
import { getLayout } from "./layouts";
import { kitOf } from "./look-kit";
import { isSampleImageId } from "./sample-images";
import type { PhotoBorderId } from "./photo-borders";
import type { BookPageData, CaptionStyle, Crop, LayoutId, PhotoFrame } from "./types";
import type { TextFrame } from "../typography/styles";
import type { BubbleSpec } from "./bubble-geometry";
import { KIDS_CLIPART, type KidsClipartId } from "./kids-clipart";
import type { TextLanguage } from "../typography/hyphenate";
import { bookLimits, type BookKind, type TrimId } from "./trims";
import type { NarrationMap } from "../narration/types";
import { getLinenColour, normalizeLinenConfig, type LinenConfig } from "./linen";

/** Fallback when a page has no caption styling yet (older drafts). */
export const defaultCaptionStyle = (): CaptionStyle => ({
  font: "serif",
  size: "medium",
  colour: "ink",
  align: "center",
});

export const STUDIO_COLOURS = ["ivory", "terracotta", "sage", "ink", "rose"] as const;
export type StudioColour = (typeof STUDIO_COLOURS)[number];
/** Colours from a chosen design template; covers use them when colour/textColour is "template". */
export type StudioPalette = {
  paper: string;
  ink: string;
  accent: string;
  cover: string;
  coverText: string;
  italic: boolean;
  /** The look kit this palette belongs to (see look-kit.ts): paper texture and corner art. Missing = plain pages. */
  look?: string;
};
export const STUDIO_COVER_STYLES = [
  { id: "editorial", name: "Editorial" },
  { id: "photo", name: "Photographic" },
  { id: "minimal", name: "Minimal" },
  { id: "linen", name: "Linen look" },
  { id: "travel", name: "Travel & Adventure" },
  { id: "family", name: "Family Memories" },
  { id: "wedding", name: "Wedding & Anniversary" },
  { id: "namibia", name: "Namibia & Africa" },
  { id: "graduation", name: "Graduation & Milestones" },
] as const;
export type StudioCoverStyle = (typeof STUDIO_COVER_STYLES)[number]["id"];
export type StudioCover = {
  style: StudioCoverStyle;
  colour: StudioColour | "template";
  textColour: "light" | "dark" | "template";
  font: "serif" | "sans";
  placement: "top" | "center" | "bottom";
  title: string;
  subtitle: string;
  date: string;
  dedication: string;
  imageId: string | null;
  crop?: Crop;
  photoFrame?: PhotoFrame | undefined;
  /** Free-form objects layered above the template's own text and photo. */
  items?: CoverItem[] | undefined;
  pattern?: CoverPattern | undefined;
  kitArtEdited?: string[] | undefined;
};
/** Remove the template illustration and its rule, leaving the customer's own layers intact. */
export function withoutTemplatePainting(cover: StudioCover): StudioCover {
  const items = cover.items ?? [];
  const [art, line] = items;
  // Earlier painted books assigned UUIDs to both layers. Their paired geometry identifies the old preset.
  const legacy =
    art?.kind === "decoration" &&
    art.decoration?.startsWith("wc-") &&
    art.x === 18 &&
    art.y === 7 &&
    art.w === 64 &&
    art.h === 60 &&
    line?.decoration === "line" &&
    line.x === 38 &&
    line.y === 68 &&
    line.w === 24 &&
    line.h === 6;
  const kept = items.filter(
    (item, i) =>
      !(legacy && i < 2) &&
      !(item.kind === "decoration" && (item.id.endsWith("-art") || item.id.endsWith("-line"))),
  );
  return kept.length === items.length ? cover : { ...cover, items: kept };
}

export function setStudioCoverPhoto(cover: StudioCover, imageId: string): StudioCover {
  return {
    ...withoutTemplatePainting(cover),
    imageId,
    style: cover.style === "minimal" ? "editorial" : cover.style,
    crop: studioCrop(),
  };
}
/** Cover-only selection: never changes customer content, colour, or interior typography. */
export function selectStudioCoverStyle(cover: StudioCover, style: StudioCoverStyle): StudioCover {
  return { ...cover, style, placement: style === "minimal" ? "center" : "bottom" };
}
/** Book-level page numbers, drawn by the page renderer. Page 1 is the first interior page and sits on the left of its spread. */
export type PageNumberSettings = {
  position: "outside" | "centre";
  style: "plain" | "dash" | "padded";
  skipFirst: boolean;
  /** Leave the number off pages whose photo runs edge to edge (layout "full"). */
  skipFullBleed?: boolean | undefined;
};
export type StudioDesign = {
  version: 1;
  binding: "hardcover" | "softcover";
  /** Ordered cover format, separate from the appearance of the book artwork. */
  coverStock?: "linen" | "hardcover" | "softcover" | undefined;
  /** Linen hardcover personalisation (colour, photo window vs foil imprint, foil colour, name, date). */
  linen?: LinenConfig | undefined;
  /** Cover lamination picked on the product page or at ordering. */
  finish?: "gloss" | "matte" | undefined;
  /** The customer asked the shop to finish this book for them (a paid extra); set by the order dialog. */
  finishingService?: boolean | undefined;
  /**
   * Page shape (a trim id from trims.ts) picked on the product page or in the Product panel.
   * Missing = "square-20", so every older draft stays a 20 cm square. The page's aspect ratio comes from it.
   */
  sizeId?: TrimId | undefined;
  /** Photo book (20 to 100 pages) or children's book (12, 16, 24 or 32 pages). Missing = photo book, or the only kind the trim carries. */
  kind?: BookKind | undefined;
  front: StudioCover;
  back: StudioCover;
  /** Spine wording and colour (preview only until the print partner confirms the spine width). Missing = cover title, cover colour. */
  spine?: { text?: string | undefined; colour?: StudioColour | "cover" | undefined } | undefined;
  pages: BookPageData[];
  pageNumbers?: PageNumberSettings | undefined;
  /** Language of the words, for hyphenation and quote marks in magazine text frames. Missing = English. */
  language?: TextLanguage | undefined;
  templateId?: string;
  coverEdition?: string | undefined;
  occasionId?: string;
  palette?: StudioPalette;
  /** Read-aloud recordings by page id (children's books). The audio itself stays in the browser's narration store, never in the design file. See src/lib/narration. */
  narration?: NarrationMap | undefined;
};
export const studioCrop = (): Crop => ({ x: 50, y: 50, zoom: 1 });
/** Keep selection attached to content after reorder; fall back safely after deletion. */
export function studioPageIndex(
  pages: BookPageData[],
  selectedId: string | null,
  fallbackIndex: number,
): number {
  const found = selectedId === null ? -1 : pages.findIndex((p) => p.id === selectedId);
  return found >= 0
    ? found
    : Math.max(
        0,
        Math.min(
          Number.isFinite(fallbackIndex) ? Math.trunc(fallbackIndex) : 0,
          Math.max(0, pages.length - 1),
        ),
      );
}
export const newStudioPage = (
  layoutId: LayoutId = "full-caption",
  imageIds: string[] = [],
): BookPageData => ({
  id: localUuid(),
  layoutId,
  text: "",
  slots: Array.from({ length: getLayout(layoutId).slots.length }, (_, i) => ({
    imageId: imageIds[i] ?? null,
    crop: studioCrop(),
  })),
});
const defaultCover = (title: string, imageId: string | null): StudioCover => ({
  style: "editorial",
  colour: "ivory",
  textColour: "dark",
  font: "serif",
  placement: "bottom",
  title,
  subtitle: "",
  date: "",
  dedication: "",
  imageId,
});

/** Updates Linen Hardcover options and keeps the front cover style, title, date and photo in sync. */
export function syncLinenCover(design: StudioDesign, patch: Partial<LinenConfig>): StudioDesign {
  const linen = normalizeLinenConfig({ ...design.linen, ...patch });
  const spec = getLinenColour(linen.colour);
  const isFoil = linen.coverStyle === "foil-imprint";
  const palette: StudioPalette = {
    paper: design.palette?.paper ?? "#FFFDF9",
    ink: design.palette?.ink ?? "#1C1B1A",
    accent: design.palette?.accent ?? "#9C7824",
    cover: spec.clothBase,
    coverText: spec.darkCloth ? "#F4F1EA" : "#1E1D1B",
    italic: design.palette?.italic ?? false,
    ...(design.palette?.look ? { look: design.palette.look } : {}),
  };
  return {
    ...design,
    coverStock: "linen",
    finish: undefined,
    linen,
    palette,
    front: {
      ...design.front,
      style: isFoil ? "minimal" : "linen",
      colour: "template",
      textColour: "template",
      placement: isFoil ? "center" : "bottom",
      ...(isFoil
        ? { imageId: null, title: linen.foilName, date: linen.foilDate }
        : {
            title: design.front.title === design.linen?.foilName ? "" : design.front.title,
            date: design.front.date === design.linen?.foilDate ? "" : design.front.date,
          }),
    },
  };
}

/** Keeps linen foilName and foilDate aligned when the front cover title or date is edited inline. */
export function syncLinenFromFront(design: StudioDesign): StudioDesign {
  if (design.coverStock !== "linen" || !design.linen || design.linen.coverStyle !== "foil-imprint")
    return design;
  if (design.linen.foilName === design.front.title && design.linen.foilDate === design.front.date)
    return design;
  return {
    ...design,
    linen: { ...design.linen, foilName: design.front.title, foilDate: design.front.date },
  };
}

/** Old 1/2/3-photo drafts keep their exact photo grouping and title. */
export function migrateStudio(
  draft: Pick<StoredDraft, "title" | "order" | "layouts" | "studio">,
): StudioDesign {
  if (draft.studio) {
    const seen = new Set<string>();
    let repaired = false;
    const pages = draft.studio.pages.map((page) => {
      if (page.id && !seen.has(page.id)) {
        seen.add(page.id);
        return page;
      }
      repaired = true;
      const id = localUuid();
      seen.add(id);
      return { ...page, id };
    });
    return repaired ? { ...draft.studio, pages } : draft.studio;
  }
  const legacy: Record<number, LayoutId> = {
    1: "full-caption",
    2: "two-columns",
    3: "feature-left",
  };
  return {
    version: 1,
    binding: "hardcover",
    front: defaultCover(draft.title, draft.order[0] ?? null),
    back: { ...defaultCover("", null), style: "minimal" },
    pages: buildPages(draft.order, draft.layouts).map((p) =>
      newStudioPage(legacy[p.layout] ?? "full-caption", p.photoIds),
    ),
  };
}

/** Reducing capacity creates overflow pages instead of discarding photographs. */
export function changeStudioLayout(
  design: StudioDesign,
  pageId: string,
  layoutId: LayoutId,
): StudioDesign {
  const index = design.pages.findIndex((p) => p.id === pageId);
  const page = design.pages[index];
  if (!page) return design;
  const capacity = getLayout(layoutId).slots.length;
  const free = page.slots.filter((s) => s.free);
  const used = page.slots.filter((s) => !s.free && s.imageId);
  const nextPage: BookPageData = {
    ...page,
    layoutId,
    slots: Array.from({ length: capacity }, (_, i) => {
      const s = used[i];
      return s ? { ...s, frame: undefined } : { imageId: null, crop: studioCrop() };
    }),
  };
  nextPage.slots.push(...free);
  const overflow = used
    .slice(capacity)
    .map((s) => ({ ...newStudioPage("full-caption"), slots: [s] }));
  const pages = [...design.pages];
  pages.splice(index, 1, nextPage, ...overflow);
  return { ...design, pages };
}

/** Move a photo to a slot; swap with its previous slot when occupied. Covers may reuse photos. */
export function placeStudioPhoto(
  design: StudioDesign,
  photoId: string,
  pageId: string,
  slotIndex: number,
): StudioDesign {
  const destination = design.pages.find((p) => p.id === pageId)?.slots[slotIndex];
  if (!destination || destination.hidden || destination.imageId === photoId) return design;
  let swapped = false;
  return {
    ...design,
    pages: design.pages.map((p) => ({
      ...p,
      slots: p.slots.map((s, i) => {
        if (p.id === pageId && i === slotIndex)
          return { ...s, imageId: photoId, crop: studioCrop() };
        if (s.imageId === photoId) {
          const replacement = swapped ? null : destination.imageId;
          swapped = true;
          return { ...s, imageId: replacement, crop: studioCrop() };
        }
        return s;
      }),
    })),
  };
}

export function removeStudioPhoto(design: StudioDesign, photoId: string): StudioDesign {
  return {
    ...design,
    front: {
      ...design.front,
      imageId: design.front.imageId === photoId ? null : design.front.imageId,
      items: design.front.items?.map((i) => (i.imageId === photoId ? { ...i, imageId: null } : i)),
    },
    back: {
      ...design.back,
      imageId: design.back.imageId === photoId ? null : design.back.imageId,
      items: design.back.items?.map((i) => (i.imageId === photoId ? { ...i, imageId: null } : i)),
    },
    pages: design.pages.map((p) => ({
      ...p,
      slots: p.slots.map((s) => (s.imageId === photoId ? { ...s, imageId: null } : s)),
      ...(p.spread
        ? {
            spread: {
              items: p.spread.items.map((i) =>
                i.imageId === photoId ? { ...i, imageId: null } : i,
              ),
            },
          }
        : {}),
    })),
  };
}
/* ---------- Free-form cover elements ---------- */
/** Namibian clip art, one per destination: Sossusvlei, Deadvlei, Etosha, Fish River, Skeleton Coast, Swakopmund, Spitzkoppe, Kolmanskop, Damaraland, Zambezi. */
export const NAMIBIA_CLIPART = [
  {
    id: "dunes",
    name: "Sossusvlei dunes",
    category: "places",
    tags: "sossusvlei sand dune desert namib red sunrise sun",
  },
  {
    id: "dead-tree",
    name: "Deadvlei tree",
    category: "plants",
    tags: "deadvlei camelthorn tree clay pan desert dead",
  },
  {
    id: "elephant",
    name: "Etosha elephant",
    category: "wildlife",
    tags: "etosha elephant safari animal game park waterhole",
  },
  {
    id: "canyon",
    name: "Fish River Canyon",
    category: "places",
    tags: "fish river canyon gorge hike south hobas",
  },
  {
    id: "shipwreck",
    name: "Skeleton Coast wreck",
    category: "places",
    tags: "skeleton coast shipwreck ship boat atlantic fog sea",
  },
  {
    id: "lighthouse",
    name: "Swakopmund lighthouse",
    category: "places",
    tags: "swakopmund lighthouse coast sea walvis bay beach",
  },
  {
    id: "arch",
    name: "Spitzkoppe arch",
    category: "places",
    tags: "spitzkoppe granite rock arch mountain damaraland",
  },
  {
    id: "ghost-house",
    name: "Kolmanskop house",
    category: "places",
    tags: "kolmanskop luderitz ghost town house diamond sand",
  },
  {
    id: "welwitschia",
    name: "Welwitschia",
    category: "plants",
    tags: "welwitschia desert plant damaraland oldest",
  },
  {
    id: "baobab",
    name: "Zambezi baobab",
    category: "plants",
    tags: "baobab tree zambezi caprivi kavango north",
  },
  {
    id: "oryx",
    name: "Oryx",
    category: "wildlife",
    tags: "oryx gemsbok antelope horns national animal desert",
  },
  {
    id: "flamingo",
    name: "Flamingo",
    category: "wildlife",
    tags: "flamingo bird pink walvis bay lagoon water",
  },
  { id: "ostrich", name: "Ostrich", category: "wildlife", tags: "ostrich bird desert farm big" },
  {
    id: "meerkat",
    name: "Meerkat",
    category: "wildlife",
    tags: "meerkat suricate kalahari cute small animal",
  },
  {
    id: "cheetah",
    name: "Cheetah",
    category: "wildlife",
    tags: "cheetah cat fast spots otjiwarongo safari",
  },
  {
    id: "giraffe",
    name: "Giraffe",
    category: "wildlife",
    tags: "giraffe tall safari etosha animal spots",
  },
  {
    id: "zebra",
    name: "Zebra",
    category: "wildlife",
    tags: "zebra stripes safari etosha hartmann mountain",
  },
] as const;
export type NamibiaClipartId = (typeof NAMIBIA_CLIPART)[number]["id"];
/** Clip art for the book themes (baby, birthday, wedding, graduation, family, travel, friends, memorial, memories). Original art. */
export const THEME_CLIPART = [
  { id: "bottle", name: "Baby bottle", category: "baby", tags: "baby bottle milk feed newborn" },
  { id: "rattle", name: "Rattle", category: "baby", tags: "baby rattle toy newborn first" },
  {
    id: "footprints",
    name: "Little feet",
    category: "baby",
    tags: "baby feet footprints steps newborn first steps",
  },
  { id: "teddy", name: "Teddy bear", category: "baby", tags: "teddy bear toy cuddly baby child" },
  {
    id: "rubber-duck",
    name: "Rubber duck",
    category: "baby",
    tags: "duck rubber bath baby toddler water",
  },
  {
    id: "cake",
    name: "Birthday cake",
    category: "birthday",
    tags: "cake birthday candles party celebrate",
  },
  {
    id: "balloons",
    name: "Balloons",
    category: "birthday",
    tags: "balloons party birthday celebrate float",
  },
  {
    id: "party-hat",
    name: "Party hat",
    category: "birthday",
    tags: "party hat birthday confetti celebrate",
  },
  {
    id: "gift",
    name: "Gift",
    category: "birthday",
    tags: "gift present box ribbon birthday surprise",
  },
  {
    id: "cupcake",
    name: "Cupcake",
    category: "birthday",
    tags: "cupcake sweet treat birthday party",
  },
  {
    id: "rings",
    name: "Wedding rings",
    category: "wedding",
    tags: "rings wedding engagement proposal marriage diamond",
  },
  {
    id: "bouquet",
    name: "Bouquet",
    category: "wedding",
    tags: "bouquet flowers bride wedding bloom",
  },
  {
    id: "champagne",
    name: "Champagne toast",
    category: "wedding",
    tags: "champagne toast glasses cheers wedding celebrate anniversary",
  },
  {
    id: "dove",
    name: "Dove",
    category: "wedding",
    tags: "dove bird peace love wedding memorial remembrance",
  },
  {
    id: "two-hearts",
    name: "Two hearts",
    category: "wedding",
    tags: "hearts love couple together anniversary romance",
  },
  {
    id: "grad-cap",
    name: "Graduation cap",
    category: "graduation",
    tags: "graduation cap tassel mortarboard school university",
  },
  {
    id: "diploma",
    name: "Diploma",
    category: "graduation",
    tags: "diploma scroll certificate graduation degree",
  },
  {
    id: "books",
    name: "Stack of books",
    category: "graduation",
    tags: "books study school learning reading library",
  },
  {
    id: "medal",
    name: "Medal",
    category: "graduation",
    tags: "medal award prize winner honour achievement",
  },
  { id: "home", name: "Home", category: "family", tags: "home house family heart together" },
  {
    id: "family-figures",
    name: "Family",
    category: "family",
    tags: "family parents children people mother father kids",
  },
  {
    id: "family-tree",
    name: "Family tree",
    category: "family",
    tags: "family tree roots generations heritage",
  },
  {
    id: "campfire",
    name: "Campfire",
    category: "family",
    tags: "campfire fire braai camping evening stories",
  },
  {
    id: "suitcase",
    name: "Suitcase",
    category: "travel",
    tags: "suitcase luggage travel trip holiday pack",
  },
  {
    id: "camera",
    name: "Camera",
    category: "travel",
    tags: "camera photo photograph picture snap travel",
  },
  {
    id: "plane",
    name: "Aeroplane",
    category: "travel",
    tags: "plane aeroplane airplane flight fly airport holiday",
  },
  {
    id: "map-pin",
    name: "Map pin",
    category: "travel",
    tags: "map pin location place destination marker",
  },
  {
    id: "safari-truck",
    name: "Safari truck",
    category: "travel",
    tags: "safari truck 4x4 vehicle road trip drive game",
  },
  { id: "tent", name: "Tent", category: "travel", tags: "tent camping camp outdoors nature" },
  {
    id: "binoculars",
    name: "Binoculars",
    category: "travel",
    tags: "binoculars watch birds game drive safari spot",
  },
  {
    id: "anchor",
    name: "Anchor",
    category: "travel",
    tags: "anchor sea ship boat cruise coast sailing",
  },
  {
    id: "mug",
    name: "Coffee mug",
    category: "friends",
    tags: "coffee mug tea friends chat cosy hot",
  },
  {
    id: "speech-bubbles",
    name: "Chat bubbles",
    category: "friends",
    tags: "chat speech bubbles talk friends conversation message",
  },
  {
    id: "sparkle",
    name: "Sparkle",
    category: "friends",
    tags: "sparkle star shine magic fun celebrate friends",
  },
  {
    id: "candle",
    name: "Candle",
    category: "memorial",
    tags: "candle light remembrance memorial tribute flame",
  },
  {
    id: "butterfly",
    name: "Butterfly",
    category: "memorial",
    tags: "butterfly remembrance memorial freedom spring",
  },
  {
    id: "forget-me-not",
    name: "Forget-me-not",
    category: "memorial",
    tags: "flower forget me not remembrance memorial blue petals",
  },
  {
    id: "sunrise",
    name: "Sunrise",
    category: "memorial",
    tags: "sunrise hope new day dawn light horizon",
  },
  {
    id: "polaroid",
    name: "Instant photo",
    category: "memories",
    tags: "polaroid instant photo picture snapshot memory",
  },
  {
    id: "photo-frame",
    name: "Photo frame",
    category: "memories",
    tags: "frame photo picture heart memory wall",
  },
  {
    id: "film-strip",
    name: "Film strip",
    category: "memories",
    tags: "film strip movie photos negatives roll",
  },
  {
    id: "ribbon-banner",
    name: "Ribbon banner",
    category: "memories",
    tags: "ribbon banner title label text name",
  },
] as const;
export type ThemeClipartId = (typeof THEME_CLIPART)[number]["id"];
/** More wedding and engagement pieces (two-tone). Original art. */
export const WEDDING_CLIPART = [
  {
    id: "wed-cake",
    name: "Wedding cake",
    category: "wedding",
    tags: "wedding cake tiers tiered dessert reception celebrate heart",
  },
  {
    id: "wed-dress",
    name: "Wedding dress",
    category: "wedding",
    tags: "wedding dress gown bride bridal white",
  },
  {
    id: "wed-bowtie",
    name: "Bow tie",
    category: "wedding",
    tags: "bow tie groom suit tuxedo wedding formal",
  },
  {
    id: "wed-bells",
    name: "Wedding bells",
    category: "wedding",
    tags: "bells wedding church ring celebrate ceremony",
  },
  {
    id: "wed-rose",
    name: "Rose",
    category: "wedding",
    tags: "rose flower love romance bloom wedding anniversary valentine",
  },
  {
    id: "wed-arch",
    name: "Flower arch",
    category: "wedding",
    tags: "arch flowers ceremony altar aisle floral wedding garden",
  },
  {
    id: "wed-letter",
    name: "Love letter",
    category: "wedding",
    tags: "love letter envelope invitation card save the date heart wedding",
  },
  {
    id: "wed-tiara",
    name: "Tiara",
    category: "wedding",
    tags: "tiara crown bride princess veil jewels wedding",
  },
  {
    id: "wed-car",
    name: "Just married car",
    category: "wedding",
    tags: "car just married honeymoon getaway wedding cans vintage",
  },
  {
    id: "wed-lock",
    name: "Love lock",
    category: "wedding",
    tags: "love lock padlock heart forever couple engagement wedding",
  },
] as const;
export type WeddingClipartId = (typeof WEDDING_CLIPART)[number]["id"];
/** More baby and newborn pieces (two-tone). Original art. */
export const BABY_CLIPART = [
  {
    id: "baby-pram",
    name: "Pram",
    category: "baby",
    tags: "pram stroller pushchair buggy baby walk newborn carriage",
  },
  {
    id: "baby-onesie",
    name: "Onesie",
    category: "baby",
    tags: "onesie bodysuit vest clothes baby newborn outfit",
  },
  {
    id: "baby-pacifier",
    name: "Dummy",
    category: "baby",
    tags: "dummy pacifier soother baby newborn sleep",
  },
  {
    id: "baby-mobile",
    name: "Cot mobile",
    category: "baby",
    tags: "mobile cot crib hanging moon star heart baby nursery sleep",
  },
  {
    id: "baby-crib",
    name: "Cot",
    category: "baby",
    tags: "cot crib bed nursery baby sleep newborn",
  },
  { id: "baby-bib", name: "Bib", category: "baby", tags: "bib feeding meal baby heart newborn" },
  {
    id: "baby-blocks",
    name: "Building blocks",
    category: "baby",
    tags: "blocks building toy baby toddler play stack first birthday",
  },
  {
    id: "baby-booties",
    name: "Baby bootie",
    category: "baby",
    tags: "bootie shoe sock baby feet newborn first steps knitted",
  },
  {
    id: "baby-horse",
    name: "Rocking horse",
    category: "baby",
    tags: "rocking horse toy baby toddler nursery first birthday play",
  },
  {
    id: "baby-moon",
    name: "Moon and stars",
    category: "baby",
    tags: "moon stars night lullaby sleep baby nursery goodnight bedtime",
  },
] as const;
export type BabyClipartId = (typeof BABY_CLIPART)[number]["id"];
/** More birthday and party pieces (two-tone). Original art. */
export const BIRTHDAY_CLIPART = [
  {
    id: "bday-popper",
    name: "Party popper",
    category: "birthday",
    tags: "party popper confetti streamers celebrate birthday new year surprise",
  },
  {
    id: "bday-blower",
    name: "Party blower",
    category: "birthday",
    tags: "party blower horn noise whistle birthday celebrate fun",
  },
  {
    id: "bday-pinata",
    name: "Pinata",
    category: "birthday",
    tags: "pinata star party candy birthday celebrate fiesta",
  },
  {
    id: "bday-crown",
    name: "Birthday crown",
    category: "birthday",
    tags: "crown birthday king queen princess party hat celebrate",
  },
  {
    id: "bday-icecream",
    name: "Ice cream",
    category: "birthday",
    tags: "ice cream cone scoop sweet treat summer birthday party dessert",
  },
  {
    id: "bday-lollipop",
    name: "Lollipop",
    category: "birthday",
    tags: "lollipop sweet candy swirl treat birthday party",
  },
  {
    id: "bday-candles",
    name: "Candles",
    category: "birthday",
    tags: "candles flame wish birthday cake blow celebrate",
  },
  {
    id: "bday-card",
    name: "Birthday card",
    category: "birthday",
    tags: "card greeting birthday wishes message invitation star",
  },
  {
    id: "bday-slice",
    name: "Slice of cake",
    category: "birthday",
    tags: "slice cake piece dessert cherry birthday party sweet",
  },
  {
    id: "bday-firework",
    name: "Firework",
    category: "birthday",
    tags: "firework burst sparkle celebrate new year party birthday bang",
  },
] as const;
export type BirthdayClipartId = (typeof BIRTHDAY_CLIPART)[number]["id"];
/** More graduation and achievement pieces (two-tone). Original art. */
export const GRADUATION_CLIPART = [
  {
    id: "grad-gown",
    name: "Graduation gown",
    category: "graduation",
    tags: "gown robe graduation ceremony stole university school academic",
  },
  {
    id: "grad-trophy",
    name: "Trophy",
    category: "graduation",
    tags: "trophy cup winner champion award prize achievement sport graduation",
  },
  {
    id: "grad-owl",
    name: "Wise owl",
    category: "graduation",
    tags: "owl wise graduate cap school learning smart education graduation",
  },
  {
    id: "grad-laurel",
    name: "Laurel wreath",
    category: "graduation",
    tags: "laurel wreath victory honour achievement award olive graduation",
  },
  {
    id: "grad-rosette",
    name: "Award rosette",
    category: "graduation",
    tags: "rosette ribbon award prize first place winner badge honour graduation",
  },
  {
    id: "grad-pencil",
    name: "Pencil",
    category: "graduation",
    tags: "pencil write school study draw exam learning stationery graduation",
  },
  {
    id: "grad-globe",
    name: "Globe",
    category: "graduation",
    tags: "globe world geography school study travel earth graduation",
  },
  {
    id: "grad-bulb",
    name: "Bright idea",
    category: "graduation",
    tags: "light bulb idea bright clever smart learning science graduation",
  },
  {
    id: "grad-podium",
    name: "Winners' podium",
    category: "graduation",
    tags: "podium winners first second third place sport medal achievement star graduation",
  },
  {
    id: "grad-caps",
    name: "Caps in the air",
    category: "graduation",
    tags: "caps throw toss air celebrate graduation ceremony mortarboard",
  },
] as const;
export type GraduationClipartId = (typeof GRADUATION_CLIPART)[number]["id"];
/** More family and home pieces (two-tone). Original art. */
export const FAMILY_CLIPART = [
  {
    id: "fam-braai",
    name: "Braai",
    category: "family",
    tags: "braai barbecue bbq kettle grill fire cooking weekend family gathering",
  },
  {
    id: "fam-basket",
    name: "Picnic basket",
    category: "family",
    tags: "picnic basket outing lunch park hamper family day out",
  },
  {
    id: "fam-plate",
    name: "Family meal",
    category: "family",
    tags: "plate meal dinner lunch table fork knife eating sunday family",
  },
  {
    id: "fam-gallery",
    name: "Photo gallery",
    category: "family",
    tags: "gallery frames photos wall shelf memories portraits home family",
  },
  {
    id: "fam-hand-in-hand",
    name: "Hand in hand",
    category: "family",
    tags: "hand in hand parent child mother father walk together love family",
  },
  {
    id: "fam-paw",
    name: "Pet paw",
    category: "family",
    tags: "paw pet dog cat animal family pets love",
  },
  {
    id: "fam-bike",
    name: "Bicycle",
    category: "family",
    tags: "bicycle bike ride cycling outing kids fun family",
  },
  {
    id: "fam-kite",
    name: "Kite",
    category: "family",
    tags: "kite fly wind beach park play kids fun family",
  },
  {
    id: "fam-swing",
    name: "Swing",
    category: "family",
    tags: "swing playground garden kids play fun childhood family",
  },
  {
    id: "fam-key",
    name: "House key",
    category: "family",
    tags: "key house new home move heart family welcome",
  },
] as const;
export type FamilyClipartId = (typeof FAMILY_CLIPART)[number]["id"];
/** More travel and holiday pieces (two-tone). Original art. */
export const TRAVEL_CLIPART = [
  {
    id: "trv-passport",
    name: "Passport",
    category: "travel",
    tags: "passport travel document visa border trip abroad holiday",
  },
  {
    id: "trv-compass",
    name: "Compass",
    category: "travel",
    tags: "compass direction north explore adventure navigate map travel holiday",
  },
  {
    id: "trv-hat",
    name: "Safari hat",
    category: "travel",
    tags: "hat safari sun bush explorer outdoors summer travel holiday",
  },
  {
    id: "trv-backpack",
    name: "Backpack",
    category: "travel",
    tags: "backpack rucksack hiking bag trek camping adventure travel holiday",
  },
  {
    id: "trv-sailboat",
    name: "Sailboat",
    category: "travel",
    tags: "sailboat boat sailing sea ocean yacht coast cruise travel holiday",
  },
  {
    id: "trv-island",
    name: "Palm island",
    category: "travel",
    tags: "palm island beach tropical sun holiday sea coast relax travel",
  },
  {
    id: "trv-ticket",
    name: "Boarding pass",
    category: "travel",
    tags: "ticket boarding pass flight airport plane trip journey travel holiday",
  },
  {
    id: "trv-mountain",
    name: "Mountain summit",
    category: "travel",
    tags: "mountain summit peak flag hiking climb trek adventure travel holiday",
  },
  {
    id: "trv-signpost",
    name: "Signpost",
    category: "travel",
    tags: "signpost sign direction road trip route way destination travel holiday",
  },
  {
    id: "trv-sunglasses",
    name: "Sunglasses",
    category: "travel",
    tags: "sunglasses shades sun summer beach cool holiday travel",
  },
] as const;
export type TravelClipartId = (typeof TRAVEL_CLIPART)[number]["id"];
/** More friends and fun pieces (two-tone). Original art. */
export const FRIENDS_CLIPART = [
  {
    id: "frd-pizza",
    name: "Pizza slice",
    category: "friends",
    tags: "pizza slice food takeaway hangout party night friends fun",
  },
  {
    id: "frd-headphones",
    name: "Headphones",
    category: "friends",
    tags: "headphones music listening playlist festival friends fun",
  },
  {
    id: "frd-notes",
    name: "Music notes",
    category: "friends",
    tags: "music notes song sing band concert dance festival friends fun",
  },
  {
    id: "frd-cheers",
    name: "Cheers",
    category: "friends",
    tags: "cheers beer mugs toast drinks pub braai celebrate friends fun",
  },
  {
    id: "frd-controller",
    name: "Game controller",
    category: "friends",
    tags: "game controller gaming video games console play night friends fun",
  },
  {
    id: "frd-pals",
    name: "Best friends",
    category: "friends",
    tags: "best friends pals buddies hug arm around together forever bff friends love",
  },
  {
    id: "frd-phone",
    name: "Phone",
    category: "friends",
    tags: "phone chat message selfie call text social friends fun",
  },
  {
    id: "frd-popcorn",
    name: "Popcorn",
    category: "friends",
    tags: "popcorn movie night cinema film snack friends fun",
  },
  {
    id: "frd-skateboard",
    name: "Skateboard",
    category: "friends",
    tags: "skateboard skate trick park street cool friends fun",
  },
  {
    id: "frd-dice",
    name: "Dice",
    category: "friends",
    tags: "dice game board night play luck roll friends fun",
  },
] as const;
export type FriendsClipartId = (typeof FRIENDS_CLIPART)[number]["id"];
/** More memorial and remembrance pieces (two-tone, gentle, not tied to one faith). Original art. */
export const MEMORIAL_CLIPART = [
  {
    id: "mrl-lily",
    name: "Lily",
    category: "memorial",
    tags: "lily calla flower funeral sympathy peace remembrance memorial tribute",
  },
  {
    id: "mrl-lantern",
    name: "Lantern",
    category: "memorial",
    tags: "lantern light flame glow guide evening remembrance memorial tribute",
  },
  {
    id: "mrl-wings",
    name: "Angel wings",
    category: "memorial",
    tags: "wings angel halo heaven watching over loved one remembrance memorial tribute",
  },
  {
    id: "mrl-tree",
    name: "Tree of life",
    category: "memorial",
    tags: "tree life roots legacy family generations growth remembrance memorial tribute",
  },
  {
    id: "mrl-winged-heart",
    name: "Winged heart",
    category: "memorial",
    tags: "heart wings love forever in our hearts angel remembrance memorial tribute",
  },
  {
    id: "mrl-star",
    name: "Guiding star",
    category: "memorial",
    tags: "star guiding night sky shine watching over bright remembrance memorial tribute",
  },
  {
    id: "mrl-feather",
    name: "Feather",
    category: "memorial",
    tags: "feather gentle soft sign bird light peace remembrance memorial tribute",
  },
  {
    id: "mrl-bench",
    name: "Memorial bench",
    category: "memorial",
    tags: "bench park quiet seat rest sit garden place remembrance memorial tribute",
  },
  {
    id: "mrl-sprig",
    name: "Olive sprig",
    category: "memorial",
    tags: "olive sprig branch leaves peace calm hope laurel remembrance memorial tribute",
  },
  {
    id: "mrl-cloud-sun",
    name: "Sun through cloud",
    category: "memorial",
    tags: "sun cloud hope light after rain comfort sunshine remembrance memorial tribute",
  },
] as const;
export type MemorialClipartId = (typeof MEMORIAL_CLIPART)[number]["id"];
/** More keepsake and scrapbook pieces for general memory books (two-tone). Original art. */
export const MEMORIES_CLIPART = [
  {
    id: "mem-album",
    name: "Photo album",
    category: "memories",
    tags: "album photo book pictures scrapbook keepsake memories collection",
  },
  {
    id: "mem-postcard",
    name: "Postcard",
    category: "memories",
    tags: "postcard stamp letter post card greetings souvenir holiday memories",
  },
  {
    id: "mem-watch",
    name: "Pocket watch",
    category: "memories",
    tags: "pocket watch clock time vintage old antique heirloom memories",
  },
  {
    id: "mem-locket",
    name: "Heart locket",
    category: "memories",
    tags: "locket heart necklace jewellery keepsake treasured love memories",
  },
  {
    id: "mem-bottle",
    name: "Message in a bottle",
    category: "memories",
    tags: "bottle message letter note sea ocean wish note memories",
  },
  {
    id: "mem-journal",
    name: "Journal",
    category: "memories",
    tags: "journal diary notebook write notes story book memories",
  },
  {
    id: "mem-box",
    name: "Keepsake box",
    category: "memories",
    tags: "box keepsake chest treasure memory trunk heart memories",
  },
  {
    id: "mem-cassette",
    name: "Cassette tape",
    category: "memories",
    tags: "cassette tape music retro mixtape nostalgia old school memories",
  },
  {
    id: "mem-calendar",
    name: "Calendar",
    category: "memories",
    tags: "calendar date day special year month remember planner memories",
  },
  {
    id: "mem-tape",
    name: "Washi tape",
    category: "memories",
    tags: "washi tape scrapbook craft sticky decoration strip dots memories",
  },
] as const;
export type MemoriesClipartId = (typeof MEMORIES_CLIPART)[number]["id"];
/** Extra styles for every book theme, added beside the two-tone pieces: colour cartoon stickers (st-), watercolour (wc-) and clean line art (line-). Original art. */
export const STYLE_CLIPART = [
  {
    id: "st-wed-rings",
    name: "Wedding rings sticker",
    category: "wedding",
    tags: "wedding rings diamond engagement marriage colour cartoon sticker",
  },
  {
    id: "st-wed-cake",
    name: "Wedding cake sticker",
    category: "wedding",
    tags: "wedding cake tiers heart reception colour cartoon sticker",
  },
  {
    id: "wc-wed-bouquet",
    name: "Bouquet watercolour",
    category: "wedding",
    tags: "wedding bouquet flowers bride roses watercolour watercolor painting",
  },
  {
    id: "wc-wed-dove",
    name: "Dove watercolour",
    category: "wedding",
    tags: "wedding dove bird peace love watercolour watercolor painting",
  },
  {
    id: "line-wed-bells",
    name: "Wedding bells line art",
    category: "wedding",
    tags: "wedding bells ceremony celebrate line art outline drawing",
  },
  {
    id: "st-baby-duck",
    name: "Rubber duck sticker",
    category: "baby",
    tags: "baby duck rubber bath toddler yellow colour cartoon sticker",
  },
  {
    id: "st-baby-teddy",
    name: "Teddy bear sticker",
    category: "baby",
    tags: "baby teddy bear toy cuddly bow colour cartoon sticker",
  },
  {
    id: "wc-baby-moon",
    name: "Moon and stars watercolour",
    category: "baby",
    tags: "baby moon stars lullaby night nursery watercolour watercolor painting",
  },
  {
    id: "wc-baby-rattle",
    name: "Rattle watercolour",
    category: "baby",
    tags: "baby rattle toy newborn pink watercolour watercolor painting",
  },
  {
    id: "line-baby-pram",
    name: "Pram line art",
    category: "baby",
    tags: "baby pram stroller pushchair newborn line art outline drawing",
  },
  {
    id: "st-bday-cake",
    name: "Birthday cake sticker",
    category: "birthday",
    tags: "birthday cake candles party celebrate colour cartoon sticker",
  },
  {
    id: "st-bday-balloons",
    name: "Balloons sticker",
    category: "birthday",
    tags: "birthday balloons party celebrate float colour cartoon sticker",
  },
  {
    id: "wc-bday-gift",
    name: "Gift watercolour",
    category: "birthday",
    tags: "birthday gift present ribbon surprise watercolour watercolor painting",
  },
  {
    id: "wc-bday-cupcake",
    name: "Cupcake watercolour",
    category: "birthday",
    tags: "birthday cupcake sweet treat party watercolour watercolor painting",
  },
  {
    id: "line-bday-hat",
    name: "Party hat line art",
    category: "birthday",
    tags: "birthday party hat confetti celebrate line art outline drawing",
  },
  {
    id: "st-grad-cap",
    name: "Graduation cap sticker",
    category: "graduation",
    tags: "graduation cap tassel mortarboard school university colour cartoon sticker",
  },
  {
    id: "st-grad-owl",
    name: "Wise owl sticker",
    category: "graduation",
    tags: "graduation owl wise graduate cap learning colour cartoon sticker",
  },
  {
    id: "wc-grad-books",
    name: "Books watercolour",
    category: "graduation",
    tags: "graduation books study school learning reading watercolour watercolor painting",
  },
  {
    id: "wc-grad-diploma",
    name: "Diploma watercolour",
    category: "graduation",
    tags: "graduation diploma scroll certificate degree watercolour watercolor painting",
  },
  {
    id: "line-grad-trophy",
    name: "Trophy line art",
    category: "graduation",
    tags: "graduation trophy cup winner award prize achievement line art outline drawing",
  },
  {
    id: "st-fam-home",
    name: "Family home sticker",
    category: "family",
    tags: "family home house heart together colour cartoon sticker",
  },
  {
    id: "st-fam-braai",
    name: "Braai sticker",
    category: "family",
    tags: "family braai barbecue kettle grill weekend colour cartoon sticker",
  },
  {
    id: "wc-fam-tree",
    name: "Family tree watercolour",
    category: "family",
    tags: "family tree hearts roots generations heritage watercolour watercolor painting",
  },
  {
    id: "wc-fam-kite",
    name: "Kite watercolour",
    category: "family",
    tags: "family kite fly wind play kids fun watercolour watercolor painting",
  },
  {
    id: "line-fam-basket",
    name: "Picnic basket line art",
    category: "family",
    tags: "family picnic basket outing hamper day out line art outline drawing",
  },
  {
    id: "st-trv-suitcase",
    name: "Suitcase sticker",
    category: "travel",
    tags: "travel suitcase luggage trip holiday pack colour cartoon sticker",
  },
  {
    id: "st-trv-plane",
    name: "Aeroplane sticker",
    category: "travel",
    tags: "travel plane aeroplane flight fly airport holiday colour cartoon sticker",
  },
  {
    id: "wc-trv-compass",
    name: "Compass watercolour",
    category: "travel",
    tags: "travel compass direction explore adventure map watercolour watercolor painting",
  },
  {
    id: "wc-trv-balloon",
    name: "Hot-air balloon watercolour",
    category: "travel",
    tags: "travel hot air balloon flight sky adventure watercolour watercolor painting",
  },
  {
    id: "line-trv-camera",
    name: "Camera line art",
    category: "travel",
    tags: "travel camera photo photograph snap holiday line art outline drawing",
  },
  {
    id: "st-frd-pizza",
    name: "Pizza slice sticker",
    category: "friends",
    tags: "friends pizza slice food hangout fun colour cartoon sticker",
  },
  {
    id: "st-frd-cheers",
    name: "Cheers sticker",
    category: "friends",
    tags: "friends cheers beer mugs toast drinks celebrate colour cartoon sticker",
  },
  {
    id: "wc-frd-headphones",
    name: "Headphones watercolour",
    category: "friends",
    tags: "friends headphones music playlist festival fun watercolour watercolor painting",
  },
  {
    id: "wc-frd-coffee",
    name: "Coffee mug watercolour",
    category: "friends",
    tags: "friends coffee mug tea chat cosy hot watercolour watercolor painting",
  },
  {
    id: "line-frd-chat",
    name: "Chat bubbles line art",
    category: "friends",
    tags: "friends chat speech bubbles talk message line art outline drawing",
  },
  {
    id: "st-mrl-butterfly",
    name: "Butterfly sticker",
    category: "memorial",
    tags: "memorial butterfly remembrance freedom spring colour cartoon sticker",
  },
  {
    id: "st-mrl-candle",
    name: "Candle sticker",
    category: "memorial",
    tags: "memorial candle flame light tribute colour cartoon sticker",
  },
  {
    id: "wc-mrl-lily",
    name: "Lily watercolour",
    category: "memorial",
    tags: "memorial lily flower sympathy peace remembrance watercolour watercolor painting",
  },
  {
    id: "wc-mrl-feather",
    name: "Feather watercolour",
    category: "memorial",
    tags: "memorial feather gentle soft peace remembrance watercolour watercolor painting",
  },
  {
    id: "line-mrl-star",
    name: "Guiding star line art",
    category: "memorial",
    tags: "memorial star guiding night shine remembrance line art outline drawing",
  },
  {
    id: "st-mem-polaroid",
    name: "Instant photo sticker",
    category: "memories",
    tags: "memories polaroid instant photo snapshot picture colour cartoon sticker",
  },
  {
    id: "st-mem-camera",
    name: "Retro camera sticker",
    category: "memories",
    tags: "memories camera retro photo vintage snapshot colour cartoon sticker",
  },
  {
    id: "wc-mem-locket",
    name: "Heart locket watercolour",
    category: "memories",
    tags: "memories locket heart necklace keepsake treasured watercolour watercolor painting",
  },
  {
    id: "wc-mem-postcard",
    name: "Postcard watercolour",
    category: "memories",
    tags: "memories postcard stamp letter souvenir holiday watercolour watercolor painting",
  },
  {
    id: "line-mem-journal",
    name: "Journal line art",
    category: "memories",
    tags: "memories journal diary notebook write story book line art outline drawing",
  },
] as const;
export type StyleClipartId = (typeof STYLE_CLIPART)[number]["id"];
/** Namibian life and culture (food, landmarks, crafts, more wildlife and plants) and seasonal pieces. Original art. */
export const MORE_CLIPART = [
  {
    id: "namibia-map",
    name: "Map of Namibia",
    category: "culture",
    tags: "namibia map country outline windhoek home land caprivi zambezi",
  },
  {
    id: "braai",
    name: "Braai",
    category: "culture",
    tags: "braai barbecue bbq grill fire sausage meat cooking family weekend",
  },
  {
    id: "potjie",
    name: "Potjie pot",
    category: "culture",
    tags: "potjie pot cast iron stew fire cooking three legged",
  },
  {
    id: "biltong",
    name: "Biltong",
    category: "culture",
    tags: "biltong dried meat snack hanging food",
  },
  {
    id: "namibian-sun",
    name: "Namibian sun",
    category: "culture",
    tags: "sun rays namibia flag national sunshine twelve",
  },
  {
    id: "basket",
    name: "Woven basket",
    category: "culture",
    tags: "basket woven craft weaving market handmade palm",
  },
  {
    id: "drum",
    name: "Drum",
    category: "culture",
    tags: "drum music rhythm dance celebration traditional",
  },
  {
    id: "christuskirche",
    name: "Christuskirche",
    category: "culture",
    tags: "christuskirche church windhoek landmark tower lutheran building",
  },
  {
    id: "hot-air-balloon",
    name: "Hot-air balloon",
    category: "culture",
    tags: "hot air balloon sossusvlei dunes flight sunrise adventure",
  },
  {
    id: "fish-eagle",
    name: "Fish eagle",
    category: "wildlife",
    tags: "fish eagle african bird of prey coat of arms caprivi okavango river",
  },
  {
    id: "kudu",
    name: "Kudu horns",
    category: "wildlife",
    tags: "kudu antelope horns spiral bush game",
  },
  {
    id: "lion",
    name: "Lion",
    category: "wildlife",
    tags: "lion mane big five king safari cat etosha",
  },
  {
    id: "rhino",
    name: "Rhino",
    category: "wildlife",
    tags: "rhino rhinoceros horn big five black rhino etosha damaraland",
  },
  {
    id: "quiver-tree",
    name: "Quiver tree",
    category: "plants",
    tags: "quiver tree kokerboom keetmanshoop south desert aloe",
  },
  {
    id: "makalani-palm",
    name: "Makalani palm",
    category: "plants",
    tags: "makalani palm tree north oshana ivory nut",
  },
  {
    id: "christmas-tree",
    name: "Christmas tree",
    category: "seasonal",
    tags: "christmas tree xmas december festive holiday",
  },
  {
    id: "bauble",
    name: "Bauble",
    category: "seasonal",
    tags: "bauble christmas ornament decoration xmas ball",
  },
  {
    id: "christmas-star",
    name: "Christmas star",
    category: "seasonal",
    tags: "star christmas bethlehem nativity festive night",
  },
  {
    id: "bell",
    name: "Bell",
    category: "seasonal",
    tags: "bell christmas ring jingle wedding festive",
  },
  {
    id: "candy-cane",
    name: "Candy cane",
    category: "seasonal",
    tags: "candy cane christmas sweet stripes festive",
  },
  {
    id: "stocking",
    name: "Stocking",
    category: "seasonal",
    tags: "stocking christmas gifts santa festive sock",
  },
  {
    id: "wreath",
    name: "Wreath",
    category: "seasonal",
    tags: "wreath christmas door holly festive circle",
  },
  {
    id: "santa-hat",
    name: "Santa hat",
    category: "seasonal",
    tags: "santa hat christmas father xmas festive red",
  },
  {
    id: "snowflake",
    name: "Snowflake",
    category: "seasonal",
    tags: "snowflake winter christmas ice cold crystal",
  },
  {
    id: "easter-egg",
    name: "Easter egg",
    category: "seasonal",
    tags: "easter egg spring april decorated",
  },
  { id: "bunny", name: "Bunny", category: "seasonal", tags: "bunny rabbit easter spring cute" },
  {
    id: "chick",
    name: "Chick",
    category: "seasonal",
    tags: "chick easter spring baby bird yellow",
  },
  {
    id: "cross",
    name: "Cross",
    category: "seasonal",
    tags: "cross easter church faith christian memorial good friday",
  },
  {
    id: "fireworks",
    name: "Fireworks",
    category: "seasonal",
    tags: "fireworks new year celebrate night party sparkle independence",
  },
  {
    id: "heart-arrow",
    name: "Heart and arrow",
    category: "seasonal",
    tags: "heart arrow valentine love cupid romance",
  },
  {
    id: "ice-cream",
    name: "Ice cream",
    category: "seasonal",
    tags: "ice cream summer holiday treat cone sweet",
  },
  {
    id: "beach-ball",
    name: "Beach ball",
    category: "seasonal",
    tags: "beach ball summer holiday swakopmund coast play",
  },
  {
    id: "sunglasses",
    name: "Sunglasses",
    category: "seasonal",
    tags: "sunglasses summer holiday sun cool shades",
  },
] as const;
export type MoreClipartId = (typeof MORE_CLIPART)[number]["id"];
/** Full-colour watercolour landscapes (one per destination, fixed colours) and line art (drawn in the item colour). Original art. */
export const ART_CLIPART = [
  {
    id: "wc-sossusvlei",
    name: "Sossusvlei watercolour",
    category: "places",
    tags: "sossusvlei deadvlei red orange dunes oryx quiver watercolour watercolor landscape painting namib",
  },
  {
    id: "wc-deadvlei",
    name: "Deadvlei watercolour",
    category: "places",
    tags: "deadvlei camelthorn clay pan dunes watercolour watercolor landscape painting namib",
  },
  {
    id: "wc-etosha",
    name: "Etosha watercolour",
    category: "places",
    tags: "etosha waterhole safari pan game park watercolour watercolor landscape painting",
  },
  {
    id: "wc-fish-river",
    name: "Fish River Canyon watercolour",
    category: "places",
    tags: "fish river canyon gorge south ai-ais watercolour watercolor landscape painting",
  },
  {
    id: "wc-skeleton-coast",
    name: "Skeleton Coast watercolour",
    category: "places",
    tags: "skeleton coast shipwreck fog atlantic sea watercolour watercolor landscape painting",
  },
  {
    id: "wc-swakopmund",
    name: "Swakopmund watercolour",
    category: "places",
    tags: "swakopmund lighthouse coast sea beach watercolour watercolor landscape painting",
  },
  {
    id: "wc-spitzkoppe",
    name: "Spitzkoppe watercolour",
    category: "places",
    tags: "spitzkoppe granite rock arch mountain sunset watercolour watercolor landscape painting",
  },
  {
    id: "wc-kolmanskop",
    name: "Kolmanskop watercolour",
    category: "places",
    tags: "kolmanskop ghost town house diamond sand watercolour watercolor landscape painting",
  },
  {
    id: "wc-damaraland",
    name: "Damaraland watercolour",
    category: "places",
    tags: "damaraland twyfelfontein table mountain welwitschia watercolour watercolor landscape painting",
  },
  {
    id: "wc-zambezi",
    name: "Zambezi watercolour",
    category: "places",
    tags: "zambezi caprivi river baobab sunset watercolour watercolor landscape painting",
  },
  {
    id: "open-african-safari",
    name: "African safari scene · Openclipart CC0",
    category: "wildlife",
    tags: "openclipart open source cc0 public domain african safari animals giraffe lion elephant panorama scene",
  },
  {
    id: "open-family-trees",
    name: "Family trees · Openclipart CC0",
    category: "family",
    tags: "openclipart open source cc0 public domain family tree genealogy heritage ancestors",
  },
  {
    id: "open-graduation-cap",
    name: "Graduation cap · Openclipart CC0",
    category: "graduation",
    tags: "openclipart open source cc0 public domain graduation education school university study",
  },
  {
    id: "open-birthday-cake",
    name: "Birthday cake · Openclipart CC0",
    category: "birthday",
    tags: "openclipart open source cc0 public domain birthday cake party celebration anniversary",
  },
  {
    id: "line-oryx",
    name: "Oryx line art",
    category: "wildlife",
    tags: "gemsbok antelope horns head line art outline drawing",
  },
  {
    id: "line-quiver-tree",
    name: "Quiver tree line art",
    category: "plants",
    tags: "quiver aloe south line art outline drawing",
  },
  {
    id: "line-acacia",
    name: "Camelthorn line art",
    category: "plants",
    tags: "acacia camelthorn thorn umbrella savanna line art outline drawing",
  },
  {
    id: "line-dunes",
    name: "Dunes line art",
    category: "places",
    tags: "dunes sand sun namib line art outline drawing",
  },
  {
    id: "line-sunburst",
    name: "Sunburst line art",
    category: "culture",
    tags: "sun rays sunburst decoration line art outline drawing",
  },
  {
    id: "line-flourish",
    name: "Dune flourish",
    category: "culture",
    tags: "flourish divider wave ornament decoration line art outline",
  },
  {
    id: "line-corner",
    name: "Corner ornament",
    category: "culture",
    tags: "corner frame border ornament decoration line art outline",
  },
] as const;
export type ArtClipartId = (typeof ART_CLIPART)[number]["id"];
/** Hollow decorative frames: place one over a photo and the photo shows through the middle. Two-tone (second colour on the inner line). */
export const FRAME_CLIPART = [
  {
    id: "frame-simple",
    name: "Simple double frame",
    category: "frames",
    tags: "frame border square double line photo classic",
  },
  {
    id: "frame-rounded",
    name: "Rounded frame",
    category: "frames",
    tags: "frame border rounded corners soft photo",
  },
  {
    id: "frame-stitched",
    name: "Stitched frame",
    category: "frames",
    tags: "frame border stitched dashed sewn craft scrapbook",
  },
  {
    id: "frame-arch",
    name: "Arch frame",
    category: "frames",
    tags: "frame arch window doorway wedding baby photo",
  },
  {
    id: "frame-circle",
    name: "Circle frame",
    category: "frames",
    tags: "frame circle round ring portrait photo",
  },
  {
    id: "frame-oval",
    name: "Oval frame",
    category: "frames",
    tags: "frame oval portrait vintage cameo photo",
  },
  {
    id: "frame-heart",
    name: "Heart frame",
    category: "frames",
    tags: "frame heart love wedding valentine anniversary photo",
  },
  {
    id: "frame-corners",
    name: "Corner brackets",
    category: "frames",
    tags: "frame corners brackets border modern minimal photo",
  },
  {
    id: "frame-photo-corners",
    name: "Album photo corners",
    category: "frames",
    tags: "frame photo corners album mount scrapbook retro",
  },
  {
    id: "frame-dots",
    name: "Dotted frame",
    category: "frames",
    tags: "frame dots dotted border playful photo",
  },
  {
    id: "frame-scallop",
    name: "Scalloped frame",
    category: "frames",
    tags: "frame scallop scalloped lace edge baby birthday photo",
  },
  {
    id: "frame-ornate",
    name: "Ornate frame",
    category: "frames",
    tags: "frame ornate corners diamonds vintage elegant wedding photo",
  },
  {
    id: "frame-wreath",
    name: "Leaf wreath",
    category: "frames",
    tags: "frame wreath leaves round nature christmas wedding photo",
  },
  {
    id: "frame-sunburst",
    name: "Sunburst frame",
    category: "frames",
    tags: "frame sunburst sun rays namib africa warm photo",
  },
  {
    id: "frame-bunting",
    name: "Bunting banner",
    category: "frames",
    tags: "bunting banner flags party birthday celebration decoration",
  },
] as const;
export type FrameClipartId = (typeof FRAME_CLIPART)[number]["id"];
/** Namibian plants, each a separate piece on a clear background: colour stickers (st-), watercolours (wc-plant-) and line art (line-, item colour). Original art. */
export const PLANT_CLIPART = [
  {
    id: "st-quiver-tree",
    name: "Quiver tree sticker",
    category: "plants",
    tags: "quiver aloe south keetmanshoop colour cartoon sticker",
  },
  {
    id: "st-welwitschia",
    name: "Welwitschia sticker",
    category: "plants",
    tags: "welwitschia namib desert plant oldest colour cartoon sticker",
  },
  {
    id: "st-camelthorn",
    name: "Camelthorn tree sticker",
    category: "plants",
    tags: "acacia camelthorn thorn umbrella kalahari savanna colour cartoon sticker",
  },
  {
    id: "st-aloe",
    name: "Aloe sticker",
    category: "plants",
    tags: "aloe windhoek red flower succulent colour cartoon sticker",
  },
  {
    id: "st-lithops",
    name: "Living stones sticker",
    category: "plants",
    tags: "lithops living stones succulent desert flower pebble colour cartoon sticker",
  },
  {
    id: "wc-plant-quiver",
    name: "Quiver tree watercolour",
    category: "plants",
    tags: "quiver aloe south keetmanshoop watercolour watercolor painting",
  },
  {
    id: "wc-plant-welwitschia",
    name: "Welwitschia watercolour",
    category: "plants",
    tags: "welwitschia namib desert plant oldest watercolour watercolor painting",
  },
  {
    id: "wc-plant-camelthorn",
    name: "Camelthorn tree watercolour",
    category: "plants",
    tags: "acacia camelthorn thorn umbrella kalahari savanna watercolour watercolor painting",
  },
  {
    id: "wc-plant-aloe",
    name: "Aloe watercolour",
    category: "plants",
    tags: "aloe windhoek red flower succulent watercolour watercolor painting",
  },
  {
    id: "wc-plant-lithops",
    name: "Living stones watercolour",
    category: "plants",
    tags: "lithops living stones succulent desert flower pebble watercolour watercolor painting",
  },
  {
    id: "line-welwitschia",
    name: "Welwitschia line art",
    category: "plants",
    tags: "welwitschia namib desert plant line art outline drawing",
  },
  {
    id: "line-aloe",
    name: "Aloe line art",
    category: "plants",
    tags: "aloe windhoek flower succulent line art outline drawing",
  },
  {
    id: "line-lithops",
    name: "Living stones line art",
    category: "plants",
    tags: "lithops living stones succulent desert flower line art outline drawing",
  },
] as const;
export type PlantClipartId = (typeof PLANT_CLIPART)[number]["id"];
/** Every piece of clip art, Namibian places and wildlife first, then the book-theme packs, then culture and seasons. */
export const CLIPART_LIBRARY = [
  ...NAMIBIA_CLIPART,
  ...THEME_CLIPART,
  ...WEDDING_CLIPART,
  ...BABY_CLIPART,
  ...BIRTHDAY_CLIPART,
  ...GRADUATION_CLIPART,
  ...FAMILY_CLIPART,
  ...TRAVEL_CLIPART,
  ...FRIENDS_CLIPART,
  ...MEMORIAL_CLIPART,
  ...MEMORIES_CLIPART,
  ...STYLE_CLIPART,
  ...MORE_CLIPART,
  ...ART_CLIPART,
  ...FRAME_CLIPART,
  ...PLANT_CLIPART,
  ...KIDS_CLIPART,
] as const;
export type ClipartId =
  | NamibiaClipartId
  | ThemeClipartId
  | WeddingClipartId
  | BabyClipartId
  | BirthdayClipartId
  | GraduationClipartId
  | FamilyClipartId
  | TravelClipartId
  | FriendsClipartId
  | MemorialClipartId
  | MemoriesClipartId
  | StyleClipartId
  | MoreClipartId
  | ArtClipartId
  | FrameClipartId
  | PlantClipartId
  | KidsClipartId;
export const isNamibiaClipart = (d: string | undefined): d is ClipartId =>
  CLIPART_LIBRARY.some((c) => c.id === d);
export const COVER_DECORATIONS = [
  "heart",
  "star",
  "flower",
  "sun",
  "compass",
  "leaf",
  "circle",
  "line",
  "rect",
] as const;
const SHAPE_TAGS: Record<(typeof COVER_DECORATIONS)[number], string> = {
  heart: "love romance wedding valentine",
  star: "favourite night sparkle celebrate",
  flower: "bloom garden spring floral",
  sun: "sunshine day summer warm",
  compass: "travel direction adventure map explore",
  leaf: "nature green plant tree",
  circle: "round dot frame",
  line: "divider rule stroke separator",
  rect: "rectangle block panel band box scrim backing",
};
export const CLIPART_CATEGORIES = [
  { id: "all", name: "All" },
  { id: "places", name: "Places" },
  { id: "wildlife", name: "Wildlife" },
  { id: "plants", name: "Plants" },
  { id: "culture", name: "Namibia life" },
  { id: "seasonal", name: "Seasons" },
  { id: "baby", name: "Baby" },
  { id: "birthday", name: "Birthday" },
  { id: "wedding", name: "Wedding" },
  { id: "graduation", name: "Graduation" },
  { id: "family", name: "Family" },
  { id: "travel", name: "Travel" },
  { id: "friends", name: "Friends" },
  { id: "memorial", name: "Memorial" },
  { id: "memories", name: "Memories" },
  { id: "kids", name: "Kids" },
  { id: "frames", name: "Frames" },
  { id: "shapes", name: "Shapes" },
] as const;
export type ClipartCategory = (typeof CLIPART_CATEGORIES)[number]["id"];
/** Which clip art category a book theme opens on in the picker (the customer can still pick All). */
export const THEME_CLIPART_CATEGORY: Record<string, ClipartCategory> = {
  baby: "baby",
  "first-birthday": "baby",
  birthday: "birthday",
  wedding: "wedding",
  anniversary: "wedding",
  graduation: "graduation",
  family: "family",
  travel: "travel",
  friendship: "friends",
  general: "memories",
  other: "memories",
};
export const clipartCategoryForTheme = (themeId?: string | null): ClipartCategory =>
  (themeId && THEME_CLIPART_CATEGORY[themeId]) || "all";
/** Filters the clip art library by category and a search phrase (every word must match a name or tag). */
export function searchClipart(query: string, category: ClipartCategory = "all") {
  const plain = (t: string) =>
    t
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const words = plain(query).split(/\s+/).filter(Boolean);
  const hit = (text: string) => words.every((w) => plain(text).includes(w));
  return {
    namibia: CLIPART_LIBRARY.filter(
      (c) => (category === "all" || category === c.category) && hit(`${c.name} ${c.tags}`),
    ),
    shapes: COVER_DECORATIONS.filter(
      (d) => (category === "all" || category === "shapes") && hit(`${d} ${SHAPE_TAGS[d]}`),
    ),
  };
}
export type CoverDecoration = (typeof COVER_DECORATIONS)[number] | ClipartId;

const clipartNames = new Map<string, string>(CLIPART_LIBRARY.map(({ id, name }) => [id, name]));
export function artworkName(decoration: CoverDecoration | undefined): string {
  if (!decoration) return "Decoration";
  if (decoration === "rect") return "Rectangle";
  return clipartNames.get(decoration) ?? decoration[0]!.toUpperCase() + decoration.slice(1);
}
export const COVER_PATTERNS = ["none", "dots", "stripes", "grid", "waves"] as const;
export type CoverPattern = (typeof COVER_PATTERNS)[number];
export type CoverItemColour = CaptionStyle["colour"] | "ivory";
/** One independently editable cover object. Geometry is percent of the cover; array order is stacking order. */
export type CoverItem = {
  id: string;
  kind: "text" | "photo" | "decoration";
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  text?: string;
  font?: CaptionStyle["font"];
  size?: number;
  colour?: CoverItemColour;
  align?: CaptionStyle["align"];
  imageId?: string | null;
  crop?: Crop;
  border?: PhotoBorderId | undefined;
  decoration?: CoverDecoration;
  /** Mirror left-to-right (photos and clip art). Missing = not flipped. */
  flipX?: boolean;
  /** 0.1 to 1; missing = fully opaque. */
  opacity?: number;
  /** Second colour for the faded layers of clip art; missing = same as `colour`. */
  accent?: CoverItemColour | undefined;
  /** Text styling for editorial pages. All optional; missing = the old look. */
  italic?: boolean | undefined;
  /** CSS font weight, 300 to 800. */
  weight?: number | undefined;
  /** Letter spacing in em (0.12 is a wide caps line). */
  letterSpacing?: number | undefined;
  /** Line height as a multiple of the size (default 1.25). */
  lineHeight?: number | undefined;
  /** Where the text sits in its box; missing = top. */
  valign?: "top" | "middle" | "bottom" | undefined;
  /** Large first letter on the first line of a text box. */
  dropCap?: boolean | undefined;
  /** Backing behind text so it reads over a photo: a swatch name or CSS colour, 0 to 1 opacity, optionally fading to clear at the top. */
  fill?: { colour: string; opacity: number; gradient?: boolean | undefined } | undefined;
  /** May touch or cross the trim (0 to 100 percent) instead of staying inside the 5 to 95 safe area. */
  bleed?: boolean | undefined;
  /** Makes a text item a magazine text frame: columns, a style preset and a story that can continue in another frame (src/lib/typography). */
  frame?: TextFrame | undefined;
  /** Draws a speech, thought or shout bubble behind a text frame (children's books; src/lib/book/bubble-geometry.ts). */
  bubble?: BubbleSpec | undefined;
};
/** Print-safe area, in percent of the cover. */
export const COVER_SAFE = { min: 5, max: 95 } as const;
const MIN_ITEM = 6;

export function clampCoverItem(item: CoverItem): CoverItem {
  const lo = item.bleed ? 0 : COVER_SAFE.min,
    hi = item.bleed ? 100 : COVER_SAFE.max;
  const w = Math.min(hi - lo, Math.max(MIN_ITEM, item.w));
  const h = Math.min(hi - lo, Math.max(MIN_ITEM, item.h));
  return {
    ...item,
    w,
    h,
    x: Math.min(hi - w, Math.max(lo, item.x)),
    y: Math.min(hi - h, Math.max(lo, item.y)),
  };
}
/** Photos and decorations scale proportionally; text boxes resize freely. */
export function resizeCoverItem(item: CoverItem, dx: number, dy: number): CoverItem {
  if (item.kind === "text") return clampCoverItem({ ...item, w: item.w + dx, h: item.h + dy });
  const limit = Math.min(COVER_SAFE.max - item.x, COVER_SAFE.max - item.y);
  const scale = Math.max(
    MIN_ITEM / Math.min(item.w, item.h),
    Math.min((item.w + dx) / item.w, limit / Math.max(item.w, item.h)),
  );
  return clampCoverItem({ ...item, w: item.w * scale, h: item.h * scale });
}
export function newCoverItem(kind: CoverItem["kind"], extra: Partial<CoverItem> = {}): CoverItem {
  const base: CoverItem = { id: localUuid(), kind, x: 30, y: 35, w: 40, h: 30, rotation: 0 };
  if (kind === "text")
    Object.assign(base, {
      x: 15,
      y: 40,
      w: 70,
      h: 14,
      text: "Your text",
      font: "serif",
      size: 6,
      colour: "ink",
      align: "center",
    });
  if (kind === "photo") Object.assign(base, { imageId: null, crop: studioCrop(), border: "none" });
  if (kind === "decoration")
    Object.assign(base, { x: 40, y: 40, w: 20, h: 20, decoration: "heart", colour: "terracotta" });
  return clampCoverItem({ ...base, ...extra });
}
/** Anything that carries free-form items: a cover or an interior page. */
type ItemHolder = { items?: CoverItem[] | undefined };
const withItems = <T extends ItemHolder>(cover: T, items: CoverItem[]): T => ({ ...cover, items });
export const addCoverItem = <T extends ItemHolder>(cover: T, item: CoverItem): T =>
  withItems(cover, [...(cover.items ?? []), item]);

/** Keep visible kit art when a customer adds the first layer. Older covers with custom layers retain their own artwork. */
export function addStudioCoverItem(
  cover: StudioCover,
  item: CoverItem,
  palette: StudioPalette | undefined,
): StudioCover {
  const keepKit = !cover.items?.length && !cover.kitArtEdited && kitOf(palette);
  return addCoverItem(keepKit ? { ...cover, kitArtEdited: [] } : cover, item);
}
export const updateCoverItem = <T extends ItemHolder>(
  cover: T,
  id: string,
  patch: Partial<CoverItem>,
): T =>
  withItems(
    cover,
    (cover.items ?? []).map((i) =>
      i.id === id
        ? i.kind === "photo"
          ? { ...i, ...patch, ...clampPhotoFrame({ ...i, ...patch }) }
          : clampCoverItem({ ...i, ...patch })
        : i,
    ),
  );
export const removeCoverItem = <T extends ItemHolder>(cover: T, id: string): T =>
  withItems(
    cover,
    (cover.items ?? []).filter((i) => i.id !== id),
  );
export function duplicateCoverItem<T extends ItemHolder>(
  cover: T,
  id: string,
): { cover: T; id: string | null } {
  const items = cover.items ?? [];
  const index = items.findIndex((i) => i.id === id);
  const source = items[index];
  if (!source) return { cover, id: null };
  const copy = clampCoverItem({ ...source, id: localUuid(), x: source.x + 4, y: source.y + 4 });
  const next = [...items];
  next.splice(index + 1, 0, copy);
  return { cover: withItems(cover, next), id: copy.id };
}
/** direction 1 = bring forward, -1 = send backward. */
export function moveCoverItemLayer<T extends ItemHolder>(
  cover: T,
  id: string,
  direction: 1 | -1,
): T {
  const items = [...(cover.items ?? [])];
  const index = items.findIndex((i) => i.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= items.length) return cover;
  const source = items[index],
    destination = items[target];
  if (!source || !destination) return cover;
  [items[index], items[target]] = [destination, source];
  return withItems(cover, items);
}

/** Matches the existing cover styles exactly; old drafts need no migration. */
export function coverPhotoFrame(style: StudioCoverStyle): PhotoFrame {
  const frames: Partial<Record<StudioCoverStyle, PhotoFrame>> = {
    photo: { x: 0, y: 0, w: 100, h: 100, rotation: 0 },
    linen: { x: 20, y: 10, w: 60, h: 54, rotation: 0 },
    travel: { x: 8, y: 19, w: 84, h: 44, rotation: 0 },
    family: { x: 19, y: 17, w: 62, h: 44, rotation: 0 },
    wedding: { x: 25, y: 19, w: 50, h: 41, rotation: 0 },
    namibia: { x: 30, y: 0, w: 70, h: 62, rotation: 0 },
    graduation: { x: 25, y: 19, w: 50, h: 40, rotation: 0 },
  };
  return frames[style] ?? { x: 10, y: 8, w: 80, h: 58, rotation: 0 };
}

/**
 * Rotated corners stay inside the trimmed page. Safe-area warnings are separate.
 * `aspect` is the page width / height: a turned frame's box is worked out in real lengths, so on a wide or tall page it is not the same in x and y.
 */
export function clampPhotoFrame(frame: PhotoFrame, aspect = 1): PhotoFrame {
  const rotation = ((((frame.rotation + 180) % 360) + 360) % 360) - 180;
  const angle = (rotation * Math.PI) / 180;
  const c = Math.abs(Math.cos(angle)),
    s = Math.abs(Math.sin(angle));
  const boxW = (w: number, h: number) => (w * aspect * c + h * s) / aspect,
    boxH = (w: number, h: number) => w * aspect * s + h * c;
  let w = Math.max(6, Math.min(100, frame.w)),
    h = Math.max(6, Math.min(100, frame.h));
  const scale = Math.min(1, 100 / boxW(w, h), 100 / boxH(w, h));
  w *= scale;
  h *= scale;
  const bw = boxW(w, h),
    bh = boxH(w, h);
  const cx = Math.min(100 - bw / 2, Math.max(bw / 2, frame.x + frame.w / 2));
  const cy = Math.min(100 - bh / 2, Math.max(bh / 2, frame.y + frame.h / 2));
  return { ...frame, x: cx - w / 2, y: cy - h / 2, w, h, rotation };
}

export function resizePhotoFrame(frame: PhotoFrame, scale: number): PhotoFrame {
  const k = Math.max(6 / Math.min(frame.w, frame.h), scale);
  return clampPhotoFrame({
    ...frame,
    x: frame.x + (frame.w * (1 - k)) / 2,
    y: frame.y + (frame.h * (1 - k)) / 2,
    w: frame.w * k,
    h: frame.h * k,
  });
}

export function photoOutsideSafeArea(frame: PhotoFrame): boolean {
  const a = (frame.rotation * Math.PI) / 180;
  const w = frame.w * Math.abs(Math.cos(a)) + frame.h * Math.abs(Math.sin(a));
  const h = frame.w * Math.abs(Math.sin(a)) + frame.h * Math.abs(Math.cos(a));
  const cx = frame.x + frame.w / 2,
    cy = frame.y + frame.h / 2;
  return cx - w / 2 < 5 || cy - h / 2 < 5 || cx + w / 2 > 95 || cy + h / 2 > 95;
}

/** Remove this frame from the page without deleting its source photo. */
export function removeStudioSlot(
  design: StudioDesign,
  pageId: string,
  index: number,
): StudioDesign {
  const page = design.pages.find((p) => p.id === pageId);
  const slot = page?.slots[index];
  if (!page || !slot || slot.hidden) return design;
  const slots =
    slot.free && index >= getLayout(page.layoutId).slots.length
      ? page.slots.filter((_, i) => i !== index)
      : page.slots.map((s, i) => (i === index ? { ...s, hidden: true, imageId: null } : s));
  return { ...design, pages: design.pages.map((p) => (p.id === pageId ? { ...p, slots } : p)) };
}

/** Move a page photo one step in the visual stack without changing its slot or crop. */
export function shiftStudioSlotLayer(
  design: StudioDesign,
  pageId: string,
  index: number,
  direction: 1 | -1,
): StudioDesign {
  const page = design.pages.find((p) => p.id === pageId);
  if (!page?.slots[index]?.imageId || page.slots[index]?.hidden) return design;
  const layout = getLayout(page.layoutId);
  const ordered = page.slots
    .flatMap((slot, i) => {
      const rect = layout.slots[i];
      const frame = slot.frame ?? (rect ? { ...rect, rotation: 0, layer: i } : undefined);
      return slot.hidden || !slot.imageId || !frame ? [] : [{ i, frame }];
    })
    .sort((a, b) => (a.frame.layer ?? a.i) - (b.frame.layer ?? b.i) || a.i - b.i);
  const pos = ordered.findIndex((s) => s.i === index);
  const other = pos + direction;
  if (pos < 0 || other < 0 || other >= ordered.length) return design;
  const source = ordered[pos]!;
  ordered[pos] = ordered[other]!;
  ordered[other] = source;
  const layers = new Map(ordered.map(({ i, frame }, layer) => [i, { ...frame, layer }]));
  return {
    ...design,
    pages: design.pages.map((p) =>
      p.id === pageId
        ? {
            ...p,
            slots: p.slots.map((slot, i) =>
              layers.has(i) ? { ...slot, frame: layers.get(i) } : slot,
            ),
          }
        : p,
    ),
  };
}

export function updateStudioSlot(
  design: StudioDesign,
  pageId: string,
  index: number,
  patch: Partial<BookPageData["slots"][number]>,
): StudioDesign {
  return {
    ...design,
    pages: design.pages.map((p) =>
      p.id === pageId
        ? { ...p, slots: p.slots.map((s, i) => (i === index ? { ...s, ...patch } : s)) }
        : p,
    ),
  };
}

export function addStudioPhotoAt(
  design: StudioDesign,
  pageId: string,
  imageId: string,
  point: { x: number; y: number },
): StudioDesign {
  return {
    ...design,
    pages: design.pages.map((p) =>
      p.id !== pageId
        ? p
        : {
            ...p,
            slots: [
              ...p.slots,
              {
                free: true,
                imageId,
                crop: studioCrop(),
                frame: clampPhotoFrame({
                  x: point.x - 20,
                  y: point.y - 15,
                  w: 40,
                  h: 30,
                  rotation: 0,
                  layer: p.slots.length,
                }),
              },
            ],
          },
    ),
  };
}

/** A copy of a page placed right after it, with new page and item ids. */
export function duplicateStudioPage(
  design: StudioDesign,
  pageId: string,
): { design: StudioDesign; id: string | null } {
  const index = design.pages.findIndex((p) => p.id === pageId);
  const source = design.pages[index];
  if (!source) return { design, id: null };
  const copy: BookPageData = { ...structuredClone(source), id: localUuid() };
  if (copy.items) copy.items = copy.items.map((i) => ({ ...i, id: localUuid() }));
  // A copy lands on the other side of the pair, so it cannot carry the original's spread.
  delete copy.spread;
  const pages = [...design.pages];
  pages.splice(index + 1, 0, copy);
  return { design: { ...design, pages }, id: copy.id };
}

export type StudioPhotoLocation = {
  section: "front" | "back" | "pages";
  label: string;
  pageId?: string;
};

/** One destination per cover, page or spread where a photo can be seen. */
export function studioPhotoLocations(design: StudioDesign) {
  const locations = new Map<string, StudioPhotoLocation[]>();
  function record(ids: (string | null | undefined)[], location: StudioPhotoLocation) {
    for (const id of new Set(ids)) {
      if (!id) continue;
      const existing = locations.get(id);
      if (existing) existing.push(location);
      else locations.set(id, [location]);
    }
  }
  const photosOn = (items?: CoverItem[]) =>
    (items ?? []).filter((i) => i.kind === "photo").map((i) => i.imageId);
  const recordCover = (section: "front" | "back", label: string) => {
    const cover = design[section];
    record([cover.style === "minimal" ? null : cover.imageId, ...photosOn(cover.items)], {
      section,
      label,
    });
  };
  recordCover("front", "Front cover");
  design.pages.forEach((page, index) => {
    record(
      [...page.slots.filter((s) => !s.hidden).map((s) => s.imageId), ...photosOn(page.items)],
      { section: "pages", pageId: page.id, label: `Page ${index + 1}` },
    );
    if (index % 2 === 0 && design.pages[index + 1]) {
      record(photosOn(page.spread?.items), {
        section: "pages",
        pageId: page.id,
        label: `Pages ${index + 1}–${index + 2}`,
      });
    }
  });
  recordCover("back", "Back cover");
  return locations;
}

/** Every customer photo id placed anywhere in the book (covers, cover elements, page slots). Sample pictures (s1, s2, ...) are not photos. */
export function studioUsedImageIds(design: StudioDesign): Set<string> {
  const ids = new Set<string>();
  const add = (id: string | null | undefined) => {
    if (id && !isSampleImageId(id)) ids.add(id);
  };
  for (const c of [design.front, design.back]) {
    add(c.imageId);
    for (const it of c.items ?? []) add(it.imageId);
  }
  for (const p of design.pages) {
    for (const s of p.slots) add(s.imageId);
    for (const it of p.items ?? []) add(it.imageId);
    for (const it of p.spread?.items ?? []) add(it.imageId);
  }
  return ids;
}

/** Layout used for an added page by how many photos go on it. */
const AUTOFILL_LAYOUT: Record<number, LayoutId> = {
  1: "full-caption",
  2: "two-rows",
  3: "feature-left",
  4: "grid-4",
};
/** How added pages are laid out: a mix with rhythm, one big photo per page, or busy collage pages. */
export type AutofillStyle = "mixed" | "big" | "collage";
export const AUTOFILL_STYLES: { id: AutofillStyle; name: string; hint: string }[] = [
  { id: "mixed", name: "Mixed", hint: "Hero pages, pairs and trios for rhythm" },
  { id: "big", name: "Big photos", hint: "One large photo per page" },
  { id: "collage", name: "Collage", hint: "Three or four photos per page" },
];
/** Photos per added page, repeated, for each style. */
const AUTOFILL_RHYTHMS: Record<AutofillStyle, number[]> = {
  mixed: [1, 2, 3, 2],
  big: [1],
  collage: [3, 4],
};

/**
 * Autofill v2: places ALL unused photos. Fills every empty spot (front cover first, then pages in
 * order), then adds pages until every photo has a place. One design change, so a single Undo reverses it.
 *
 * mode "fill" (default) keeps every photo where it is and only places the unused ones.
 * mode "rearrange" first lifts every photo off the interior pages (they stay in the photo library, the cover
 * photo stays on the cover, and page layouts, captions and clip art are kept) and then lays them out again
 * in photo order. Photos used by free items (cover or page elements) stay where they are.
 */
export function autofillStudio(
  design: StudioDesign,
  order: string[],
  opts: { mode?: "fill" | "rearrange"; style?: AutofillStyle } = {},
): { design: StudioDesign; placed: number; pages: number; added: number; unplaced: number } {
  const rhythm = AUTOFILL_RHYTHMS[opts.style ?? "mixed"];
  const base = structuredClone(design);
  if (opts.mode === "rearrange")
    for (const page of base.pages) for (const slot of page.slots) slot.imageId = null;
  const used = studioUsedImageIds(base);
  const queue = order.filter((id) => !used.has(id));
  const start = queue.length;
  const next = base;
  const touched = new Set<string>();
  // A sample picture counts as an empty spot: the customer's photo takes its place.
  const open = (id: string | null) => !id || isSampleImageId(id);
  const foilImprintCover = next.coverStock === "linen" && next.linen?.coverStyle === "foil-imprint";
  if (!foilImprintCover && open(next.front.imageId) && queue.length)
    next.front.imageId = queue.shift() ?? null;
  for (const page of next.pages)
    for (const slot of page.slots)
      if (!slot.hidden && open(slot.imageId) && queue.length) {
        slot.imageId = queue.shift() ?? null;
        touched.add(page.id);
      }
  let added = 0;
  const limit = bookLimits(next).max;
  while (queue.length && next.pages.length < limit) {
    const n = Math.min(queue.length, rhythm[added % rhythm.length]!);
    const page = newStudioPage(AUTOFILL_LAYOUT[n]!, queue.splice(0, n));
    next.pages.push(page);
    touched.add(page.id);
    added++;
  }
  return {
    design: next,
    placed: start - queue.length,
    pages: touched.size,
    added,
    unplaced: queue.length,
  };
}

/** Most interior pages Autofill may grow a photo book to (a children's book stops at its own last count, see bookLimits); photos that do not fit stay unplaced. */
export const AUTOFILL_MAX_PAGES = 100;

/** Mixed starter layouts, so a new book does not open as a run of identical caption pages. */
export const STARTER_LAYOUTS: LayoutId[] = [
  "full-caption",
  "two-rows",
  "feature-left",
  "full",
  "two-columns",
  "grid-4",
];
/** Smallest printable book (keep in step with MIN_PAGES in catalog.ts). */
export const STARTER_PAGE_COUNT = 20;

/** Adds empty pages, cycling through `layouts`, until the book reaches `count` pages. */
export function padStudioPages(
  pages: BookPageData[],
  count = STARTER_PAGE_COUNT,
  layouts: LayoutId[] = STARTER_LAYOUTS,
): BookPageData[] {
  const next = [...pages];
  const cycle = layouts.length ? layouts : STARTER_LAYOUTS;
  while (next.length < count) next.push(newStudioPage(cycle[next.length % cycle.length]!, []));
  return next;
}
