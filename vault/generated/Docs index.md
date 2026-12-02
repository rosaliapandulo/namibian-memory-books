---
type: index
area: docs
status: generated
tags: [area/docs, index]
path: docs/
updated: 2026-11-30
generated: true
---

# Docs index

One line for each document in `docs/` plus the root files. Each links to a note that lists its headings.

## Root files

| Document | Summary |
| --- | --- |
| [[Doc README]] | Build a modern, mobile-first personalised photo-book website inspired by the functionality of Photobubble.co.uk, but with an original brand identity and design. |
| [[Doc roadmap]] | - [x] Migrate existing local drafts without losing photos or layouts. |
| [[Doc AGENTS]] | Rules outside this block are the project's own. |

## docs/

| Document | Summary |
| --- | --- |
| [[Doc bug-hunt-2026-11-29]] | Owner report: when you click clip art, the clip arts do not show. |
| [[Doc childrens-book]] | What a children's book (kind "children") gets on top of the photo book tools. |
| [[Doc cloudflare-d1]] | Created 28 Nov 2026 in the owner's Cloudflare account. |
| [[Doc design-language]] | Status: proposal. |
| [[Doc design-proposal]] | Status: PROPOSED. |
| [[Doc editor-performance]] | Date: 2026-11-28. |
| [[Doc editor-upgrade-design]] | Status: proposal, 16 Nov 2026. |
| [[Doc emails-and-print-files]] | The shop emails the customer when an order is placed, when a payment proof is received, and when an |
| [[Doc environments-and-go-live]] | Rules that apply everywhere: never rewrite pushed history (Lovable syncs from it), take a backup branch before each push to dev, and never edit supabase/, drizzle/, .github/,... |
| [[Doc flip-book]] | A book that turns pages: drag or swipe a corner, use the arrows or the keyboard. |
| [[Doc fonts]] | All fonts are free under the SIL Open Font License 1.1 and are served from this site (no Google Fonts link, no third-party request). |
| [[Doc image-prompts]] | Natural documentary photograph, shot on a full-frame camera, 35mm lens, soft natural light. |
| [[Doc narration]] | A parent or grandparent records their voice, page by page, for a children's book. |
| [[Doc phone-upload-relay]] | Status: built on our own server. |
| [[Doc photo-import-research]] | Researched 28 Nov 2026. |
| [[Doc photobubble-gap-list]] | Mapped 13 November 2026 from photobubble.co.uk's public pages, sitemap and public |
| [[Doc photobubble-re-findings]] | Studied 15 November 2026 on the client PC from photobubble.co.uk's publicly delivered pages, |
| [[Doc print-contract]] | The print contract is the one list of rules a printed book must follow. |
| [[Doc print-pdf]] | A draft print file for the printer: an interior PDF, a cover PDF and a job ticket, made in the browser from the /print page. |
| [[Doc publication-gaps]] | Read-only audit, 28 Nov 2026. |
| [[Doc publication-libraries]] | Scope: four publication types (high-end magazine, photo book, text book, children's book) on React 19 + TanStack Start (nitro, Cloudflare Workers), slow Namibian connections,... |
| [[Doc roadmap-board]] | Updated 28 Nov 2026. |
| [[Doc route-walk]] | Date: 2026-11-28. |
| [[Doc sample-book-brief]] | Goal: assemble a complete sample photo book from the 15 images in C:\Users\rosal\Downloads\website-images using our own studio model (plain data plus a standalone render), then... |
| [[Doc sample-book-gaps]] | Three sample books were built as plain data with the studio model and drawn by the shared page renderer (review page: /sample-book, source src/lib/book/sample-book.ts and... |
| [[Doc shop-server]] | Fixes TD-001 in docs/tech-debt-audit.md: prices, coupons and gift cards no longer live only in the admin's browser. |
| [[Doc spread-model]] | Pages are single and pair as (1,2), (3,4) ... |
| [[Doc tech-debt-audit]] | Scope: whole product, read-only audit of the code as it stands on 2026-11-28. |
| [[Doc template-audit-images]] | Read-only audit. |
| [[Doc template-audit-reuse]] | Read-only audit of src/lib/book/design-templates.ts (31 entries), templates.ts, themes.ts, components/site/sample-design.ts and StudioTemplatePreview.tsx. |
| [[Doc template-audit-root-causes]] | Method: looked at /themes in a live browser (All, Baby & newborn; scrolled about two thirds of "All"), /occasions (top of page), then read the data and renderer files that... |
| [[Doc template-audit-words]] | Read-only audit. |
| [[Doc template-lineup]] | The owner approved 17 templates on 28 Nov 2026. |
| [[Doc text-book]] | Code: src/lib/typography/book-styles.ts (styles), src/lib/import/contents.ts (contents page), src/lib/import/footnotes.ts (notes), src/lib/import/to-book.ts (places notes while... |
| [[Doc typography]] | Code: src/lib/typography/. |
| [[Doc ux-audit]] | Honest limits of this audit: the walk tool was unreliable (stale frames, screenshot timeouts, clicks that scroll the page), so passes 2 and 3 were partial. |
| [[Doc ux-fix-plan]] | Source: docs/ux-audit.md. |
| [[Doc ux-walk-memory]] | Window: resizewindow to 1440x900 gives a 1280x609 screenshot frame. |
| [[Doc word-import]] | Code: src/lib/import/docx.ts (file to paragraphs), src/lib/import/to-book.ts (paragraphs to pages), src/components/book/WordImportPanel.tsx (the panel, at the end of the... |

## docs/ideas/

| Document | Summary |
| --- | --- |
| [[Doc ideas confidence-and-phone-editor]] | Decided 29 Nov 2026 with the owner, after reviewing five consultant documents. |
| [[Doc ideas publication-capabilities]] | How might we let customers make a magazine-quality photo book, a children's book and a text book in our own editor, using free tools, and still hand a Namibian printer files... |
| [[Doc ideas shared-data-and-local-first-drafts]] | How might we let an admin enter prices, coupons and gift cards once, so every visitor sees them (nothing shown until set), while customers' drafts and photos stay fast and safe... |
| [[Doc ideas workstation-personalisation]] | How might we let every visitor and every editor user set up the site and the editor the way they work (light or dark, readable, their favourite things close at hand, panels... |

## docs/features/

| Document | Summary |
| --- | --- |
| [[Doc features README]] | Every feature of this shop has its own folder under docs/features/. |
| [[Doc features template README]] | The feature name, then one sentence on what job it does for the customer or the owner. |
| [[Doc features admin-console README]] | Admin console: the page where the owner sees what needs doing, manages orders, sets prices, coupons and gift cards, and checks launch readiness. |
| [[Doc features admin-lock-to-local-pc README]] | Admin lock to local PC: while preview mode (sign-in off) is on, the admin pages and admin shop routes work only on the computer that runs the site, so anyone using the public... |
| [[Doc features cart-and-codes README]] | Cart and codes: shows what the customer is buying, takes delivery and payment details, applies coupon and gift card codes, and places the order. |
| [[Doc features design-language-dune-paper README]] | Design language (Dune Paper): the shared look of the site, meaning colours, type, spacing, component rules, imagery and accessibility, kept consistent by tokens and a few... |
| [[Doc features dev-environment-and-helper README]] | Dev environment and helper: how the development copy of the shop runs on the client PC (preview mode, dev server on Node, the public ngrok link) and the separate helper that... |
| [[Doc features drafts-and-storage README]] | Drafts and storage: keeps the customer's book and original photos safe in their own browser while they edit, copes with a full device, and lets several books live side by side. |
| [[Doc features editor-simple-mode-and-shell README]] | Editor simple mode and shell: the full-screen frame around the editor and the Simple mode that shows only the four main tools until the customer asks for more. |
| [[Doc features editor-studio README]] | Editor studio: the visual book editor where a customer places photos, writes captions and text, picks layouts, clip art, borders and backgrounds, and designs the cover, with... |
| [[Doc features finishing-service README]] | Finishing service: a paid extra where the shop finishes a customer's book for them (checks the layout, fixes spacing and photo placement, tidies the text), priced by the admin. |
| [[Doc features flip-book-and-sound README]] | Flip book and sound: shows a book that turns pages with a drag, arrows or the keyboard, optionally with a page-turn sound, built on the same renderer as the editor. |
| [[Doc features fonts-library README]] | Fonts library: a set of 12 to 16 free font families, served from this site, that customers can use in their books, with real bold weights and fast loading. |
| [[Doc features index]] | One row per feature folder. |
| [[Doc features launch-readiness-and-business-config README]] | Launch readiness and business config: the switches and settings that say whether the shop may take real orders (prices, bank details, contact details, last-order dates, legal... |
| [[Doc features order-choice-and-order-dialog README]] | Order choice and order dialog: decides the size, cover, finish and copies for an order, and saves the finished book to the account and the cart. |
| [[Doc features orders-and-order-emails README]] | Orders and order emails: lets a customer follow their orders in My orders, and emails them when an order is placed, paid proof arrives or the status changes. |
| [[Doc features payment-proof-and-tracking README]] | Payment proof and order tracking: a customer who paid by bank transfer (EFT) opens a private link, sees where the order is and sends a photo or PDF of the proof; the admin sees... |
| [[Doc features phone-upload README]] | Phone upload: lets a customer in the editor show a QR code, scan it with a phone and send photos straight into the book. |
| [[Doc features preflight-warnings README]] | Preflight warnings: before ordering, tells the customer about problems that would spoil the print (soft photos, sample pictures, empty pages, a missing cover photo) and always... |
| [[Doc features pricing-model-and-shop-server README]] | Pricing model and shop server: keeps prices, coupons and gift cards in one shared place, so every visitor sees the same prices and the server, not the browser, decides what an... |
| [[Doc features print-contract-and-pdf README]] | Print contract and print-ready PDF: automatic print rules that every feature must keep passing, then, last of all, a print-ready PDF built on those rules. |
| [[Doc features print-file-page README]] | Print file page: shows a book at printed size, one sheet per page, so the owner or customer can print or save it as a PDF through the browser. |
| [[Doc features production-demo-server README]] | Production demo server: a fast, stable, production-mode copy of the shop for client demos, so the client does not judge the site by the slow development server. |
| [[Doc features publication-childrens-book README]] | Publication: children's book (phase B): lets customers make a picture-led children's book in four trim sizes with 12, 16, 24 or 32 pages. |
| [[Doc features publication-photo-book-and-magazine README]] | Publication: photo book and magazine (phase A): lets customers make a magazine-quality photo book in the editor with free tools, with better fonts, photo preparation, auto... |
| [[Doc features publication-text-book README]] | Publication: text book (phase C): lets customers make a book made mostly of text, such as a memoir or recipe collection, with imported documents, chapters, a contents page and... |
| [[Doc features shop-and-product-pages README]] | Shop and product pages: the product grid and the page where a customer picks size, finish and copies before starting a book. |
| [[Doc features site-images-and-credits README]] | Site images and credits: the set of pictures used on the storefront and in sample books, how they are sized, and the written record of where each one came from. |
| [[Doc features storefront-home README]] | Storefront and home page: the public front of the shop, where a visitor learns what is sold, picks an occasion and starts a book. |
| [[Doc features suggest-something README]] | Suggest something: a customer says what is missing (clip art, a template, a layout, a font, a size, anything) and the owner reads it in the admin console. |
| [[Doc features template-lineup-17 README]] | Template line-up of 17: replaces the 31 current designs with 17 clearly named designs for real occasions, keeping old saved books working through aliases. |
| [[Doc features templates-and-sample-books README]] | Templates and sample books: the registry of cover and book designs a customer starts from, the theme picker that groups them, and the three finished sample books that show what... |
| [[Doc features workstation-personalisation README]] | Workstation personalisation: a Display menu that lets every visitor and editor user choose light, dark or device theme, text size, high contrast, reduced motion, a readable... |

Back to [[Generated index]].
