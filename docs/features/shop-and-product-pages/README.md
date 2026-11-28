# Shop and product pages

## Name and one-line job
Shop and product pages: the product grid and the page where a customer picks size, finish and copies before starting a book.

## Status
shipped. Only photo books are sold; calendars and prints are not offered.

## Owner decision
Not recorded as a dated decision. Built as part of the Photobubble parity work (`roadmap.md`, "Product page: size and cover carried into the order step, plus finish and quantity. Landscape and A4 portrait are shown as Soon until the editor supports them").

## Who uses it and where
Every visitor. Routes: `/shop` (grid and category tiles) and `/product/$slug` (one product).

## How it works
`/shop` lists the products from the product list, with a row of occasion links and a filter (all, photo books, by occasion). A product page shows pictures, a size picker (only sizes the editor can print are shown; the rest are summed up as "More sizes coming"), a finish picker (Gloss or Matte), a quantity, accordions with details and specs, and related products. A "From N$" price shows only after the admin has priced that cover and size. The start button stores the choice (product, size, cover, finish, quantity) in the browser under the key `nmb-product-choice` and goes to `/themes`, carrying the occasion, size and finish in the address.

## Key files
- `src/routes/shop.tsx`: the grid, category tiles and filter.
- `src/routes/product.$slug.tsx`: the product page.
- `src/lib/shop.ts`: the product list, categories, finishes and the stored-choice key.
- `src/lib/catalog.ts`: sizes, covers, page limits (20 to 100 in steps of 10), delivery options.
- `src/lib/order-choice.ts`: shared rules for turning a stored choice into a valid one.
- `src/lib/size-outline.ts`: the size shapes drawn on the pricing and product pages.
- `src/components/site/ShopBits.tsx`: the product card with the optional "From" price.
- `src/lib/pricing/price-display.ts`: the price text, null until a price is set.

## Data and API
No server calls. Browser storage: `localStorage` key `nmb-product-choice`. Prices come from the price store (see pricing-model-and-shop-server).

## Design rules that apply
`docs/design-language.md`: section 5 (cards, price tags: render nothing or one muted line when prices are hidden, never "Price to be confirmed" on every line), section 7 (44 px touch targets, no hover-only content).

## Tests
- `src/lib/shop-choice.test.ts`: default and stored product choice.
- `src/lib/shop-copy.test.ts`: shop copy rules, and that the countdown is gone.
- `src/lib/order-choice.test.ts`: choice resolution.
- `src/lib/size-outline.test.ts`: size outlines.
- `src/components/site/ShopBits.test.tsx`: card and price behaviour.
- `src/lib/branding-pricing.test.ts`: names and price visibility rules.

## How to verify
1. Open `/shop`. Must be visible: the "Photo books" heading, a "Shop by occasion" link row, filter buttons (all, photo books, by occasion) and product cards.
2. Open a product. Must be visible: size buttons for the square sizes only, "More sizes coming", Gloss and Matte, a quantity, details.
3. Choose a size and finish and press the start button. Must be visible: the theme picker, with the size and finish still chosen in the next steps (order dialog).
4. With no prices entered in Admin, no "From N$" line shows anywhere; after saving a price, it appears on the cards.
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
No print effect. Product pictures are WebP with width sets and lazy loading.

## Known limits
- Landscape A4 and Portrait A4 exist in the catalogue but the editor can print only square sizes (`STUDIO_ORDER_SIZES`), so they are hidden.
- The stored choice lives in one browser; it does not follow the customer to another device.
- Product copy and specs are fixed in code, not editable by the admin.
- `SHOP_CATEGORIES` (photo books, by occasion, calendars "Soon", prints "Soon") is defined in `src/lib/shop.ts` and tested for pictures, but no page draws those tiles today.

## Open questions
- Which products beyond photo books are wanted (calendars, prints, boxes)?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
