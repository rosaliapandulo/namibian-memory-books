# Feature index

One row per feature folder. Rules and lifecycle: [README.md](README.md). Starting copy: [_template/README.md](_template/README.md). The consistency test `src/lib/features-docs.test.ts` fails when a folder is missing from this table.

Statuses: planned, building, shipped, retired.

## Built features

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

## Planned features (decisions of 28 Nov 2026)

Build order for the publication phases: A, then B, then C, then D last. The print contract tests in print-contract-and-pdf are written first.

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
