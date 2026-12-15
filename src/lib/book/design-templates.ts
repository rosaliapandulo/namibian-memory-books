import { bookLimits } from "./trims";
import {
  CLIPART_LIBRARY,
  withoutTemplatePainting,
  autofillStudio,
  newStudioPage,
  padStudioPages,
  STARTER_LAYOUTS,
  type CoverItem,
  type CoverDecoration,
  type ClipartId,
  type CoverItemColour,
  type StudioCover,
  type StudioCoverStyle,
  type StudioDesign,
  type StudioPalette,
} from "./studio";
import type { BookPageData, LayoutId, RenderImage } from "./types";
import { templateImages, templateToDesign, type StudioTemplateData } from "./template-data";
import { isSampleImageId } from "./sample-images";
import type { PhotoBorderId } from "./photo-borders";
import type { SamplePhoto } from "./sample-photos";
import { PLACEHOLDER_WORDS, placeholderCaption, placeholderForItem } from "./placeholder-words";
import { resolveTemplateId, TEMPLATE_ALIASES } from "./template-aliases";
import { NAMIBIA_SAMPLE_MAGAZINE } from "./templates-data/namibia-sample-magazine";
import { TRAVEL_MAGAZINE } from "./templates-data/travel-magazine";
import { PORTRAIT_GALLERY } from "./templates-data/portrait-gallery";
import { CHILDRENS_STORY_BOOK } from "./templates-data/childrens-story-book";
import { FAMILY_COOKBOOK } from "./templates-data/family-cookbook";
import { SCHOOL_YEARBOOK } from "./templates-data/school-yearbook";
import { kitOf, LOOK_KITS, markKitPages } from "./look-kit";

/**
 * Reusable, original design templates: 16 designs, each for one kind of book. Add a new entry to DESIGN_TEMPLATES to add a design;
 * the editor needs no changes. Remember to list it in a theme (themes.ts), or its Select button does nothing.
 * Old ids keep working: see template-aliases.ts.
 */
export const DESIGN_CATEGORIES = [
  "Weddings and anniversaries",
  "Babies and children",
  "Birthdays",
  "School and graduation",
  "Family and heritage",
  "Travel and Namibia",
  "Friends and albums",
] as const;
export type DesignCategory = (typeof DESIGN_CATEGORIES)[number];

/** A picture drawn on the cover of a travel template, in place of the photograph: the template keeps its pages and colours. */
export type CoverArt = {
  id: string;
  /** What the art shows, in plain words. */
  label: string;
  clip: CoverDecoration;
  clipColour: CoverItemColour;
  /** Cover colour, and whether the cover text is light on it. */
  cover: string;
  light: boolean;
  /** The sample picture the preview leads with when this art is chosen. */
  lead: SamplePhoto;
  /** The id this art used to have as a template of its own (see template-aliases.ts); a link with it opens the same cover. */
  linkId: string;
};

export type CoverEdition = {
  id: string;
  label: string;
  /** Real photographic sample key for storefront/preview cover (never a flat SVG replacement). */
  lead?: SamplePhoto;
  /** Optional cover style override (e.g. "photo" | "editorial" | "linen"). */
  style?: StudioCoverStyle;
  /** Optional cover surface colour & light-text flag. */
  cover?: string;
  light?: boolean;
};

export type DesignTemplate = {
  id: string;
  name: string;
  category: DesignCategory;
  description: string;
  palette: StudioPalette;
  cover: Pick<StudioCover, "style" | "font" | "placement" | "subtitle"> & { items?: CoverItem[] };
  backTitle: string;
  layouts: LayoutId[];
  /** Six short captions for the sample pages in the gallery. Plain words that suit any photo of that kind. */
  captions: string[];
  /** The first caption. */
  sampleCaption: string;
  /** The title a new book starts with, and the title on the gallery cover. The customer replaces it. */
  coverTitle: string;
  sampleBorder?: PhotoBorderId;
  sample: "wedding" | "family" | "baby" | "travel" | "birthday" | "graduation" | "covers";
  /** A finished book stored as data (see template-data.ts). When present, applying the template uses these pages instead of cycling `layouts`. */
  interior?: StudioTemplateData;
  /** Cover art choices (travel templates). */
  coverArt?: CoverArt[];
  paintings?: readonly ClipartId[];
  /** Set on a template returned for one cover art choice. */
  activeArt?: string;
  /** Set on a template returned for one physical cover edition choice. */
  coverEdition?: string;
  /** Custom edition list carried across catalog clones when `id` differs from the base template. */
  coverEditions?: CoverEdition[];
};

const p = (
  paper: string,
  ink: string,
  accent: string,
  cover: string,
  coverText: string,
  italic = false,
): StudioPalette => ({ paper, ink, accent, cover, coverText, italic });
const NAMIBIA_LAYOUTS: LayoutId[] = ["full", "two-rows", "full-caption", "feature-left"];

type Spec = Omit<DesignTemplate, "sampleCaption" | "captions" | "cover" | "palette"> & {
  captions: string[];
  palette: StudioPalette;
  cover: DesignTemplate["cover"];
};
const make = (s: Spec): DesignTemplate => ({ ...s, sampleCaption: s.captions[0]! });

/** A template whose pages come from stored data: the cover, palette and every page are taken from `data`. */
const stored = (
  data: StudioTemplateData,
  o: {
    description: string;
    layouts: LayoutId[];
    captions: string[];
    coverTitle: string;
    sample?: DesignTemplate["sample"];
  },
): DesignTemplate =>
  make({
    id: data.id,
    name: data.name,
    category: data.category,
    description: o.description,
    palette: data.palette,
    cover: {
      style: data.front.style,
      font: data.front.font,
      placement: data.front.placement,
      subtitle: data.front.subtitle,
    },
    backTitle: data.back.title,
    layouts: o.layouts,
    captions: o.captions,
    coverTitle: o.coverTitle,
    sample: o.sample ?? "travel",
    interior: data,
  });

const PHOTO_COVER_PALETTE_TEXT = "oklch(0.97 0.01 85)";
const WEDDING_COVER = "oklch(0.93 0.025 85)";

