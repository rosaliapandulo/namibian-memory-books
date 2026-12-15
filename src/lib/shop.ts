// Storefront product list: the shop grid, product pages and home-page popular books.
// Every option maps onto the sizes and covers in catalog.ts, so whatever a customer
// picks here is something the editor, cart and order code already understand.
import coversStack from "@/assets/covers-stack.jpg";
import { SITE_IMAGES, HERO_IMAGE, type SiteImage } from "./site-images";
import { type CoverId, type SizeId } from "./catalog";
import { PAGE_COUNTS, describeCounts, type BookKind } from "./book/trims";

const { wedding, family, travel, baby, birthday, graduation } = SITE_IMAGES;
const hero = HERO_IMAGE;
/** The cover-stack picture is a plain JPG (1200 by 960), so it has one width. */
const covers: SiteImage = { src: coversStack, width: 1200, height: 960, position: "50% 50%" };

export const PRODUCT_SLIDE_LABELS = [
  "Closed front view",
  "Open spread",
  "Lying flat & spine",
] as const;

function productImage(src: string): SiteImage {
  return { src, width: 1200, height: 900, position: "50% 50%" };
}

const LINEN_PRODUCT_IMAGES: SiteImage[] = [
  productImage("/samples/products/linen-hardcover-1-closed.webp"),
  productImage("/samples/products/linen-hardcover-2-open.webp"),
  productImage("/samples/products/linen-hardcover-3-lying.webp"),
];

const PHOTO_HARDCOVER_IMAGES: SiteImage[] = [
  productImage("/samples/products/photo-hardcover-1-closed.webp"),
  productImage("/samples/products/photo-hardcover-2-open.webp"),
  productImage("/samples/products/photo-hardcover-3-lying.webp"),
];

const SOFTCOVER_PRODUCT_IMAGES: SiteImage[] = [
  productImage("/samples/products/softcover-1-closed.webp"),
  productImage("/samples/products/softcover-2-open.webp"),
  productImage("/samples/products/softcover-3-lying.webp"),
];

export type FinishId = "gloss" | "matte";

export const FINISHES: { id: FinishId; name: string; description: string }[] = [
  { id: "gloss", name: "Gloss", description: "A shiny cover that keeps colours bright." },
  { id: "matte", name: "Matte", description: "A flat cover with no shine. It feels smooth." },
];

/** The size and finish a product page starts on: the first size the editor can order, and Matte. */
export function defaultProductChoice(
  sizes: readonly { id: SizeId }[],
  orderable: readonly SizeId[],
): { size: SizeId | null; finish: FinishId } {
  return { size: sizes.find((s) => orderable.includes(s.id))?.id ?? null, finish: "matte" };
}

export interface ShopProduct {
  slug: string;
  name: string;
  short: string;
  cover: CoverId;
  /** Kind of book. Missing = photo book. A children's book has its own page shapes and 12, 16, 24 or 32 pages. */
  kind?: BookKind;
  category: "photobooks" | "occasion";
  occasion?: string;
  badge?: string;
  images: SiteImage[];
  /** Home page and shop cards use this picture and crop instead of images[0], so neighbouring cards do not repeat the same shot. */
  cardImage?: SiteImage;
  cardPosition?: string;
  details: string[];
  specs: { label: string; value: string }[];
}

