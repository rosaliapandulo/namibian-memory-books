// Storefront product list: the shop grid, product pages and home-page popular books.
// Every option maps onto the sizes and covers in catalog.ts, so whatever a customer
// picks here is something the editor, cart and order code already understand.
import wedding from "@/assets/occasion-wedding.jpg";
import family from "@/assets/occasion-family.jpg";
import travel from "@/assets/occasion-travel.jpg";
import baby from "@/assets/occasion-baby.jpg";
import birthday from "@/assets/occasion-birthday.jpg";
import graduation from "@/assets/occasion-graduation.jpg";
import hero from "@/assets/hero-photobook.jpg";
import coversStack from "@/assets/covers-stack.jpg";
import { MAX_PAGES, MIN_PAGES, PAGE_STEP, type CoverId, type SizeId } from "./catalog";

export type FinishId = "gloss" | "matte";

export const FINISHES: { id: FinishId; name: string; description: string }[] = [
  { id: "gloss", name: "Gloss", description: "A shiny cover that keeps colours bright." },
  { id: "matte", name: "Matte", description: "A flat cover with no shine. It feels smooth." },
];

/** The size and finish a product page starts on: the first size the editor can order, and Matte. */
export function defaultProductChoice(sizes: readonly { id: SizeId }[], orderable: readonly SizeId[]): { size: SizeId | null; finish: FinishId } {
  return { size: sizes.find((s) => orderable.includes(s.id))?.id ?? null, finish: "matte" };
}

export interface ShopProduct {
  slug: string;
  name: string;
  short: string;
  cover: CoverId;
  category: "photobooks" | "occasion";
  occasion?: string;
  badge?: string;
  images: string[];
  /** Home page and shop cards use this picture and crop instead of images[0], so neighbouring cards do not repeat the same shot. */
  cardImage?: string;
  cardPosition?: string;
  details: string[];
  specs: { label: string; value: string }[];
}

const COMMON_SPECS = [
  { label: "Pages", value: `${MIN_PAGES} to ${MAX_PAGES} pages, in steps of ${PAGE_STEP}` },
  { label: "Paper", value: "Premium silk photo paper" },
  { label: "Printing", value: "Printed in Namibia" },
  { label: "Delivery", value: "Courier nationwide or collect in Windhoek" },
];

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    slug: "photo-hardcover-book",
    name: "Photo Hardcover Book",
    short: "Your photo printed on a rigid laminated cover.",
    cover: "hardcover",
    category: "photobooks",
    images: [hero, coversStack, family],
    cardPosition: "90% 45%",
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
    images: [travel, hero, coversStack],
    cardImage: family,
    cardPosition: "50% 70%",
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
    images: [coversStack, wedding, hero],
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
    images: [wedding, coversStack, hero],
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
    images: [travel, hero, coversStack],
    cardPosition: "88% 40%",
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
];

/** Shop categories shown as tiles. Ones without products yet are marked coming soon. */
export const SHOP_CATEGORIES: { id: string; name: string; image: string; alt: string; position?: string; to?: string; soon?: boolean }[] = [
  { id: "photobooks", name: "Photo books", image: hero, alt: "An open photo book of Namibian dunes", position: "12% 55%", to: "/shop" },
  { id: "occasions", name: "By occasion", image: graduation, alt: "A graduation photo book open on a table", position: "50% 50%", to: "/occasions" },
  { id: "calendars", name: "Calendars", image: birthday, alt: "A birthday photo book with party props", position: "50% 85%", soon: true },
  { id: "prints", name: "Prints & boxes", image: travel, alt: "A passport, map and sunglasses beside a travel book", position: "20% 8%", soon: true },
];

export function getShopProduct(slug: string): ShopProduct | undefined {
  return SHOP_PRODUCTS.find((p) => p.slug === slug);
}

export const POPULAR_BOOKS = ["photo-hardcover-book", "softcover-photo-book", "wedding-photo-book", "travel-photo-book"]
  .map(getShopProduct)
  .filter((p): p is ShopProduct => Boolean(p));

/** localStorage key: what the customer picked on a product page, for the order step to pre-select. */
export const PRODUCT_CHOICE_KEY = "nmb-product-choice";