export const DESIGN_TEMPLATES: DesignTemplate[] = [
  // Weddings and anniversaries
  make({
    id: "cream-gold-wedding",
    name: "Cream and gold wedding book",
    category: "Weddings and anniversaries",
    description:
      "A wedding book on cream pages with gold lines. Room for the big photos and a few words.",
    palette: p(
      "oklch(0.975 0.012 85)",
      "oklch(0.32 0.03 60)",
      "oklch(0.7 0.1 80)",
      WEDDING_COVER,
      "oklch(0.4 0.06 70)",
      true,
    ),
    cover: { style: "linen", font: "serif", placement: "bottom", subtitle: "Our wedding day" },
    backTitle: "Thank you for sharing our day",
    layouts: ["framed", "full", "two-columns", "full-caption", "feature-left"],
    coverTitle: "Our wedding",
    sampleBorder: "thin",
    sample: "wedding",
    captions: [
      "The first dance.",
      "Walking in together.",
      "Rings and flowers.",
      "The whole family together.",
      "Cutting the cake.",
      "A quiet moment.",
    ],
  }),
  make({
    id: "soft-rose-anniversary",
    name: "Soft rose anniversary book",
    category: "Weddings and anniversaries",
    description: "An anniversary book in soft grey and rose. Good for then-and-now photos.",
    palette: p(
      "oklch(0.97 0.006 20)",
      "oklch(0.33 0.02 20)",
      "oklch(0.7 0.06 15)",
      "oklch(0.82 0.04 18)",
      "oklch(0.3 0.03 20)",
      true,
    ),
    cover: {
      style: "editorial",
      font: "serif",
      placement: "bottom",
      subtitle: "Our years together",
    },
    backTitle: "Still side by side",
    layouts: ["full-caption", "two-rows", "framed", "two-columns"],
    coverTitle: "Our anniversary",
    sampleBorder: "polaroid",
    sample: "wedding",
    captions: [
      "Then and now.",
      "A trip we took.",
      "Dinner together.",
      "Friends and family around us.",
      "A quiet evening.",
      "Another year.",
    ],
  }),
  // Babies and children
  make({
    id: "pale-pink-baby",
    name: "Pale pink baby book",
    category: "Babies and children",
    description:
      "A baby book for the first year. Soft pink and yellow pages with space around each photo.",
    palette: p(
      "oklch(0.985 0.012 60)",
      "oklch(0.42 0.04 30)",
      "oklch(0.78 0.08 30)",
      "oklch(0.9 0.05 70)",
      "oklch(0.42 0.05 35)",
      true,
    ),
    cover: { style: "editorial", font: "serif", placement: "bottom", subtitle: "The first year" },
    backTitle: "Welcome to the family",
    layouts: ["framed", "two-rows", "full-caption", "feature-left"],
    coverTitle: "Our baby",
    sampleBorder: "rounded",
    sample: "baby",
    captions: [
      "First smile.",
      "Asleep in a blanket.",
      "A small hand.",
      "Bath time.",
      "Visitors and cuddles.",
      "Sitting up.",
    ],
  }),
  stored(CHILDRENS_STORY_BOOK, {
    description:
      "A picture on one page and a few large words on the next. Good for a story you tell a child.",
    layouts: ["full", "text", "full", "text"],
    coverTitle: "Our story",
    sample: "baby",
    captions: [
      "Once upon a morning.",
      "Off we went.",
      "Something was waiting.",
      "Time for a snack.",
      "A new friend.",
      "Home again.",
    ],
  }),
  // Birthdays
  make({
    id: "orange-cream-birthday",
    name: "Orange and cream birthday book",
    category: "Birthdays",
    description: "A birthday book with a bright cover and room for four small photos on a page.",
    palette: p(
      "oklch(0.985 0.012 80)",
      "oklch(0.3 0.05 20)",
      "oklch(0.68 0.17 28)",
      "oklch(0.56 0.16 30)",
      "oklch(0.99 0.005 80)",
    ),
    cover: { style: "editorial", font: "sans", placement: "bottom", subtitle: "Birthday photos" },
    backTitle: "Thank you for coming",
    layouts: ["grid-4", "full-caption", "two-columns", "feature-left"],
    coverTitle: "Our birthday",
    sampleBorder: "rounded",
    sample: "birthday",
    captions: [
      "Blowing out the candles.",
      "The cake.",
      "Friends around the table.",
      "Presents and paper.",
      "A family photo.",
      "The best seat at the party.",
    ],
  }),
  // School and graduation
  make({
    id: "navy-gold-graduation",
    name: "Navy and gold graduation book",
    category: "School and graduation",
    description: "A graduation book in navy and gold. For the ceremony and the people there.",
    palette: p(
      "oklch(0.98 0.005 250)",
      "oklch(0.28 0.06 260)",
      "oklch(0.72 0.11 80)",
      "oklch(0.28 0.07 262)",
      "oklch(0.88 0.08 85)",
    ),
    cover: { style: "linen", font: "serif", placement: "bottom", subtitle: "Graduation day" },
    backTitle: "With thanks to everyone who came",
    layouts: ["full-caption", "two-columns", "feature-left", "framed"],
    coverTitle: "Graduation",
    sampleBorder: "thin",
    sample: "graduation",
    captions: [
      "Cap in the air.",
      "In the gown.",
      "With family.",
      "Walking across the stage.",
      "A hug after the ceremony.",
      "Friends from the class.",
    ],
  }),
  stored(SCHOOL_YEARBOOK, {
    description:
      "A yearbook with grids of small photos and a caption on each page. For a class, a team or a club.",
    layouts: ["yearbook", "four-caption", "family-collage", "nine-grid"],
    coverTitle: "Our yearbook",
    sample: "graduation",
    captions: [
      "The whole team.",
      "First day back.",
      "Practice after school.",
      "Our class.",
      "A good match.",
      "The end of the year.",
    ],
  }),
  // Family and heritage
  make({
    id: "cream-green-family",
    name: "Cream and green family book",
    category: "Family and heritage",
    description:
      "A family book on cream pages with green details. For gatherings and older photos.",
    palette: p(
      "oklch(0.97 0.012 110)",
      "oklch(0.32 0.03 140)",
      "oklch(0.58 0.06 145)",
      "oklch(0.5 0.05 145)",
      "oklch(0.97 0.012 100)",
    ),
    cover: { style: "editorial", font: "serif", placement: "bottom", subtitle: "Our family" },
    backTitle: "Where we come from",
    layouts: ["full-caption", "grid-4", "feature-left", "two-columns"],
    coverTitle: "Family album",
    sampleBorder: "rounded",
    sample: "family",
    captions: [
      "Young and old together.",
      "Around the table.",
      "A family braai.",
      "Cousins together.",
      "An old photo.",
      "Everyone in one picture.",
    ],
  }),
  stored(FAMILY_COOKBOOK, {
    description:
      "A cookbook for family recipes. Recipe pages and photo pages on cream paper, with tomato red lines.",
    layouts: ["full-caption", "text", "memory-details", "text"],
    coverTitle: "Our kitchen",
    sample: "family",
    captions: [
      "Ready for the oven.",
      "The finished dish.",
      "Ingredients on the table.",
      "A recipe in handwriting.",
      "A big pot on the fire.",
      "Dinner is ready.",
    ],
  }),
  // Travel and Namibia
  make({
    id: "dune-red-travel",
    name: "Dune red travel book",
    category: "Travel and Namibia",
    description: "A travel book in dune red and sand. Big landscape photos.",
    palette: p(
      "oklch(0.96 0.02 70)",
      "oklch(0.3 0.05 40)",
      "oklch(0.58 0.13 40)",
      "oklch(0.55 0.13 40)",
      "oklch(0.97 0.015 80)",
    ),
    cover: { style: "photo", font: "serif", placement: "bottom", subtitle: "Our trip" },
    backTitle: "The road home",
    layouts: NAMIBIA_LAYOUTS,
    coverTitle: "Our travels",
    sample: "travel",
    captions: [
      "Early light on the sand.",
      "A long straight road.",
      "Camp at the end of the day.",
      "Setting off.",
      "The view from the top.",
      "A cold drink at the stop.",
    ],
    coverArt: [
      {
        id: "sossusvlei",
        label: "Dunes",
        clip: "wc-sossusvlei",
        clipColour: "ivory",
        cover: "oklch(0.55 0.14 38)",
        light: true,
        lead: "red-dune-crest-sunrise",
        linkId: "cover-sossusvlei",
      },
      {
        id: "deadvlei",
        label: "Dead trees",
        clip: "wc-deadvlei",
        clipColour: "ink",
        cover: "oklch(0.93 0.03 80)",
        light: false,
        lead: "dunes",
        linkId: "cover-deadvlei",
      },
      {
        id: "spitzkoppe",
        label: "Rock arch",
        clip: "wc-spitzkoppe",
        clipColour: "ivory",
        cover: "oklch(0.5 0.1 55)",
        light: true,
        lead: "spitzkoppe",
        linkId: "cover-spitzkoppe",
      },
      {
        id: "kolmanskop",
        label: "House of sand",
        clip: "wc-kolmanskop",
        clipColour: "ink",
        cover: "oklch(0.82 0.06 85)",
        light: false,
        lead: "kolmanskop",
        linkId: "cover-kolmanskop",
      },
      {
        id: "damaraland",
        label: "Desert plant",
        clip: "wc-damaraland",
        clipColour: "ivory",
        cover: "oklch(0.6 0.08 160)",
        light: true,
        lead: "welwitschia",
        linkId: "cover-damaraland",
      },
    ],
  }),
  make({
    id: "coast-travel",
    name: "Coast travel book",
    category: "Travel and Namibia",
    description: "A travel book in blue-grey and sand. For the sea and the coast road.",
    palette: p(
      "oklch(0.95 0.02 85)",
      "oklch(0.3 0.03 240)",
      "oklch(0.5 0.05 230)",
      "oklch(0.42 0.04 235)",
      "oklch(0.95 0.02 85)",
    ),
    cover: {
      style: "editorial",
      font: "sans",
      placement: "bottom",
      subtitle: "A trip to the coast",
    },
    backTitle: "Back from the coast",
    layouts: ["feature-left", "full-caption", "grid-4", "two-columns"],
    coverTitle: "The coast",
    sampleBorder: "polaroid",
    sample: "travel",
    captions: [
      "Fog over the water.",
      "Walking along the sand.",
      "A long jetty.",
      "Wind off the sea.",
      "Lunch by the water.",
      "The sea at the end of the road.",
    ],
    coverArt: [
      {
        id: "skeleton-coast",
        label: "Shipwreck",
        clip: "wc-skeleton-coast",
        clipColour: "ivory",
        cover: "oklch(0.38 0.05 225)",
        light: true,
        lead: "skeleton-coast",
        linkId: "cover-skeleton-coast",
      },
      {
        id: "swakopmund",
        label: "Lighthouse",
        clip: "wc-swakopmund",
        clipColour: "ink",
        cover: "oklch(0.9 0.04 220)",
        light: false,
        lead: "swakopmund",
        linkId: "cover-swakopmund",
      },
      {
        id: "fish-river",
        label: "Canyon",
        clip: "wc-fish-river",
        clipColour: "ivory",
        cover: "oklch(0.4 0.08 25)",
        light: true,
        lead: "fish-river-canyon",
        linkId: "cover-fish-river",
      },
    ],
  }),
  make({
    id: "bush-green-travel",
    name: "Bush green travel book",
    category: "Travel and Namibia",
    description: "A travel book in green and brown. For game drives, camps and river trips.",
    palette: p(
      "oklch(0.965 0.02 110)",
      "oklch(0.3 0.05 140)",
      "oklch(0.5 0.08 135)",
      "oklch(0.4 0.07 140)",
      "oklch(0.96 0.02 100)",
    ),
    cover: {
      style: "editorial",
      font: "serif",
      placement: "bottom",
      subtitle: "Our time in the bush",
    },
    backTitle: "Until the next trip",
    layouts: ["full-caption", "two-rows", "feature-left", "full"],
    coverTitle: "Our bush trip",
    sample: "travel",
    captions: [
      "Waiting at the waterhole.",
      "A game drive at dawn.",
      "Dinner at camp.",
      "Dust on the road.",
      "Evening by the river.",
      "Where we stayed.",
    ],
    coverArt: [
      {
        id: "etosha",
        label: "Elephant",
        clip: "wc-etosha",
        clipColour: "ivory",
        cover: "oklch(0.5 0.07 130)",
        light: true,
        lead: "etosha-elephants",
        linkId: "cover-etosha",
      },
      {
        id: "zambezi",
        label: "Baobab tree",
        clip: "wc-zambezi",
        clipColour: "gold",
        cover: "oklch(0.35 0.06 150)",
        light: true,
        lead: "zambezi-baobab",
        linkId: "cover-zambezi",
      },
    ],
  }),
  stored(TRAVEL_MAGAZINE, {
    description:
      "A magazine-style book for one trip. A contents page, full-page photos, a collage page and page numbers.",
    layouts: ["feature-left", "full-caption", "grid-4", "two-columns"],
    coverTitle: "Our trip",
    captions: [
      "A stop on the road.",
      "The view from the car.",
      "A small town, a short rest.",
      "Lunch outside.",
      "The map on the bonnet.",
      "Last light of the day.",
    ],
  }),
  // Friends and albums
  make({
    id: "yellow-black-friends",
    name: "Yellow and black friends book",
    category: "Friends and albums",
    description:
      "A friends book with big headings and bold photos. For trips, parties and years together.",
    palette: p(
      "oklch(0.98 0.01 90)",
      "oklch(0.18 0.01 60)",
      "oklch(0.8 0.16 80)",
      "oklch(0.82 0.16 82)",
      "oklch(0.18 0.01 60)",
    ),
    cover: { style: "editorial", font: "sans", placement: "bottom", subtitle: "Our time together" },
    backTitle: "Same time next year",
    layouts: ["full", "grid-4", "two-rows", "feature-left"],
    coverTitle: "The friends book",
    sample: "birthday",
    captions: [
      "All of us in one shot.",
      "A night out.",
      "Road trip faces.",
      "A laugh together.",
      "Shared snacks.",
      "A good day.",
    ],
  }),
  make({
    id: "charcoal-album",
    name: "Charcoal photo album",
    category: "Friends and albums",
    description: "A plain album with dark grey pages. The photos fill the page.",
    palette: p(
      "oklch(0.24 0.005 60)",
      "oklch(0.95 0.005 80)",
      "oklch(0.8 0.02 80)",
      "oklch(0.2 0.005 60)",
      "oklch(0.95 0.005 80)",
    ),
    cover: { style: "photo", font: "sans", placement: "bottom", subtitle: "Photos" },
    backTitle: "End of the album",
    layouts: ["full", "framed", "two-rows", "full"],
    coverTitle: "Our photos",
    sampleBorder: "thin",
    sample: "travel",
    captions: [
      "Late afternoon.",
      "At the window.",
      "Near the water.",
      "A walk before dinner.",
      "Just before we left.",
      "The last photo of the day.",
    ],
  }),
  stored(PORTRAIT_GALLERY, {
    description:
      "Portraits on dark pages, one photo per page, a short caption and small page numbers.",
    layouts: ["full", "framed", "two-rows", "full"],
    coverTitle: "Portraits",
    sample: "family",
    captions: [
      "Looking out of the window.",
      "In the kitchen.",
      "A laugh, caught early.",
      "Reading in the garden.",
      "Hands at work.",
      "After a long day.",
    ],
  }),
];