const SHARED_SPECS = [
  { label: "Paper", value: "Premium silk photo paper" },
  { label: "Printing", value: "Printed in Namibia" },
  { label: "Delivery", value: "Courier nationwide or collect in Windhoek" },
];
const COMMON_SPECS = [
  { label: "Pages", value: `${describeCounts(PAGE_COUNTS.photo)} pages` },
  ...SHARED_SPECS,
];
const CHILDREN_SPECS = [
  { label: "Pages", value: `${describeCounts(PAGE_COUNTS.children)} pages` },
  ...SHARED_SPECS,
];

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    slug: "photo-hardcover-book",
    name: "Photo Hardcover Book",
    short: "Your photo printed on a rigid laminated cover.",
    cover: "hardcover",
    category: "photobooks",
    images: PHOTO_HARDCOVER_IMAGES,
    details: [
      "Design every page online with your own photos, captions and layouts.",
      "Start from a blank book or choose one of our themed cover designs.",
      "Your work saves as you go, so you can come back and finish later.",
    ],
    specs: [{ label: "Cover", value: "Rigid hardcover with printed photo" }, ...COMMON_SPECS],
  },
  {
    slug: "softcover-photo-book",
    name: "Softcover Photo Book",
    short: "Light, flexible and easy to post. Great for travel diaries.",
    cover: "softcover",
    category: "photobooks",
    images: SOFTCOVER_PRODUCT_IMAGES,
    details: [
      "A lighter book that is easy to give and simple to send.",
      "Same editor, layouts and themes as our hardcover books.",
    ],
    specs: [{ label: "Cover", value: "Flexible printed softcover" }, ...COMMON_SPECS],
  },
  {
    slug: "linen-photo-book",
    name: "Linen Hardcover Book",
    short: "Cloth-look cover with a framed photo window.",
    cover: "linen",
    category: "photobooks",
    images: LINEN_PRODUCT_IMAGES,
    details: [
      "Textured cover with a framed window for your favourite photo.",
      "A good choice for weddings and anniversaries.",
    ],
    specs: [{ label: "Cover", value: "Linen-style hardcover with photo window" }, ...COMMON_SPECS],
  },
  {
    slug: "wedding-photo-book",
    name: "Wedding Photo Book",
    short: "Cover designs for weddings and anniversaries.",
    cover: "hardcover",
    category: "occasion",
    occasion: "wedding",
    images: [wedding, covers, hero],
    details: ["Choose from wedding cover designs, then add your photos page by page."],
    specs: [{ label: "Cover", value: "Rigid hardcover with printed photo" }, ...COMMON_SPECS],
  },
  {
    slug: "baby-photo-book",
    name: "Baby's First Year Book",
    short: "Cover designs for the first year.",
    cover: "hardcover",
    category: "occasion",
    occasion: "baby",
    images: [baby, family, hero],
    details: ["Soft, bright cover designs for a baby's first year."],
    specs: [{ label: "Cover", value: "Rigid hardcover with printed photo" }, ...COMMON_SPECS],
  },
  {
    slug: "travel-photo-book",
    name: "Travel Photo Book",
    short: "Dunes, coastlines and road trips, all in one book.",
    cover: "softcover",
    category: "occasion",
    occasion: "travel",
    images: [travel, hero, covers],
    details: ["Wide layouts that suit landscapes and panoramas."],
    specs: [{ label: "Cover", value: "Flexible printed softcover" }, ...COMMON_SPECS],
  },
  {
    slug: "birthday-photo-book",
    name: "Birthday Photo Book",
    short: "Cover designs for birthday books.",
    cover: "hardcover",
    category: "occasion",
    occasion: "birthday",
    images: [birthday, family, hero],
    details: ["Bright cover designs made for birthdays of every age."],
    specs: [{ label: "Cover", value: "Rigid hardcover with printed photo" }, ...COMMON_SPECS],
  },
  {
    slug: "graduation-photo-book",
    name: "Graduation Photo Book",
    short: "Cover designs for graduation and school books.",
    cover: "hardcover",
    category: "occasion",
    occasion: "graduation",
    images: [graduation, family, hero],
    details: ["Cover designs for graduation."],
    specs: [{ label: "Cover", value: "Rigid hardcover with printed photo" }, ...COMMON_SPECS],
  },
  {
    slug: "childrens-picture-book",
    name: "Children's Picture Book",
    short: "A picture book of your own, in the page shape you choose.",
    cover: "hardcover",
    kind: "children",
    category: "photobooks",
    images: [baby, family, covers],
    details: [
      "Choose tall, wide or square pages, and 12, 16, 24 or 32 pages.",
      "Put one big picture on each page, with a few words underneath.",
      "Your work saves as you go, so you can come back and finish later.",
    ],
    specs: [{ label: "Cover", value: "Rigid hardcover with printed picture" }, ...CHILDREN_SPECS],
  },
];

/** Shop categories shown as tiles. Ones without products yet are marked coming soon. */
export const SHOP_CATEGORIES: {
  id: string;
  name: string;
  image: SiteImage;
  alt: string;
  position?: string;
  to?: string;
  soon?: boolean;
}[] = [
  {
    id: "photobooks",
    name: "Photo books",
    image: hero,
    alt: "A family on the tailgate of a bakkie looking through a photo book, red dunes behind",
    position: "38% 50%",
    to: "/shop",
  },
  {
    id: "occasions",
    name: "By occasion",
    image: graduation,
    alt: "A deep navy linen hardcover photo book with an architectural stone column window photo",
    position: "50% 50%",
    to: "/occasions",
  },
  {
    id: "calendars",
    name: "Calendars",
    image: SITE_IMAGES.calendars,
    alt: "An older woman sitting by a window beside a wall calendar",
    position: "50% 50%",
    soon: true,
  },
  {
    id: "prints",
    name: "Prints & boxes",
    image: SITE_IMAGES["prints-and-boxes"],
    alt: "Loose photo prints and a keepsake box on a wooden table",
    position: "71% 50%",
    soon: true,
  },
];

export function getShopProduct(slug: string): ShopProduct | undefined {
  return SHOP_PRODUCTS.find((p) => p.slug === slug);
}

export const POPULAR_BOOKS = [
  "linen-photo-book",
  "photo-hardcover-book",
  "softcover-photo-book",
  "travel-photo-book",
]
  .map(getShopProduct)
  .filter((p): p is ShopProduct => Boolean(p));

/** localStorage key: what the customer picked on a product page, for the order step to pre-select. */
export const PRODUCT_CHOICE_KEY = "nmb-product-choice";
