---
type: index
area: docs
status: generated
tags: [area/docs, index, features]
path: docs/features/
updated: 2026-11-28
generated: true
---

# Features

Feature folders are where each feature is planned and recorded before its code is written (see [[09 How to add a feature]]).

## Status table (copied from `docs/features/index.md`)

| Feature | Status | Routes | Main files | Folder |
| --- | --- | --- | --- | --- |
| Storefront and home page | shipped | `/`, `/occasions`, `/occasions/$slug`, `/how-it-works`, `/faq`, `/contact`, `/delivery`, `/returns`, `/terms`, `/privacy`, `/pricing` | `src/routes/index.tsx`, `src/components/site/SiteHeader.tsx`, `src/lib/occasions.ts` | [storefront-home](storefront-home/README.md) |
| Shop and product pages | shipped | `/shop`, `/product/$slug` | `src/routes/shop.tsx`, `src/routes/product.$slug.tsx`, `src/lib/shop.ts` | [shop-and-product-pages](shop-and-product-pages/README.md) |
| Order choice and order dialog | shipped | `/create` (order button) | `src/lib/order-choice.ts`, `src/components/book/OrderBookDialog.tsx`, `src/lib/book/cloud-save.ts` | [order-choice-and-order-dialog](order-choice-and-order-dialog/README.md) |
| Cart and codes | shipped | `/cart` | `src/routes/cart.tsx`, `src/lib/shop/use-cart-codes.ts`, `src/lib/orders.functions.ts` | [cart-and-codes](cart-and-codes/README.md) |
| Orders and order emails | building | `/orders` | `src/routes/orders.tsx`, `src/lib/orders.functions.ts`, `src/lib/notifications/templates.ts` | [orders-and-order-emails](orders-and-order-emails/README.md) |
| Admin console | shipped | `/admin` | `src/routes/admin.tsx`, `src/components/admin/AdminShell.tsx`, `src/lib/access.ts` | [admin-console](admin-console/README.md) |
| Pricing model and shop server | building | `/api/shop/*` | `src/lib/pricing/pricing-model.ts`, `src/lib/shop/api.server.ts`, `cloudflare/schema.sql` | [pricing-model-and-shop-server](pricing-model-and-shop-server/README.md) |
| Phone upload | shipped | `/phone-upload`, `/api/phone-upload/*` | `src/components/book/PhoneUploadDialog.tsx`, `src/lib/phone-upload/api.server.ts`, `cloudflare/phone-upload.sql` | [phone-upload](phone-upload/README.md) |
| Editor studio | shipped | `/create` | `src/components/book/BookStudio.tsx`, `src/lib/book/studio.ts`, `src/lib/book/layouts.ts` | [editor-studio](editor-studio/README.md) |
| Editor simple mode and shell | shipped | `/create` | `src/components/book/StudioShell.tsx`, `src/lib/book/simple-mode.ts`, `src/lib/book/studio-shell.ts` | [editor-simple-mode-and-shell](editor-simple-mode-and-shell/README.md) |
| Templates and sample books | shipped | `/themes`, `/sample-book` | `src/lib/book/design-templates.ts`, `src/lib/book/themes.ts`, `src/lib/book/sample-book.ts` | [templates-and-sample-books](templates-and-sample-books/README.md) |
| Flip book and sound | shipped | home page, `/themes`, `/create` | `src/components/book/FlipBook.tsx`, `src/lib/book/flip-pages.ts`, `public/vendor/page-flip.browser.js` | [flip-book-and-sound](flip-book-and-sound/README.md) |
| Print file page | shipped | `/print` | `src/routes/print.tsx`, `src/components/book/PrintSheets.tsx`, `src/lib/book/print-spec.ts` | [print-file-page](print-file-page/README.md) |
| Drafts and storage | shipped | `/create`, `/books` | `src/lib/book/local-draft.ts`, `src/lib/book/storage-quota.ts`, `src/lib/pricing/price-store.ts` | [drafts-and-storage](drafts-and-storage/README.md) |
| Site images and credits | shipped | all pages | `src/lib/site-images.ts`, `public/samples/CREDITS.md` | [site-images-and-credits](site-images-and-credits/README.md) |
| Design language: Dune Paper | building | all pages | `src/styles.css`, `src/styles.contrast.test.ts`, `src/routes/route-polish.test.ts` | [design-language-dune-paper](design-language-dune-paper/README.md) |
| Launch readiness and business config | shipped | `/admin` (Launch checklist) | `src/lib/launch-readiness.ts`, `src/lib/business.ts`, `src/lib/catalog.ts` | [launch-readiness-and-business-config](launch-readiness-and-business-config/README.md) |
| Dev environment and helper | shipped | none | `src/lib/dev-auth.ts`, `vite.config.ts`, `docs/environments-and-go-live.md` | [dev-environment-and-helper](dev-environment-and-helper/README.md) |
| Admin lock to local PC | building | `/admin`, `/api/shop/*` admin routes | `src/lib/local-request.ts`, `src/lib/shop/admin.server.ts`, `src/lib/auth.tsx` | [admin-lock-to-local-pc](admin-lock-to-local-pc/README.md) |
| Workstation personalisation | building | all pages, `/create` | `src/lib/prefs/prefs.ts`, `src/components/site/DisplayMenu.tsx`, `src/styles.css` | [workstation-personalisation](workstation-personalisation/README.md) |
| Feature | Status | Routes | Main files | Folder |
| --- | --- | --- | --- | --- |
| Publication: photo book and magazine (phase A) | planned | `/create` | `src/lib/book/studio.ts`, `src/components/book/StudioBook.tsx` | [publication-photo-book-and-magazine](publication-photo-book-and-magazine/README.md) |
| Publication: children's book (phase B) | planned | `/product/$slug`, `/create` | `src/lib/catalog.ts`, `src/lib/book/print-spec.ts` | [publication-childrens-book](publication-childrens-book/README.md) |
| Publication: text book (phase C) | planned | `/create` | `src/lib/book/studio.ts` | [publication-text-book](publication-text-book/README.md) |
| Print contract and print-ready PDF (phase D, last) | building | `/print` | `src/lib/print/contract.ts`, `src/lib/print/issues.ts`, `src/lib/book/print-spec.ts` | [print-contract-and-pdf](print-contract-and-pdf/README.md) |
| Template line-up of 17 | building | `/themes`, `/occasions/$slug` | `src/lib/book/design-templates.ts`, `src/lib/book/themes.ts` | [template-lineup-17](template-lineup-17/README.md) |
| Fonts library | planned | `/create` | `src/routes/__root.tsx`, `src/styles.css` | [fonts-library](fonts-library/README.md) |
| Finishing service | shipped | `/create` (order dialog), `/cart`, `/orders`, `/track`, `/admin` | `src/components/book/FinishingOption.tsx`, `src/lib/shop/finishing-note.ts`, `src/lib/pricing/pricing-model.ts` | [finishing-service](finishing-service/README.md) |
| Preflight warnings | shipped | `/create` (order dialog) | `src/lib/book/preflight.ts`, `src/lib/photos/quality.ts`, `src/components/book/PreflightBlock.tsx` | [preflight-warnings](preflight-warnings/README.md) |
| Production demo server | planned | none | `src/lib/dev-auth.ts`, `vite.config.ts` | [production-demo-server](production-demo-server/README.md) |
| Suggest something | building | `/api/suggestions`, `/admin` | `src/components/site/SuggestDialog.tsx`, `src/lib/suggestions/api.server.ts`, `cloudflare/suggestions.sql` | [suggest-something](suggest-something/README.md) |
| Payment proof and order tracking | building | `/track`, `/orders`, `/admin` | `src/routes/track.tsx`, `src/lib/order-proofs/api.server.ts`, `cloudflare/order-proofs.sql` | [payment-proof-and-tracking](payment-proof-and-tracking/README.md) |