// A template with a look kit (look-kit.ts) says so in its palette, so every renderer that gets the palette draws the kit.
for (const t of DESIGN_TEMPLATES) if (LOOK_KITS[t.id]) t.palette = { ...t.palette, look: t.id };

/** The sample book that was a template before the line-up was simplified. It is kept so a saved book made from it still finds its pictures. */
const LEGACY_INTERIORS: Record<string, StudioTemplateData> = {
  "namibia-sample-magazine": NAMIBIA_SAMPLE_MAGAZINE,
};

/** The template with cover art `artId`: the same template (same id, pages and layouts) with the art on its cover and the art's colour. */
export function withCoverArt(template: DesignTemplate, artId: string): DesignTemplate | undefined {
  const art = template.coverArt?.find((a) => a.id === artId);
  if (!art) return withPainting(template, artId);
  const { coverEdition: _coverEdition, ...rest } = template;
  return {
    ...rest,
    activeArt: art.id,
    palette: {
      ...template.palette,
      cover: art.cover,
      coverText: art.light ? PHOTO_COVER_PALETTE_TEXT : "oklch(0.25 0.03 50)",
    },
    cover: {
      ...template.cover,
      style: "minimal",
      items: [
        {
          id: `${template.id}-art`,
          kind: "decoration",
          decoration: art.clip,
          colour: art.clipColour,
          x: 18,
          y: 7,
          w: 64,
          h: 60,
          rotation: 0,
        },
        {
          id: `${template.id}-line`,
          kind: "decoration",
          decoration: "line",
          colour: art.clipColour,
          x: 38,
          y: 68,
          w: 24,
          h: 6,
          rotation: 0,
        },
      ],
    },
  };
}

