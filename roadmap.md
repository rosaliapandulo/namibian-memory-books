> **History only since 2 December 2026.** Status and priorities are in [PROJECT.md](PROJECT.md).

## Editor redesign
- [x] Migrate existing local drafts without losing photos or layouts.
- [x] Build visual covers, facing-page canvas, contextual tools and navigation.
- [x] Verify upload, editing, save and refresh on desktop, tablet and mobile.
- [x] Report limitations and changed files; no deployment performed.
## Design gallery
- [x] 12 original templates across 8 categories, filters, previews (front, back, spine, spread).
- [x] Apply/switch designs keeping title, photos and captions; saved with the draft.
## Editor visual polish
- [x] Faux-3D cover (spine shade, page edge, floor shadow) in editor canvas and gallery.
- [x] Larger gallery cards with clear "Current design" selected state; stronger selected thumbnails.
- [x] Verify in browser: gallery, editor covers, spread, save/refresh; report limits.
## Focused front-cover templates
- [x] Add five original selectable styles, retaining the original four and customer cover details.
- [x] Verify all nine selections, cover controls and phone/tablet/desktop presentation.
## Caption styling
- [x] Caption font (serif/sans/script/playful), size, colour and alignment controls with live preview.
- [x] Emoji panel for captions; styling persists with the browser draft and survives layout changes.
- [x] Verify in browser on desktop and mobile; report limits.
## Caption accessibility fix
- [x] Show caption controls for every page layout, with a hint + one-click switch on layouts without a caption area.
- [x] Insert emoji at the cursor position; scroll caption field into view when a caption is tapped.
- [x] Verify desktop + 405px mobile: controls visible, no overflow, styling survives layout change and refresh.
## Publication B1: page sizes and page counts
- [x] Trim data (src/lib/book/trims.ts): Classic Square 20, Grand Square 30, Small Square 15, A5 portrait, A5 landscape; page counts per kind (photo 20 to 100 in tens, children's 12, 16, 24, 32).
- [x] Page shape comes from the trim: renderer, flip book, print sheets with bleed, spreads, photo frames, layout picker; older drafts stay 20 cm squares.
- [x] Print contract rows for every trim; pricing rows for the new sizes (empty = quote); size outlines on the product page, page count choice, order line shows size and pages.
- [ ] Printer values for every trim stay unconfirmed.
## Publication B2: children's pack
- [x] Six children's text styles (as data), text on a colour panel, speech, thought and shout bubbles, 24 kids clip art pieces, a Children section in the Text panel, a 14 pt children's minimum with its own pre-flight warning. See docs/childrens-book.md.
## Publication B3: read-aloud narration
- [x] Recorded narration per page for children's books (browser only, 3 minutes per page, 40 MB per book), even word timing, Read to me in the flip-book preview with the word marked, a Read-aloud narration section in the Text panel (docs/narration.md)
- [ ] Tap to time, sharing the audio online
## Stage 1 branding & stability
- [x] Rename to Namibian Memory Books; remove invented prices and bank details; verify pages, editor, tests, build.

## Master development brief (Nov 2026)
- [x] Layout library Stage 1: 42 distinct page layouts in all 12 categories, matching visual thumbnails, safe application, uploads directly into selected slots and saved restoration. Verified desktop, 768px iPad and 405px mobile; 147 focused tests passed.
- Deferred layout library stages: cross-binding spread documents, multiple independent text boxes, photo borders, page duplication and AI suggestions. These are not implemented by Stage 1; existing cover styles remain unchanged.
- [x] Connect seven storefront occasions to shared cover galleries and direct unified-editor selection; preserve drafts and verify mobile/tablet/desktop flow (49 tests).
- [ ] Free-form photograph frames and decoration editing; format-specific page limits require confirmed printer specifications.
- [x] Phase 2a: 12-theme picker before the cover gallery
- [x] Phase 3a: edit cover by tapping title/text/photo/background (old cover form removed)
- [ ] Phase 3: free-form cover/page elements (move, resize, rotate, layers), new layouts, drag-reorder
- [ ] Phase 4: signed-in cloud saving + private photo storage (tables/buckets exist)
- [ ] Phase 5: AI grouping/ordering/captions (Lovable AI, no key needed)
- [ ] Phase 6: real formats/page limits, print-ready PDF, ordering — blocked on real prices, printer specs, bank details

- [x] Editable cover canvas: free text boxes, photo frames, decorations (move/resize/rotate/layer/duplicate/delete), background patterns; saved in browser.
- Deferred: cloud saving of covers, alignment snapping, free elements on interior pages.

## Photo transformation upgrade
- [x] Direct in-book photo picker for placeholders and empty spaces; verified cover upload, back-cover free photo, exact interior slots, blank-area insertion, rotation/crop, browser reopen and emulated phone tap; 122 focused tests passed. Physical-device gestures remain unverified.
- [x] Fix thumbnail artwork intercepting clicks, ID-based selection after page changes and selected-thumbnail scrolling; verified 100↔2, middle/first/last, covers, add/delete/reorder, undo/redo and Chromium tablet/mobile taps/swipes; 29 focused tests passed. Physical iPad testing remains unverified.
- [x] Simplify crop-only controls across covers and pages; verified drag, zoom, reset, fixed frames, browser restoration and Chromium-emulated pinch; 27 focused tests passed. Physical-device testing remains unverified.
- [x] Shared move/resize/rotate and separate crop controls for template photos, cover frames and interior slots.
- [x] Touch pinch/pan, per-photo saved geometry, reset, photo layers and matching previews; preserve old drafts.
- [x] Verified mouse and Chromium emulated touch flows, undo/redo, page switching and browser save/reopen; 156 book tests passed.
- Unverified: physical iPad/phone touch hardware. Deferred: independent interior text/decorations and cross-element interior layers; existing cover elements remain available.
- Print-ready export and printer-specific bleed remain blocked on confirmed printer specifications and the export implementation.

## Photobubble parity (Nov 2026)
- [x] Map reference site routes, flows and data; gap list in docs/photobubble-gap-list.md.
- [x] Signed-in cart/checkout, My books, My orders and admin orders pages.
- [x] Editor "Order" step: choose square size, cover and page count, upload photos to the account, add to cart. Verified up to the sign-in prompt; signed-in upload not yet exercised.
- [x] FAQ, Contact and Delivery & order dates pages (contact details and deadlines stay empty until supplied).
- [x] Reopen an account-saved book in the editor on another device; rename/duplicate/delete in My books (needs a real signed-in test once sign-in is back on).
- [x] Storefront in Photobubble's structure: promo strip, countdown hero, category tiles, shop grid, product pages, full-screen theme picker.
- [x] Editor tool rail (Product, Photos, Text, Background, Borders, Clipart, Layouts, Themes, Preview), Reorganize pages, photo borders, Autofill and used/unused filter.
- [x] Preview mode (dev/demo only) with sign-in off; full test order path. Re-enable sign-in before launch.
- [x] Editor upgrade (see docs/editor-upgrade-design.md): clip art search, categories, flip and opacity; wildlife pack; Autofill places every photo, with a layout style (mixed, big photos, collage) and "Re-arrange all photos"; pages are added as spreads (2 pages) or singly; first-run tips; draft saved once per change, photos stored once.
- [x] Clip art second colour: the lighter layers of the Namibia pieces can be recoloured separately (item `accent`); "Same" restores one colour.
- [x] Themed clip art: 42 original two-tone pieces for baby, birthday, wedding, graduation, family, travel, friends, memorial and memories (59 pieces in all with the Namibia set); the picker opens on the category that matches the book's theme.
- [x] Namibian life and seasons clip art: 33 more original pieces (map, braai, potjie, biltong, Namibian sun, basket, drum, Christuskirche, hot-air balloon, lion, rhino, kudu, fish eagle, quiver tree, makalani palm; Christmas, Easter, Valentine's, New Year and summer sets). 92 pieces in all; searching looks in every category.
- [x] Colour art: 10 watercolour destination landscapes (used on the Namibian destination covers), 7 line-art pieces and colour sticker versions of the wildlife animals. 109 pieces in all.
- [x] Placeholder prices shown as labelled test prices and EFT payment opened (bank details sent by the business after ordering); sign-in stays off until a test account exists.
- [x] Photo shapes and borders: circle, arch, diamond, hexagon, heart, rounded corners and polaroid beside the thin and thick white borders, for page photos and cover photos (one list in src/lib/book/photo-borders.ts).
- [x] Several books in one browser: "My books" in the editor lists every book kept here, with open, rename, delete and start-new; starting a new book or opening one from the account puts the current book away instead of replacing it. Photos are stored once and shared. Old single drafts open unchanged.
- [x] Save for later in the cart: set a book aside, see it under "Saved for later" (also when the cart is empty), move it back or remove it. The book stays in My books; the list is kept in this browser per visitor.
- [x] Frames clip art: 15 hollow decorative frames and a bunting banner (simple, rounded, stitched, arch, circle, oval, heart, corners, album corners, dotted, scalloped, ornate, leaf wreath, sunburst), two-tone, in a Frames category. 124 pieces in all.
- [x] The nine Namibian place pieces (dunes, Deadvlei tree, canyon, shipwreck, lighthouse, arch, ghost house, welwitschia, baobab) redrawn as layered two-colour scenes. The elephant is a colour sticker.
- [x] Terms, Privacy and Returns pages (drafts, flagged until the business reviews them), linked from the footer and the cart.
- [x] Order emails (placed, proof received, paid, printing, shipped, delivered, cancelled): written and wired in, sent once an email account is added (docs/emails-and-print-files.md).
- [x] Print file page (/print): every sheet at printed size as a PDF via the browser, with an assumed 3 mm bleed; linked from the Admin page. Final sizes, bleed and spine wait for the printer's specification.
- [x] Flip book (warm editorial look chosen by the client): real page-turn preview in Preview book and a sample book on the home page (docs/flip-book.md). Also in the theme picker (Flip through a sample) and the editor (Book view).
- [x] Wedding clip art pack: ten more two-tone pieces in the Wedding category (cake, dress, bow tie, bells, rose, flower arch, love letter, tiara, just married car, love lock), 15 wedding pieces in all. Every theme category now has its own pack (see the lines below).
- [x] Baby clip art pack: ten more two-tone pieces in the Baby category (pram, onesie, dummy, cot mobile, cot, bib, building blocks, bootie, rocking horse, moon and stars), 15 baby pieces in all.
- [x] Birthday clip art pack: ten more two-tone pieces in the Birthday category (party popper, blower, pinata, crown, ice cream, lollipop, candles, card, slice of cake, firework), 15 birthday pieces in all.
- [x] Graduation clip art pack: ten more two-tone pieces in the Graduation category (gown, trophy, wise owl, laurel wreath, award rosette, pencil, globe, bright idea, winners' podium, caps in the air), 14 graduation pieces in all.
- [x] Family clip art pack: ten more two-tone pieces in the Family category (braai, picnic basket, family meal, photo gallery, hand in hand, pet paw, bicycle, kite, swing, house key), 14 family pieces in all.
- [x] Travel clip art pack: ten more two-tone pieces in the Travel category (passport, compass, safari hat, backpack, sailboat, palm island, boarding pass, mountain summit, signpost, sunglasses), 18 travel pieces in all.
- [x] Friends clip art pack: ten more two-tone pieces in the Friends category (pizza slice, headphones, music notes, cheers, game controller, best friends, phone, popcorn, skateboard, dice), 13 friends pieces in all.
- [x] Memorial clip art pack: ten more gentle two-tone pieces in the Memorial category (lily, lantern, angel wings, tree of life, winged heart, guiding star, feather, memorial bench, olive sprig, sun through cloud), 14 memorial pieces in all.
- [x] Memories clip art pack: ten more two-tone keepsake and scrapbook pieces in the Memories category (photo album, postcard, pocket watch, heart locket, message in a bottle, journal, keepsake box, cassette tape, calendar, washi tape), 14 memories pieces in all. All nine theme packs are done: 100 new pieces.
- [x] Extra clip art styles: 45 more pieces beside the two-tone ones, five per theme, in the matching categories: colour cartoon stickers (st-, 18), watercolour (wc-, 18) and clean line art (line-, 9). Looked at on a contact sheet; not yet tried in the live editor.
- [x] Text boxes on interior pages: add a text box to any page, type on the page, change font, size, alignment, colour and rotation, layer, duplicate and remove it. Text scales with the page and shows in the preview, flip book and print file page. Checked in the browser (add, edit, rotate, survives a reload).
- [x] Spine title and colour: set in the cover panel with a preview strip, saved with the draft (the cover title is used when left empty). Preview only; the real spine width and its print file wait for the printer specification. Not yet looked at in the browser.
- [ ] Still open in the editor upgrade: non-square pages (blocked on printer specs), print-ready export (D1 built as a draft for the printer, see docs/print-pdf.md; still blocked on printer-confirmed values), Himba/Herero heritage motifs (needs review by a Namibian designer).
- Detailed status and next steps: docs/photobubble-gap-list.md; how the reference site works: docs/photobubble-re-findings.md.

## UX programme (approved 2026-11-28)
Order: audit the live UI first, then apply the design language (docs/design-language.md), then build in this order.
- [ ] Simple mode by default in the editor (photos, text, layouts first; clip art, borders and backgrounds under "More").
- [ ] Story prompts per theme and spellcheck in the editor.
- [ ] Share a book with family so relatives add photos (builds on phone upload; docs/photo-import-research.md).
- [ ] "We design it for you" request (upload photos and a note, proof back; may be a paid extra, price set by the admin).
- [ ] "Arrives by" date per delivery choice, tied to the last-order dates.
- [ ] Proof preview before paying: full flip-through plus a check for low-resolution photos, blank pages and typos. (The check before ordering for low-resolution photos, sample pictures, empty pages and a missing cover photo is built: docs/features/preflight-warnings; the flip-through and typo check are still open.)
- [x] Print contract (A1), photo sharpness badge (A2a) and the checks before you order (N1): src/lib/print, src/lib/photos/quality.ts, src/lib/book/preflight.ts. Printer values are unconfirmed: docs/print-contract.md.
- [ ] Order without an account (guest), account offered on the confirmation page. Needs sign-in settled.
- [x] Order tracking in plain words, and payment proof upload: the public page /track (no sign-in) shows the steps and takes the proof; the admin sees it in the order drawer (docs/features/payment-proof-and-tracking). Needs the R2 bucket and the order_proofs table on Cloudflare to run live.
- [x] Finishing service (N2): a paid extra, one flat fee per book set by the admin in Prices; with no price the order dialog offers a quote request instead (docs/features/finishing-service/README.md).
- [ ] Images: responsive sizes, blur-up placeholders, lazy loading with reserved space, adaptive quality for the connection, max two font files (the way video sites stay sharp on weak connections).
- [x] Word import (C1): .docx into linked text pages, one Undo step (docs/word-import.md).
- [ ] Offline-friendly editor with clear sync status.
- [ ] Tablet-first touch sizes (44px) and no swipe-fighting tabs.
- [ ] Data-saver switch (small previews only).
- [ ] Editorial "Ideas" pages, real customer books gallery, printed-sample promise, gift flow.

## Workstation personalisation (approved 28 Nov 2026; see docs/ideas/workstation-personalisation.md)
- [x] S1 Display menu in the header and editor top bar: light, dark or device; text size; high contrast; reduce motion; readable font; no flash at load.
- [x] S2 Pinned and recent rows (clip art, layouts, templates, fonts, colours); collapsible panel sections remembered; dismissible hints with a global switch.
- [x] S3 Reorderable editor tool rail (pointer events plus keyboard alternative, reset).
- [x] S4 Task outlines (all 12 texts written; 7 shown plus spreads and finishing; the rest appear when their feature is next touched) for heavy tasks: autofill, many-photo upload, template swap, preview, order pre-flight, phone upload, print file, later photo import, Word import, spreads and text frames, read-aloud, finishing service.
- [ ] S5 Account sync of the same preferences once sign-in is on.

## Suggest something (28 Nov 2026)
- [ ] A reusable Suggest dialog, a server store and an admin list, placed where customers get stuck (clip art search with no result, layouts, templates, sizes, footer, Contact, FAQ).
