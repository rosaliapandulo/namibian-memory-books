// Storefront product list: the shop grid, product pages and home-page best sellers.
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
import type { CoverId } from "./catalog";

export type FinishId = "gloss" | "matte";

export const FINISHES: { id: FinishId; name: string; description: string }[] = [
  { id: "gloss", name: "Gloss", description: "Bright colours with a shiny cover that makes photos pop." },
  { id: "matte", name: "Matte", description: "Soft, glare-free cover with a smooth velvet feel." },
];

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
  { label: "Pages", value: "20 to 100 pages, in steps of 10" },
  { label: "Paper", value: "Premium silk photo paper" },
  { label: "Printing", value: "Printed in Namibia" },
  { label: "Delivery", value: "Courier nationwide or collect in Windhoek" },
];

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    slug: "photo-hardcover-book",
    name: "Photo Hardcover Book",
    short: "Your photo printed on a rigid laminated cover. Our best seller.",
    cover: "hardcover",
    category: "photobooks",
    badge: "Best seller",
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
    short: "Cloth-look cover with a framed photo window. A keepsake.",
    cover: "linen",
    category: "photobooks",
    badge: "Premium",
    images: [coversStack, wedding, hero],
    details: [
      "Textured cover with a framed window for your favourite photo.",
      "Made for weddings, anniversaries and family heirlooms.",
    ],
    specs: [{ label: "Cover", value: "Linen-style hardcover with photo window" }, ...COMMON_SPECS],
  },
  {
    slug: "wedding-photo-book",
    name: "Wedding Photo Book",
    short: "Elegant cover designs for your big day.",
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
    short: "Every first, from the first smile to the first steps.",
    cover: "hardcover",
    category: "occasion",
    occasion: "baby",
    images: [baby, family, hero],
    details: ["Soft, playful cover designs for your little one's first chapter."],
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
    short: "A year of memories, ready for the party.",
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
    short: "Celebrate the cap, the gown and the years behind them.",
    cover: "hardcover",
    category: "occasion",
    occasion: "graduation",
    images: [graduation, family, hero],
    details: ["Bold cover designs for the class of this year."],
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

export const BEST_SELLERS = ["photo-hardcover-book", "softcover-photo-book", "wedding-photo-book", "travel-photo-book"]
  .map(getShopProduct)
  .filter((p): p is ShopProduct => Boolean(p));

/** Date the home-page countdown runs to. A public holiday, not a business promise. */
export const COUNTDOWN = { label: "Christmas", date: "2026-12-25T00:00:00+02:00" };

/** localStorage key: what the customer picked on a product page, for the order step to pre-select. */
export const PRODUCT_CHOICE_KEY = "nmb-product-choice";