// The first painting preserves the original painted cover and its art- link.
const PAINTINGS: Record<string, readonly ClipartId[]> = {
  "cream-gold-wedding": ["wc-wed-bouquet", "wc-wed-dove", "wc-mem-locket"],
  "soft-rose-anniversary": ["wc-wed-dove", "wc-wed-bouquet", "wc-mem-postcard"],
  "pale-pink-baby": ["wc-baby-moon", "wc-baby-rattle", "wc-fam-kite"],
  "childrens-story-book": ["wc-baby-rattle", "wc-trv-balloon", "wc-baby-moon"],
  "orange-cream-birthday": ["wc-bday-cupcake", "wc-bday-gift", "wc-trv-balloon"],
  "navy-gold-graduation": ["wc-grad-diploma", "wc-grad-books", "wc-trv-compass"],
  "school-yearbook": ["wc-grad-books", "wc-grad-diploma", "wc-frd-headphones"],
  "cream-green-family": ["wc-fam-tree", "wc-fam-kite", "wc-mem-locket"],
  "family-cookbook": ["wc-frd-coffee", "wc-bday-cupcake", "wc-fam-tree"],
  "travel-magazine": ["wc-trv-compass", "wc-trv-balloon", "wc-mem-postcard"],
  "bush-green-travel": ["wc-damaraland"],
  "yellow-black-friends": ["wc-frd-headphones", "wc-frd-coffee", "wc-mem-postcard"],
  "charcoal-album": ["wc-mem-locket", "wc-mem-postcard", "wc-fam-tree"],
  "portrait-gallery": ["wc-mem-postcard", "wc-mem-locket", "wc-wed-bouquet"],
};
for (const t of DESIGN_TEMPLATES) if (PAINTINGS[t.id]) t.paintings = PAINTINGS[t.id]!;

