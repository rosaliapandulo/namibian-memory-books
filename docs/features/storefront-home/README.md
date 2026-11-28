# Storefront and home page

## Name and one-line job
Storefront and home page: the public front of the shop, where a visitor learns what is sold, picks an occasion and starts a book.

## Status
shipped. The home page, header, footer, occasion pages and information pages are built. Prices and contact details shown on them depend on the owner filling in settings (see launch-readiness-and-business-config).

## Owner decision
Not recorded as a dated decision. The storefront follows the Photobubble structure the owner chose in November 2026 (see "Photobubble parity" in `roadmap.md` and `docs/photobubble-gap-list.md`). The look follows `docs/design-language.md`.

## Who uses it and where
Every visitor, signed in or not. Routes: `/` (home), `/occasions`, `/occasions/$slug` (seven occasions: wedding, birthday, graduation, baby, travel, family, memorial), `/how-it-works`, `/faq`, `/contact`, `/delivery`, `/returns`, `/terms`, `/privacy`, `/pricing`, and the not found page.

## How it works
The home page shows a hero picture with the main call to action, tiles for each occasion, four popular books, a sample book that turns its own pages while it is on screen, an optional strip pointing at delivery dates, a four step "How it works" and a final call to start. The header links to Create a book, the cart, sign in, My books, My orders and (for admins) the admin page. An occasion page shows the cover designs for that occasion and sends the visitor into the editor with the choice carried along. Information pages (FAQ, Contact, Delivery, Returns, Terms, Privacy) are plain content; Contact and Delivery show a "coming soon" state instead of invented details.

## Key files
- `src/routes/index.tsx`: the home page.
- `src/routes/occasions.index.tsx`: list of occasions.
- `src/routes/occasions.$slug.tsx`: one occasion with its cover designs.
- `src/lib/occasions.ts`: the seven occasions (names, copy, pictures).
- `src/components/site/SiteHeader.tsx`: header, mobile menu, cart link, account menu.
- `src/components/site/SiteFooter.tsx`: footer links.
- `src/components/site/ShopBits.tsx`: product card and the promo bar.
- `src/components/site/SampleBook.tsx`: the self-turning sample book on the home page.
- `src/components/site/DeliveryStrip.tsx`: strip shown only while a last-order date is still ahead.
- `src/components/site/NotFound.tsx`: not found page.
- `src/components/site/LegalPage.tsx`: shared frame for Terms, Privacy and Returns.
- `src/components/site/layout.ts`: shared page width, padding and section rhythm classes.
- `src/components/book/DesignGallery.tsx`: the cover gallery on occasion pages.
- `src/routes/how-it-works.tsx`, `src/routes/faq.tsx`, `src/routes/contact.tsx`, `src/routes/delivery.tsx`, `src/routes/returns.tsx`, `src/routes/terms.tsx`, `src/routes/privacy.tsx`, `src/routes/pricing.tsx`: the information pages.
- `src/routes/__root.tsx`: page shell, fonts, theme script, toasts.

## Data and API
No server calls of its own. Occasion and product data come from `src/lib/occasions.ts` and `src/lib/shop.ts`. Prices on `/pricing` and product cards come from the price store (see pricing-model-and-shop-server) and are hidden until the admin has entered prices. Contact details and last-order dates come from `src/lib/business.ts`.

## Design rules that apply
`docs/design-language.md`: sections 1 (personality), 3 (type), 5 (component rules: cards, price tags, buttons), 7 (accessibility and touch). The route polish test also enforces plain copy, no text under 12px, 4px corners and no gradients (see design-language-dune-paper).

## Tests
- `src/routes/index.test.tsx`: home page content, and that no countdown or "order by" line comes back.
- `src/components/site/SiteHeader.test.tsx`: header links and account menu.
- `src/components/site/SiteFooter.test.tsx`: footer links.
- `src/components/site/ShopBits.test.tsx`: product card and price visibility.
- `src/components/site/DeliveryStrip.test.tsx`: strip shows only for future dates.
- `src/components/site/SampleBook.test.tsx`: the sample book on the home page.
- `src/components/site/NotFound.test.tsx`: not found page.
- `src/components/site/LegalPage.test.tsx`: legal page notice.
- `src/components/site/site-links.test.ts`: links point at real routes.
- `src/routes/route-polish.test.ts`: copy and style rules on the public routes.
- `src/test/app-routing.test.tsx`: the app routes render.

## How to verify
1. Open `/` at phone width (about 390 px) and at desktop width. Must be visible: hero with a "Shop photo books" button, seven occasion tiles, four popular book cards, the sample book, "How it works", the closing call to start. No horizontal scroll.
2. Click an occasion tile. Must be visible: the occasion page with cover designs and a button into the editor.
3. Open each information page from the footer. Must be visible: real text, and "coming soon" notices where the business has not supplied details.
4. Open a made-up address such as `/nothing-here`. Must be visible: the not found page with a way home.
5. Check the browser console for errors. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
No print effect. Pictures come in 480 and 800 pixel widths (hero 768 and 1376) with lazy loading; see site-images-and-credits. The sample book engine loads only when the sample book scrolls into view.

## Known limits
- Contact details are filled in, but last-order dates are empty, so the delivery strip stays hidden.
- Terms, Privacy and Returns are drafts until `LEGAL_REVIEWED` is set (see launch-readiness-and-business-config).
- Calendars and "Prints and boxes" exist only as data in `src/lib/shop.ts`; no page shows them yet.
- The fonts load from Google Fonts on every page, including two script fonts that only the editor needs (design-language fix 8 is not done).

## Open questions
- Which last-order dates apply for busy seasons (needed for the delivery strip and the Delivery page)?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