Index document: [[Doc features index]]

## Feature documents (33)

- [[Doc features README]]: Every feature of this shop has its own folder under docs/features/.
- [[Doc features template README]]: The feature name, then one sentence on what job it does for the customer or the owner.
- [[Doc features admin-console README]]: Admin console: the page where the owner sees what needs doing, manages orders, sets prices, coupons and gift cards, and checks launch readiness.
- [[Doc features admin-lock-to-local-pc README]]: Admin lock to local PC: while preview mode (sign-in off) is on, the admin pages and admin shop routes work only on the computer that runs the site, so anyone using the public...
- [[Doc features cart-and-codes README]]: Cart and codes: shows what the customer is buying, takes delivery and payment details, applies coupon and gift card codes, and places the order.
- [[Doc features design-language-dune-paper README]]: Design language (Dune Paper): the shared look of the site, meaning colours, type, spacing, component rules, imagery and accessibility, kept consistent by tokens and a few...
- [[Doc features dev-environment-and-helper README]]: Dev environment and helper: how the development copy of the shop runs on the client PC (preview mode, dev server on Node, the public ngrok link) and the separate helper that...
- [[Doc features drafts-and-storage README]]: Drafts and storage: keeps the customer's book and original photos safe in their own browser while they edit, copes with a full device, and lets several books live side by side.
- [[Doc features editor-simple-mode-and-shell README]]: Editor simple mode and shell: the full-screen frame around the editor and the Simple mode that shows only the four main tools until the customer asks for more.
- [[Doc features editor-studio README]]: Editor studio: the visual book editor where a customer places photos, writes captions and text, picks layouts, clip art, borders and backgrounds, and designs the cover, with...
- [[Doc features finishing-service README]]: Finishing service: a paid extra where the shop finishes a customer's book for them (checks the layout, fixes spacing and photo placement, tidies the text), priced by the admin.
- [[Doc features flip-book-and-sound README]]: Flip book and sound: shows a book that turns pages with a drag, arrows or the keyboard, optionally with a page-turn sound, built on the same renderer as the editor.
- [[Doc features fonts-library README]]: Fonts library: a set of 12 to 16 free font families, served from this site, that customers can use in their books, with real bold weights and fast loading.
- [[Doc features launch-readiness-and-business-config README]]: Launch readiness and business config: the switches and settings that say whether the shop may take real orders (prices, bank details, contact details, last-order dates, legal...
- [[Doc features order-choice-and-order-dialog README]]: Order choice and order dialog: decides the size, cover, finish and copies for an order, and saves the finished book to the account and the cart.
- [[Doc features orders-and-order-emails README]]: Orders and order emails: lets a customer follow their orders in My orders, and emails them when an order is placed, paid proof arrives or the status changes.
- [[Doc features payment-proof-and-tracking README]]: Payment proof and order tracking: a customer who paid by bank transfer (EFT) opens a private link, sees where the order is and sends a photo or PDF of the proof; the admin sees...
- [[Doc features phone-upload README]]: Phone upload: lets a customer in the editor show a QR code, scan it with a phone and send photos straight into the book.
- [[Doc features preflight-warnings README]]: Preflight warnings: before ordering, tells the customer about problems that would spoil the print (soft photos, sample pictures, empty pages, a missing cover photo) and always...
- [[Doc features pricing-model-and-shop-server README]]: Pricing model and shop server: keeps prices, coupons and gift cards in one shared place, so every visitor sees the same prices and the server, not the browser, decides what an...
- [[Doc features print-contract-and-pdf README]]: Print contract and print-ready PDF: automatic print rules that every feature must keep passing, then, last of all, a print-ready PDF built on those rules.
- [[Doc features print-file-page README]]: Print file page: shows a book at printed size, one sheet per page, so the owner or customer can print or save it as a PDF through the browser.
- [[Doc features production-demo-server README]]: Production demo server: a fast, stable, production-mode copy of the shop for client demos, so the client does not judge the site by the slow development server.
- [[Doc features publication-childrens-book README]]: Publication: children's book (phase B): lets customers make a picture-led children's book in four trim sizes with 12, 16, 24 or 32 pages.
- [[Doc features publication-photo-book-and-magazine README]]: Publication: photo book and magazine (phase A): lets customers make a magazine-quality photo book in the editor with free tools, with better fonts, photo preparation, auto...
- [[Doc features publication-text-book README]]: Publication: text book (phase C): lets customers make a book made mostly of text, such as a memoir or recipe collection, with imported documents, chapters, a contents page and...
- [[Doc features shop-and-product-pages README]]: Shop and product pages: the product grid and the page where a customer picks size, finish and copies before starting a book.
- [[Doc features site-images-and-credits README]]: Site images and credits: the set of pictures used on the storefront and in sample books, how they are sized, and the written record of where each one came from.
- [[Doc features storefront-home README]]: Storefront and home page: the public front of the shop, where a visitor learns what is sold, picks an occasion and starts a book.
- [[Doc features suggest-something README]]: Suggest something: a customer says what is missing (clip art, a template, a layout, a font, a size, anything) and the owner reads it in the admin console.
- [[Doc features template-lineup-17 README]]: Template line-up of 17: replaces the 31 current designs with 17 clearly named designs for real occasions, keeping old saved books working through aliases.
- [[Doc features templates-and-sample-books README]]: Templates and sample books: the registry of cover and book designs a customer starts from, the theme picker that groups them, and the three finished sample books that show what...
- [[Doc features workstation-personalisation README]]: Workstation personalisation: a Display menu that lets every visitor and editor user choose light, dark or device theme, text size, high contrast, reduced motion, a readable...

Back to [[Generated index]].
