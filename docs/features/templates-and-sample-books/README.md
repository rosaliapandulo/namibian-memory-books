# Templates and sample books

## Name and one-line job
Templates and sample books: the registry of cover and book designs a customer starts from, the theme picker that groups them, and the three finished sample books that show what a full book looks like.

## Status
shipped. The registry is being changed from 31 designs to a line-up of 17 in the working tree (see template-lineup-17). This folder describes the mechanism, which does not change; the counts below may be out of date.

## Owner decision
Not recorded as a dated decision for the 31 designs that existed first; the 17 design line-up is in template-lineup-17. The three sample books were built from the owner's supplied pictures (`docs/sample-book-brief.md`, `docs/sample-book-gaps.md`). All sample pictures are AI generated or free Unsplash photos and are for screens only (`public/samples/CREDITS.md`).

## Who uses it and where
Every visitor. Routes: `/themes` (full-screen theme picker with a cover gallery and "Flip through"), the gallery inside `/occasions/$slug`, the Themes panel in the editor, and `/sample-book` (a review page for the three sample books, not indexed by search engines).

## How it works
`DESIGN_TEMPLATES` in `src/lib/book/design-templates.ts` holds the designs. Before the line-up change it held 31 (ten destination covers sharing one interior, twelve palette designs, six photo-led covers, three whole magazines or albums). The change replaces them with 17 designs, some of them whole books stored as data, and turns every old id into its replacement through `src/lib/book/template-aliases.ts`. A template carries a palette, a cover, a layout cycle and optionally a stored interior (`interior`), so that applying it fills real pages, crops, captions, clip art and page numbers. `BOOK_THEMES` in `src/lib/book/themes.ts` groups the designs into 12 themes; a design not listed in a theme has a Select button that does nothing. Applying a template keeps the customer's title, placed photos and captions. When photos are already in the book, sample words are left out so a caption never describes the wrong picture. Sample pictures use ids `s1`, `s2` and so on; they never count as customer photos, are not uploaded and are stripped from the print file. `/sample-book` draws the three sample books with the same renderer as the editor.

## Key files
- `src/lib/book/design-templates.ts`: `DESIGN_TEMPLATES`, categories, `applyDesignTemplate`, `selectCoverDesign`, `getDesignTemplate`.
- `src/lib/book/themes.ts`: the 12 themes and `themeForTemplate`.
- `src/lib/book/template-data.ts`: `designToTemplate`, `templateToDesign`, `normalizeStudio`.
- `src/lib/book/template-aliases.ts`: old template ids that still resolve.
- `src/lib/book/templates-data/namibia-sample-magazine.ts`: the Namibia sample magazine data.
- `src/lib/book/templates-data/travel-magazine.ts`: the Travel magazine data.
- `src/lib/book/templates-data/portrait-gallery.ts`: the Portrait gallery data.
- `src/lib/book/templates-data/childrens-story-book.ts`, `src/lib/book/templates-data/family-cookbook.ts`, `src/lib/book/templates-data/school-yearbook.ts`: the other whole-book templates.
- `src/lib/book/sample-book.ts`: builds the sample books from the studio model.
- `src/lib/book/sample-book-more.ts`: more sample books.
- `src/lib/book/sample-book-registry.ts`: ids and `buildSampleBook`.
- `src/lib/book/sample-images.ts`: sample picture ids, replacing and stripping them.
- `src/lib/book/sample-photo-files.ts`: the sample picture files and their credits.
- `src/routes/themes.tsx`: the theme picker.
- `src/routes/sample-book.tsx`: the review page.
- `src/components/book/DesignGallery.tsx`: cover gallery.
- `src/components/site/StudioTemplatePreview.tsx`: card preview from a template.
- `src/components/site/TemplateFlipDialog.tsx`: "Flip through" a sample in that design.
- `src/components/site/sample-design.ts`: builds the sample cover and spreads for a template.
- `src/components/site/SampleBook.tsx`: the home page sample book.
- `docs/sample-book-gaps.md`: gaps found while building the sample books and how they were fixed.
- `docs/template-audit-words.md`: the audit and the proposed 17 template line-up.

## Data and API
All in code; no server. A saved draft stores the template id (`templateId`). Pictures are in `public/samples/` and `public/samples/places/`.

## Design rules that apply
`docs/design-language.md` section 6 (clip art style) and section 5 (cards). Template names and words follow the plain wording rules in `docs/template-audit-words.md` section 5 (not applied yet to the current 31).