export function coverArtChoices(t: DesignTemplate) {
  return [
    ...(t.coverArt ?? []).map(({ id, label }) => ({ id, label })),
    ...(t.paintings ?? []).map((id) => ({
      id,
      label: CLIPART_LIBRARY.find((clip) => clip.id === id)!.name.replace(/ watercolour$/i, ""),
    })),
  ];
}
/** Travel designs show this cover art until the customer picks another. */
export const DEFAULT_ART: Record<string, string> = {
  "dune-red-travel": "damaraland",
  "coast-travel": "fish-river",
  "bush-green-travel": "zambezi",
};

/** The design with its painting on the cover. Colours, pages and layouts stay as they are. */
export function withPainting(
  template: DesignTemplate,
  id: string | undefined = template.paintings?.[0],
): DesignTemplate | undefined {
  const clip = template.paintings?.find((choice) => choice === id);
  if (!clip) return undefined;
  const lightText = Number(/oklch\(([\d.]+)/.exec(template.palette.coverText)?.[1] ?? 0) > 0.6;
  const colour: CoverItemColour = lightText ? "ivory" : "ink";
  const { coverEdition: _coverEdition, ...rest } = template;
  return {
    ...rest,
    activeArt: clip,
    cover: {
      ...template.cover,
      style: "minimal",
      items: [
        {
          id: `${template.id}-art`,
          kind: "decoration",
          decoration: clip,
          colour,
          x: 18,
          y: 7,
          w: 64,
          h: 60,
          rotation: 0,
        },
        {
          id: `${template.id}-line`,
          kind: "decoration",
          decoration: "line",
          colour,
          x: 38,
          y: 68,
          w: 24,
          h: 6,
          rotation: 0,
        },
      ],
    },
  };
}

/** How a design's cover is shown when the customer has not picked one: its travel art, else its painting. */
export const coveredTemplate = (t: DesignTemplate): DesignTemplate =>
  withCoverArt(t, DEFAULT_ART[t.id] ?? t.coverArt?.[0]?.id ?? t.paintings?.[0] ?? "") ?? t;

const CURATED_EDITIONS: Record<string, readonly CoverEdition[]> = {
  "cream-gold-wedding": [
    {
      id: "champagne-linen",
      label: "Champagne linen",
      style: "linen",
      lead: "wedding-field",
      cover: "oklch(0.91 0.03 82)",
      light: false,
    },
    {
      id: "sunset-editorial",
      label: "Golden hour",
      style: "editorial",
      lead: "wedding-sunset",
      cover: "oklch(0.46 0.07 60)",
      light: true,
    },
    {
      id: "full-bleed-vows",
      label: "Full photo",
      style: "photo",
      lead: "older-couple",
      cover: "oklch(0.32 0.03 60)",
      light: true,
    },
  ],
  "soft-rose-anniversary": [
    {
      id: "blush-linen",
      label: "Blush linen",
      style: "linen",
      lead: "wedding",
      cover: "oklch(0.88 0.03 18)",
      light: false,
    },
    {
      id: "plum-editorial",
      label: "Deep rose",
      style: "editorial",
      lead: "wedding-sunset",
      cover: "oklch(0.42 0.06 15)",
      light: true,
    },
    {
      id: "keepsake-photo",
      label: "Full photo",
      style: "photo",
      lead: "prints-and-boxes",
      cover: "oklch(0.33 0.02 20)",
      light: true,
    },
  ],
  "pale-pink-baby": [
    {
      id: "oatmeal-linen",
      label: "Warm linen",
      style: "linen",
      lead: "baby-feet-held",
      cover: "oklch(0.92 0.025 75)",
      light: false,
    },
    {
      id: "peach-editorial",
      label: "Soft apricot",
      style: "editorial",
      lead: "baby",
      cover: "oklch(0.86 0.055 55)",
      light: false,
    },
    {
      id: "first-steps-photo",
      label: "Full photo",
      style: "photo",
      lead: "toddler-first-steps",
      cover: "oklch(0.42 0.04 30)",
      light: true,
    },
  ],
  "childrens-story-book": [
    {
      id: "sky-editorial",
      label: "Sky editorial",
      style: "editorial",
      lead: "baby",
      cover: "oklch(0.44 0.09 235)",
      light: true,
    },
    {
      id: "storybook-linen",
      label: "Storybook linen",
      style: "linen",
      lead: "family",
      cover: "oklch(0.92 0.025 90)",
      light: false,
    },
    {
      id: "sunshine-photo",
      label: "Full photo",
      style: "photo",
      lead: "birthday",
      cover: "oklch(0.38 0.08 240)",
      light: true,
    },
  ],
  "orange-cream-birthday": [
    {
      id: "terracotta-editorial",
      label: "Warm coral",
      style: "editorial",
      lead: "adult-birthday-friends",
      cover: "oklch(0.5 0.14 28)",
      light: true,
    },
    {
      id: "cream-linen",
      label: "Cream linen",
      style: "linen",
      lead: "family",
      cover: "oklch(0.92 0.025 80)",
      light: false,
    },
    {
      id: "party-photo",
      label: "Full photo",
      style: "photo",
      lead: "hero-album",
      cover: "oklch(0.35 0.08 25)",
      light: true,
    },
  ],
  "navy-gold-graduation": [
    {
      id: "midnight-linen",
      label: "Midnight linen",
      style: "linen",
      lead: "graduation",
      cover: "oklch(0.25 0.06 260)",
      light: true,
    },
    {
      id: "ivory-editorial",
      label: "Ivory & navy",
      style: "editorial",
      lead: "family",
      cover: "oklch(0.92 0.015 85)",
      light: false,
    },
    {
      id: "ceremony-photo",
      label: "Full photo",
      style: "photo",
      lead: "hero-album",
      cover: "oklch(0.28 0.07 262)",
      light: true,
    },
  ],
  "school-yearbook": [
    {
      id: "slate-editorial",
      label: "Slate editorial",
      style: "editorial",
      lead: "graduation",
      cover: "oklch(0.42 0.08 205)",
      light: true,
    },
    {
      id: "campus-linen",
      label: "Campus linen",
      style: "linen",
      lead: "adult-birthday-friends",
      cover: "oklch(0.9 0.02 200)",
      light: false,
    },
  ],
  "cream-green-family": [
    {
      id: "sage-linen",
      label: "Sage linen",
      style: "linen",
      lead: "hero-album",
      cover: "oklch(0.88 0.03 135)",
      light: false,
    },
    {
      id: "forest-editorial",
      label: "Forest green",
      style: "editorial",
      lead: "older-couple",
      cover: "oklch(0.42 0.06 145)",
      light: true,
    },
    {
      id: "gathering-photo",
      label: "Full photo",
      style: "photo",
      lead: "birthday",
      cover: "oklch(0.34 0.04 140)",
      light: true,
    },
  ],
  "family-cookbook": [
    {
      id: "linen-apron",
      label: "Kitchen linen",
      style: "linen",
      lead: "older-couple",
      cover: "oklch(0.91 0.025 85)",
      light: false,
    },
    {
      id: "tomato-editorial",
      label: "Terracotta",
      style: "editorial",
      lead: "calendars",
      cover: "oklch(0.46 0.14 32)",
      light: true,
    },
    {
      id: "table-photo",
      label: "Full photo",
      style: "photo",
      lead: "prints-and-boxes",
      cover: "oklch(0.32 0.06 35)",
      light: true,
    },
  ],
  "travel-magazine": [
    {
      id: "canyon-editorial",
      label: "Canyon stone",
      style: "editorial",
      lead: "fish-river-canyon",
      cover: "oklch(0.42 0.07 35)",
      light: true,
    },
    {
      id: "sand-linen",
      label: "Sand linen",
      style: "linen",
      lead: "spitzkoppe",
      cover: "oklch(0.89 0.03 82)",
      light: false,
    },
    {
      id: "road-photo",
      label: "Full photo",
      style: "photo",
      lead: "travel",
      cover: "oklch(0.32 0.04 235)",
      light: true,
    },
  ],
  "yellow-black-friends": [
    {
      id: "ochre-editorial",
      label: "Sunlit gold",
      style: "editorial",
      lead: "travel",
      cover: "oklch(0.82 0.14 82)",
      light: false,
    },
    {
      id: "ink-linen",
      label: "Charcoal linen",
      style: "linen",
      lead: "dune-hikers",
      cover: "oklch(0.24 0.01 60)",
      light: true,
    },
    {
      id: "roadtrip-photo",
      label: "Full photo",
      style: "photo",
      lead: "birthday",
      cover: "oklch(0.22 0.01 60)",
      light: true,
    },
  ],
  "charcoal-album": [
    {
      id: "slate-linen",
      label: "Charcoal linen",
      style: "linen",
      lead: "etosha-elephants",
      cover: "oklch(0.24 0.008 60)",
      light: true,
    },
    {
      id: "stone-editorial",
      label: "Stone editorial",
      style: "editorial",
      lead: "wedding-sunset",
      cover: "oklch(0.88 0.01 80)",
      light: false,
    },
    {
      id: "coast-photo",
      label: "Full photo",
      style: "photo",
      lead: "skeleton-coast",
      cover: "oklch(0.2 0.005 60)",
      light: true,
    },
  ],
  "portrait-gallery": [
    {
      id: "gallery-editorial",
      label: "Gallery frame",
      style: "editorial",
      lead: "family",
      cover: "oklch(0.24 0.008 60)",
      light: true,
    },
    {
      id: "museum-linen",
      label: "Museum linen",
      style: "linen",
      lead: "hero-album",
      cover: "oklch(0.9 0.012 85)",
      light: false,
    },
    {
      id: "monograph-photo",
      label: "Full photo",
      style: "photo",
      lead: "graduation",
      cover: "oklch(0.2 0.005 60)",
      light: true,
    },
  ],
};

function contrastSafeLightCover(cover: string): string {
  const match = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(cover.trim());
  if (!match) return cover;
  return Number(match[1]) > 0.55 ? `oklch(0.42 ${match[2]} ${match[3]})` : cover;
}

/** Physical cover editions for a template (never flat SVG replacements). */
export function coverEditionsFor(template: DesignTemplate): CoverEdition[] {
  if (template.coverArt?.length) {
    const style: StudioCoverStyle =
      template.cover.style === "minimal" ? "editorial" : template.cover.style;
    return template.coverArt.map(({ id, label, lead, cover, light }) => ({
      id,
      label,
      lead,
      style,
      cover: light ? contrastSafeLightCover(cover) : cover,
      light,
    }));
  }
  if (template.coverEditions?.length) return [...template.coverEditions];
  const curated = CURATED_EDITIONS[template.id];
  if (curated) return [...curated];
  const baseStyle: StudioCoverStyle =
    template.cover.style === "minimal" ? "editorial" : template.cover.style;
  return [
    { id: "linen-edition", label: "Linen look", style: "linen" },
    {
      id: baseStyle === "photo" ? "editorial-edition" : "photo-edition",
      label: baseStyle === "photo" ? "Editorial" : "Full photo",
      style: baseStyle === "photo" ? "editorial" : "photo",
    },
  ];
}

/** Applies a physical cover edition to a template without setting `activeArt` or injecting flat `wc-*` items. */
export function withCoverEdition(
  template: DesignTemplate,
  editionId: string,
): DesignTemplate | undefined {
  const edition = coverEditionsFor(template).find((e) => e.id === editionId);
  if (!edition) return undefined;
  const { activeArt: _oldArt, ...baseTemplate } = template;
  const { items: rawItems, ...coverBase } = template.cover;
  const keptItems = rawItems?.filter(
    (item) =>
      !(
        item.kind === "decoration" &&
        (item.id.endsWith("-art") ||
          item.id.endsWith("-line") ||
          item.decoration?.startsWith("wc-"))
      ),
  );
  const nextStyle =
    edition.style && edition.style !== "minimal"
      ? edition.style
      : template.cover.style === "minimal"
        ? "editorial"
        : template.cover.style;
  return {
    ...baseTemplate,
    coverEdition: edition.id,
    palette: {
      ...template.palette,
      cover: edition.cover ?? template.palette.cover,
      coverText:
        edition.light !== undefined
          ? edition.light
            ? PHOTO_COVER_PALETTE_TEXT
            : "oklch(0.25 0.03 50)"
          : template.palette.coverText,
    },
    cover: {
      ...coverBase,
      style: nextStyle,
      ...(keptItems?.length ? { items: keptItems } : {}),
    },
  };
}

/** The id to link to so that /create opens the same cover that was shown. */
export function templateLinkId(t: DesignTemplate): string {
  if (t.coverEdition) return `${t.id}~ed:${t.coverEdition}`;
  if (!t.activeArt) return t.id;
  if (DESIGN_TEMPLATES.some((base) => base.id === t.id)) {
    const old = t.coverArt?.find((art) => art.id === t.activeArt);
    if (old) return old.linkId;
    if (!t.coverArt?.length && t.activeArt === t.paintings?.[0]) return `art-${t.id}`;
  }
  return `${t.id}~${t.activeArt}`;
}

/** A template by id. An old id gives the template that replaced it (with its cover art, if the old design was a destination cover). */
export function getDesignTemplate(id: string | undefined): DesignTemplate | undefined {
  if (!id) return undefined;
  const direct = DESIGN_TEMPLATES.find((t) => t.id === id);
  if (direct) return direct;
  if (id.includes("~ed:")) {
    const parts = id.split("~ed:");
    if (parts.length !== 2 || !parts[0] || !parts[1]) return undefined;
    const key = parts[0];
    const editionId = parts[1];
    const base = getDesignTemplate(key);
    return base ? withCoverEdition(base, editionId) : undefined;
  }
  if (id.includes("~")) {
    const [key, art] = id.split("~");
    const base = DESIGN_TEMPLATES.find((t) => t.id === key);
    return base && art ? withCoverArt(base, art) : undefined;
  }
  if (id.startsWith("art-")) {
    const plain = DESIGN_TEMPLATES.find((t) => t.id === id.slice(4));
    return plain && ((!plain.coverArt?.length && withPainting(plain)) || plain);
  }
  const alias = TEMPLATE_ALIASES[id];
  const base = alias && DESIGN_TEMPLATES.find((t) => t.id === alias.to);
  if (!alias || !base) return undefined;
  return (alias.art ? withCoverArt(base, alias.art) : undefined) ?? base;
}

/** The stored pages behind a template id, old ids included. Found by the id the book was saved with, so its pictures still match. */
export const getInteriorData = (id: string | undefined): StudioTemplateData | undefined =>
  (id && LEGACY_INTERIORS[id]) || getDesignTemplate(id)?.interior;

/** New books use template defaults; existing books keep all interior pages and customer content. */
export function selectCoverDesign(
  design: StudioDesign,
  template: DesignTemplate,
  occasionId: string,
  order: string[],
): StudioDesign {
  const clean = withoutTemplatePainting(design.front);
  if (
    resolveTemplateId(design.templateId) === template.id &&
    !template.activeArt &&
    !template.coverEdition &&
    !design.coverEdition &&
    clean === design.front
  )
    return { ...design, occasionId };
  const next = applyDesignTemplate({ ...design, front: clean }, template, order);
  // A new book starts with the template's name as its title; the cover shows the plainer cover title instead.
  const front =
    design.front.title === template.name
      ? { ...next.front, title: template.coverTitle }
      : next.front;
  const items = [...(template.cover.items ?? []), ...(clean.items ?? [])];
  return {
    ...next,
    front: design.templateId ? { ...front, items } : front,
    occasionId,
    ...(design.templateId ? { pages: design.pages } : {}),
  };
}

/** True when the customer has changed styling that applying a new template would replace. */
export function hasCustomStyling(design: StudioDesign): boolean {
  const base = getDesignTemplate(design.templateId);
  const t = base && design.coverEdition ? (withCoverEdition(base, design.coverEdition) ?? base) : base;
  if (!t) return design.front.colour !== "ivory" || design.front.style !== "editorial";
  return (
    design.front.style !== t.cover.style ||
    design.front.font !== t.cover.font ||
    design.front.colour !== "template" ||
    design.front.placement !== t.cover.placement
  );
}

/** The sample pictures a design points at (ids s1, s2, ...), found through its template. Empty for designs without sample pictures. */
export const designSampleImages = (
  design: Pick<StudioDesign, "templateId">,
): Record<string, RenderImage> => {
  const data = getInteriorData(design.templateId);
  return data ? templateImages(data) : {};
};

/** A page of a sample with its words replaced by generic ones and its sample-only boxes removed. */
function withPlaceholderWords(pg: BookPageData): BookPageData {
  const caption = pg.text
    ? placeholderCaption(pg.layoutId) || (pg.textRect ? PLACEHOLDER_WORDS.caption : "")
    : "";
  const items = pg.items?.flatMap((i): CoverItem[] => {
    if (i.kind !== "text") return [i];
    const words = placeholderForItem(i);
    return words === null ? [] : [{ ...i, text: words }];
  });
  const { items: _items, ...rest } = pg;
  return { ...rest, text: caption, ...(items ? { items } : {}) };
}

/**
 * A template with stored pages: the pages, colours, page numbers and clip art come from the data. The customer's photos take the
 * sample pictures' places one by one (cover first); photos left over are placed by Autofill. Sample pictures that are not replaced stay
 * as samples. Once the customer has photos in the book, the sample words become short generic words they can edit, so a caption never
 * describes the wrong picture and a page is never empty.
 */
function applyInteriorTemplate(
  design: StudioDesign,
  template: DesignTemplate,
  data: StudioTemplateData,
  order: string[],
): StudioDesign {
  const cleanFront = withoutTemplatePainting(design.front);
  const own = (id: string | null | undefined): id is string => !!id && !isSampleImageId(id);
  const photos = [
    ...new Set(
      [
        cleanFront.imageId,
        ...design.pages.flatMap((pg) => pg.slots.map((s) => s.imageId)),
        ...order,
      ].filter(own),
    ),
  ];
  const built = templateToDesign(data, { photos });
  const words = photos.length > 0;
  const pages = words ? built.pages.map(withPlaceholderWords) : built.pages;
  const previous = getDesignTemplate(design.templateId);
  const painted = template.activeArt
    ? { imageId: photos[0] ?? null, style: template.cover.style, items: template.cover.items ?? [] }
    : {};
  const editionFront = template.coverEdition
    ? {
        style: template.cover.style,
        placement: template.cover.placement,
        colour: "template" as const,
        textColour: "template" as const,
      }
    : {};
  const preservedFrontFrame =
    own(cleanFront.imageId) && built.front.imageId === cleanFront.imageId
      ? {
          ...(cleanFront.crop ? { crop: cleanFront.crop } : {}),
          ...(cleanFront.photoFrame ? { photoFrame: cleanFront.photoFrame } : {}),
        }
      : {};
  const front = {
    ...built.front,
    ...painted,
    ...editionFront,
    ...preservedFrontFrame,
    title: cleanFront.title || built.front.title,
    date: cleanFront.date,
    dedication: words ? cleanFront.dedication : built.front.dedication,
    subtitle:
      !cleanFront.subtitle || cleanFront.subtitle === previous?.cover.subtitle
        ? built.front.subtitle
        : cleanFront.subtitle,
  };
  const back = {
    ...built.back,
    title:
      !design.back.title || design.back.title === previous?.backTitle
        ? built.back.title
        : design.back.title,
  };
  const { coverEdition: _prevEdition, ...baseDesign } = design;
  const next: StudioDesign = {
    ...baseDesign,
    templateId: template.id,
    ...(template.coverEdition ? { coverEdition: template.coverEdition } : {}),
    palette: template.palette,
    pages,
    front,
    back,
    ...(built.pageNumbers ? { pageNumbers: built.pageNumbers } : {}),
  };
  return words ? autofillStudio(next, order.filter(own)).design : next;
}

/**
 * Applies a template's colours, fonts and layouts; keeps the title, every placed photo (in order) and captions.
 * When the book already has photos, a page with room for words and no words yet gets a short generic line the customer can edit.
 */
export function applyDesignTemplate(
  design: StudioDesign,
  template: DesignTemplate,
  order: string[],
): StudioDesign {
  const next = applyTemplatePages(design, template, order);
  return { ...next, pages: markKitPages(next.pages, kitOf(next.palette)) };
}

function applyTemplatePages(
  design: StudioDesign,
  template: DesignTemplate,
  order: string[],
): StudioDesign {
  const cleanFront = withoutTemplatePainting(design.front);
  if (template.interior)
    return applyInteriorTemplate(
      { ...design, front: cleanFront },
      template,
      template.interior,
      order,
    );
  const placed = design.pages
    .flatMap((pg) => pg.slots.map((s) => s.imageId))
    .filter((id): id is string => !!id);
  const photos = [...new Set([...placed, ...order])];
  const words = photos.length > 0;
  const captions = design.pages.map((pg) => pg.text);
  const pages: StudioDesign["pages"] = [];
  let i = 0;
  do {
    const layoutId = template.layouts[pages.length % template.layouts.length] ?? "full";
    const page = newStudioPage(layoutId, photos.slice(i));
    i += Math.max(1, page.slots.length);
    const items = design.pages[pages.length]?.items;
    const text = captions[pages.length] || (words ? placeholderCaption(layoutId) : "");
    pages.push({ ...page, text, ...(items?.length ? { items } : {}) });
  } while (i < photos.length && pages.length < bookLimits(design).max);
  const textColour = "template" as const;
  const previous = getDesignTemplate(design.templateId);
  const { coverEdition: _prevEdition, ...baseDesign } = design;
  return {
    // Start at the minimum printable page count, in the theme's own mix of layouts.
    ...baseDesign,
    templateId: template.id,
    ...(template.coverEdition ? { coverEdition: template.coverEdition } : {}),
    palette: template.palette,
    pages: padStudioPages(pages, bookLimits(design).min, [
      ...new Set([...template.layouts, ...STARTER_LAYOUTS]),
    ]),
    front: {
      ...cleanFront,
      ...template.cover,
      subtitle:
        !cleanFront.subtitle || cleanFront.subtitle === previous?.cover.subtitle
          ? template.cover.subtitle
          : cleanFront.subtitle,
      colour: "template",
      textColour,
      imageId: cleanFront.imageId ?? photos[0] ?? null,
    },
    back: {
      ...design.back,
      style: "minimal",
      font: template.cover.font,
      placement: "center",
      colour: "template",
      textColour,
      title:
        !design.back.title || design.back.title === previous?.backTitle
          ? template.backTitle
          : design.back.title,
    },
  };
}

/**
 * "Change look": the colours, fonts, paper texture and corner art of a template with a look kit, on the book as it is.
 * Photos, words, page layouts and the template id stay as they are, so the page slots never move. A template without a kit changes nothing.
 */
export function applyLook(design: StudioDesign, template: DesignTemplate): StudioDesign {
  const kit = LOOK_KITS[template.id];
  if (!kit) return design;
  const { font } = template.cover;
  return {
    ...design,
    palette: template.palette,
    front: { ...design.front, font, colour: "template", textColour: "template" },
    back: { ...design.back, font, colour: "template", textColour: "template" },
    pages: markKitPages(design.pages, kit),
  };
}

/** True when changing the look would replace colour or font choices the customer made by hand (so ask first). */
export function lookWouldOverwrite(design: StudioDesign): boolean {
  if (design.front.colour !== "template" || design.back.colour !== "template") return true;
  const current = getDesignTemplate(design.palette?.look);
  return (
    !!current &&
    (design.front.font !== current.cover.font || design.back.font !== current.cover.font)
  );
}
