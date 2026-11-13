# Photobubble feature map and gap list

Mapped 13 November 2026 from photobubble.co.uk's public pages, sitemap and public
WooCommerce Store API (no login). We copy functionality only: no images, copy text or
branding.

## How the reference site is built

- WordPress + WooCommerce storefront, Yoast sitemaps, Klaviyo/MailPoet email, Doofinder search.
- Book editor is a licensed third-party designer (Mediaclip Hub) loaded on `/designer/`.
- Payments: Stripe cards, Clearpay instalments, PayPal. Gift cards via a plugin.

## Routes (public)

| Area | Routes |
| --- | --- |
| Home & catalogue | `/`, `/shop/`, `/photobooks/`, `/coffee-table-photobooks/`, `/foil-photobooks/`, `/product-category/{photobooks,photo-prints,calendars,notebooks,drinkware,other}/`, ~700 `/product/<slug>/` pages |
| Occasion/gift landing pages | `/occasions/`, `/baby-photobooks/`, `/wedding-photobooks/`, `/travel-coffee-table-photobooks/`, `/for-her/`, `/for-him/`, `/best-sellers/`, seasonal pages (Christmas, Valentine's, Mother's/Father's Day) |
| Editor | `/designer/?projectId=…`, `/qr-code-uploader/` (phone-to-desktop photo upload) |
| Commerce | `/basket/`, `/checkout/`, `/gift-card-balance/`, `/bulk-orders/` |
| Account | `/my-account/` (login + register on one page, marketing opt-in, saved projects with rename / copy / delete) |
| Help & info | `/faq/`, `/contact-us/`, `/last-order-dates/` (countdown + per-service deadline table), `/terms-conditions/`, `/privacy-policy/`, `/sustainability/`, `/about-us/` |
| Marketing | blog (`/photobubble-blog/` + ~40 posts), `/tell-us-what-you-want/` (email preferences), `/influencer/` |

## Flows and data

**Design flow**
1. Product page: pick variation attributes (photobooks: Size, Lamination gloss/matte,
   Thickness band, Format, sometimes Foil colour/emblem, Cover material, Presentation box).
   Price updates per variation. Button reads "Start Creating".
2. Form posts to WooCommerce; the Mediaclip plugin creates a designer project and redirects
   to `/designer/?projectId=`.
3. Guests can design without an account (store user token for user 0). On save, guests are
   prompted to log in so the project is kept in their account.
4. Designer's "add to cart" puts the project into the WooCommerce basket.

**Photobook product data** (example: one baby book)
- Sizes: Square Mini 140×140, Small Square 197/210, Medium Square 229, XL 297,
  landscape 197×146 / 210×148 / 229×178 / 273×210, A4 portrait 210×273.
- Thickness bands: Thin 20–120 pages, Thick 200–300, Layflat 20–60, Foil 20–400.
- Formats: Hardback, Layflat, Paperback. Lamination: Gloss, Matte (+£1).
- Price range across books £14.99–£82.99.

**Cart & checkout**: basket with coupon field, quantity, Clearpay button; checkout with
billing/shipping, shipping method by destination, Stripe/PayPal.

**Delivery**: UK tracked economy/priority, DPD, next-day (order before 10 am), Saturday,
international tracked; seasonal last-order-date table with a countdown.

**Account API (public JS)**: `wp-json/mc/v1/project/{id}` (DELETE), `/copy` (POST),
`/title` (POST), `/renew-token`; WooCommerce Store API `wc/store/v1/*` for products/cart.

**Other commerce**: coupon codes, bulk discount tiers by quantity (codes), gift cards with
balance check, newsletter preferences, PDF copy of a book as a paid extra.

## Gap list: reference site vs this repo

Legend: ✅ have · 🟡 partial · ❌ missing · ⛔ blocked on a business decision

| Feature | Status | Notes |
| --- | --- | --- |
| Occasion landing pages & cover galleries | ✅ | 8 occasions, 12 themes, template galleries |
| Book editor (covers, layouts, crop, captions, free elements) | ✅ | Own code, stronger than needed for parity on books |
| Guest editing without account | ✅ | Browser (IndexedDB) drafts |
| Save design to account + add to cart | ✅ new | "Order" button in editor → size/cover/pages → uploads photos → cart |
| Cart, checkout form, My orders, admin orders | ✅ | Built on existing Supabase tables |
| Choose product options before designing (size, finish) | 🟡 | Chosen at order time; editor only lays out square pages |
| Non-square sizes (A4 portrait/landscape, mini) | ❌ | Needs editor page aspect support |
| Gloss/matte finish, layflat, page-count bands | ⛔ | Need printer's real options and prices |
| Real prices | ⛔ | `PRICES_CONFIRMED = false` |
| Payment (EFT details, card gateway) | ⛔ | All payment methods off until details supplied |
| My books: reopen a saved book on another device | ❌ | Account copy is saved; loading it back into the editor not built |
| My books: rename / duplicate / delete | ❌ | |
| FAQ page | ✅ new | `/faq`, facts from catalog config |
| Contact page | 🟡 new | `/contact`, shows details once `CONTACT` in `src/lib/business.ts` is filled |
| Delivery & last order dates | 🟡 new | `/delivery`, deadlines table driven by `ORDER_DEADLINES` |
| Terms, privacy, about pages | ⛔ | Need the business's own legal text |
| Coupon / discount codes | ❌ | Needs a coupons table (ask Lovable for schema) |
| Bulk quantity discounts | ❌ | Max quantity 20 today |
| Gift cards | ❌ | Needs schema + payments |
| Phone-to-desktop photo upload (QR) | ❌ | Possible later with account photo storage |
| Facebook/Instagram photo import | ❌ | Needs app registration |
| Print-ready PDF export | ⛔ | Needs printer specs (bleed, DPI) |
| Other products (prints, calendars, mugs, notebooks) | ❌ | Out of scope until books ship |
| Blog, newsletter, search | ❌ | Marketing; low priority |
| Order emails (confirmation, shipped) | ❌ | Needs an email sender |
