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

## Walkthrough update (15 November 2026)

Observed in a browser on the public site, no account used.

- **Home:** thin announcement strip, dark full-width promo hero with a live countdown and two
  pill buttons, four category tiles, "order in time" delivery strip, best-sellers product row.
- **Product page:** breadcrumb, gallery with thumbnails, size swatches drawn to scale
  (8 sizes: square, landscape, A4 portrait), lamination (gloss/matte), price updates once a
  size is chosen, quantity stepper, "Start creating" disabled until options are picked,
  "The details" and "Specifications" accordions, related products, quick-view on cards.
- **Theme picker:** after "Start creating", a full-screen grid of themes (blank theme first),
  filtered by category, each showing the cover plus two sample spreads.
- **Editor:** top bar (Save, Help, Preview, Add to cart with live price); left icon rail
  (Product, Photo, Text, Layout, Background, Border, Clipart, colours); side panel per tool;
  Product panel holds title, size and lamination with prices and theme; Photo panel has
  upload, QR phone import, filter and Autofill; spread canvas with undo/redo/cut/copy/paste,
  photo-box tools, page add/remove, Reorganize, zoom; filmstrip of all pages at the bottom;
  first-run tips prompt.

## Built on branch `photobubble-visual`

- Promo strip in the header and a Shop link.
- Home page reworked into the same structure: dark hero with countdown (to Christmas, a
  public date, not a sale), category tiles (calendars and prints marked "Soon"), delivery
  strip, best sellers.
- `/shop` grid with filters and `/product/<slug>` pages with scale-drawn size swatches,
  gloss/matte finish, quantity, Start creating, details/specs accordions, related products.
  Products live in `src/lib/shop.ts` and map onto the existing sizes and covers.
- Editor reshaped into a left icon rail (Product, Photos, Design, Layouts, Themes, Preview)
  with the tool panel beside it; new Product panel (title, hardcover/softcover, summary,
  Add to cart); "Order" is now "Add to cart" in the top bar.
- All images, text and code are our own. No Photobubble assets or scripts were copied.

## Ask Lovable (database changes we must not make by hand)

- `place_order` RPC: create the order, its items, lock the projects and clear the cart in one transaction.
  Until then `placeOrder` checks every step and rolls back by hand.
- A CHECK or trigger keeping `projects.page_count` equal to the printed count of `design.pages`
  (the server already refuses to price below it).

## Before launch: TODO

- [ ] **Re-enable sign-in.** A temporary dev-only bypass lives in `src/lib/dev-auth.ts`
  (used by `src/lib/auth.tsx`, `src/lib/cart.ts`, `src/lib/account-data.ts`,
  `OrderBookDialog.tsx`, `ShopBits.tsx`). It is only active in `vite dev` with
  `VITE_DISABLE_AUTH=true` in the git-ignored `.env.local`, and is always off in production
  builds. To remove: delete `.env.local`'s line, delete `dev-auth.ts` and its `AUTH_BYPASS`
  branches. Preview mode keeps the cart in localStorage and uploads nothing.
  A local client demo build also uses it: `.env.demo.local` (git-ignored) with the same line, then
  `NITRO_PRESET=node-server npx vite build --mode demo` and `PORT=4173 node .output/server/index.mjs`.
  Point ngrok at `http://127.0.0.1:4173` (not `localhost`, which adds ~0.2 s per request on Windows).

## Roadmap (next, in order)

- [x] Theme picker as a full-screen step (`/themes`), blank book first, category list,
  in-page "start a new book?" dialog instead of browser pop-ups.

- [x] Editor: separate Text, Background, Borders and Clipart rail tools. Border tool: thin/thick white or rounded photo borders per page, or on every page.
- [x] Product page: size and cover carried into the order step, plus finish and quantity. Landscape and A4 portrait are shown as "Soon" until the editor supports them.
- [x] Photos panel: Autofill (fills every empty spot with unused photos) and an All/Unused/Used filter.
- [x] Reorganize view: every page as spreads; tap to pick up and tap to place, move left/right, copy, delete. (Tap-to-move instead of drag so it works on tablets.)
- [x] Blank books start with 20 empty pages.
- [x] Editor Save also saves to the account when signed in. My books: open in editor on any device, rename, duplicate, delete.
- [x] Cart: Edit design link; finish shown. Preview mode can place a test order end to end (nothing charged).
- [ ] First-run Help tips in the editor.
- [ ] Non-square page shapes in the editor (landscape and A4 portrait).
- [ ] Coupons, gift cards, phone-to-desktop QR upload (need schema and business decisions).
- [ ] Real prices, payment details and printer specs (blocked on the business).
- [ ] Re-enable sign-in (see "Before launch" above); then test real photo upload, reopen, duplicate and delete with a real account.