## Tests
- `src/lib/book/design-templates.test.ts`: the registry, distinct palettes, applying a design.
- `src/lib/book/themes.test.ts`: themes and their template ids.
- `src/lib/book/sample-templates.test.ts`: templates and the swap flow.
- `src/lib/book/templates-data/sample-templates.test.ts`: committed template data equals what the builder makes.
- `src/lib/book/sample-book-gaps.test.ts`: model gaps fixed for sample books.
- `src/lib/book/sample-photo-files.test.ts`: sample picture files exist.
- `src/components/book/sample-book-render.test.tsx`: rendering of the sample books.
- `src/components/site/SampleBook.test.tsx`: the home page sample book.

## How to verify
1. Open `/themes`. Must be visible: a list of themes, then designs with cover previews; each card has Select and Flip through.
2. Press Flip through on a design. Must be visible: a sample book in that design that turns pages, with Select this design inside.
3. Select a design. Must be visible: the editor opens with that cover, and pages already filled for designs that carry a stored interior.
4. Open `/sample-book`. Must be visible: the sample books with covers and pages (the working tree lists six: the Namibia sample magazine, Travel magazine, Portrait gallery, Children's story book, Family cookbook and School yearbook).
5. With photos already placed, apply another design. Must be visible: a confirmation, the photos and title kept.
6. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Sample pictures are screen size (about 1264 by 848 pixels) and are stripped from the print file. Gallery cards load lazily (`LazyMount`). Template data for whole books is large but loaded with the design registry.

## Look kits (paper texture and corner art)
Nine templates carry a look kit: cream-gold-wedding, soft-rose-anniversary, pale-pink-baby, orange-cream-birthday, navy-gold-graduation, cream-green-family, dune-red-travel, coast-travel, bush-green-travel. The rest render as before. Data is in `src/lib/book/look-kit.ts`; the textures are four tiny generated tiles (paper, linen, wash, sand) in `src/styles-kit.css`, loaded as one extra stylesheet from `__root.tsx`.
- **What a kit is.** A texture, 1 to 3 watercolour clip art pieces already in the site (percent geometry, placed in page corners so they run off the edge), and a "how often" number. Colours and the font pairing are the template's own palette and cover font, so nothing new downloads. A template points at its kit through `palette.look`, so every renderer that receives the palette (editor, thumbnails, flip book, print sheets) draws it.
- **Where it appears.** The texture is on every page of a kit book (it sits on the paper, under photos and words). Art appears on the cover (top corner, away from the title), on the first page, and on one page in every 4 or 5 (`page.kit` is "start" or "accent", set by `markKitPages`). A cover that already has its own clip art (the travel cover art choices) gets no kit art.
- **Change look.** In the editor, Themes, each kit template has "Change look only". `applyLook` (design-templates.ts) swaps palette, cover and back colour and font and the page art marks; photos, words, layouts, page ids and the template id do not change. A confirm shows only if the cover or back colour was picked by hand or the font differs from the current look. After the change a toast offers Undo, which restores the whole book. Ctrl+Z does not cover it yet: BookStudio keeps its own history and a change made from the Themes panel does not enter it (the same as "Use this design" today).
- **Save data.** Texture and art are hidden on screen when the browser reports Save-Data (`navigator.connection.saveData`, read once at load into `data-save-data` on the html element) or `prefers-reduced-data`. Print sheets always keep the look. Nothing moves, so reduced motion needs nothing.
- **Contrast.** `src/styles.contrast.test.ts` checks page text on each kit paper at the texture's strongest, and cover title colour. That found two existing covers below 4.5:1 (orange birthday 2.57, green family 4.35); their cover colour was darkened a little.
- **Weight.** About 3.0 KB CSS (each tile about 0.4 KB), 5.3 KB data, 0.9 KB component, before compression. No image files, no new fonts.
- **Honest limit.** This is generated noise plus the existing watercolour pieces, not photographed paper or hand-painted borders. A designer-made pack would add real fibre and grain, paint that really bleeds off the page, full-width borders and corner frames in each template's own style, per-page-type compositions, and art that does not look like a sticker on a photo cover.

## Known limits
- Before the line-up change many designs shared the same generated interior; the audit found names that overlap, clichéd words, and places named in default subtitles (`docs/template-audit-root-causes.md`).
- The alias map and the 17 designs were found uncommitted in the working tree on 2026-11-28 and have not been verified in a browser by the author of this folder (see template-lineup-17).
- A picture across the fold (spread) is not supported.
- `src/lib/book/templates.ts`, `src/lib/book/design.ts`, `src/components/book/BookViewer.tsx` and `src/components/site/TemplateCoverPreview.tsx` are listed as unused in `docs/template-audit-reuse.md`; check before deleting.
- The Unsplash and AI pictures are samples only; AI pictures show invented people.

## Open questions
- Whether the new line-up is final: see template-lineup-17.

## Changelog
- 2026-11-29: look kits added (texture, corner art, Change look).
- 2026-11-28: folder written from the code and docs as they stand.
