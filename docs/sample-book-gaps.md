# Sample book: gaps found while building it

Three sample books were built as plain data with the studio model and drawn by the shared page renderer (review page: `/sample-book`, source `src/lib/book/sample-book.ts` and `sample-book-more.ts`). Each was turned into template data with `designToTemplate` (`src/lib/book/templates-data/`) and registered in `DESIGN_TEMPLATES`:

| Template id | Name | Base design | Category |
| --- | --- | --- | --- |
| `namibia-sample-magazine` | Namibia Sample Magazine | `photo-deadvlei` | Travel & Namibia |
| `magazine-coast` | Coast Magazine | `skeleton-coast` | Travel & Namibia |
| `gallery-portraits` | Charcoal Gallery Portraits | `charcoal-gallery` | Minimalist & elegant |

All pictures are AI-generated (see `public/samples/CREDITS.md`). Every gap below was fixed in the model or the shared renderer, not for one book. Tests are in `src/lib/book/sample-book-gaps.test.ts` (model), `src/components/book/sample-book-render.test.tsx` (renderer) and `src/lib/book/sample-templates.test.ts` (templates and swap flow).

Status: existed, fixed, deferred.

## (a) Templates carry whole books: fixed
- Gap: a template held only cover styling and a layout cycle. `applyDesignTemplate` dropped crops, frames, caption style, backgrounds, borders and clip art.
- Fix: `designToTemplate`, `templateToDesign`, `normalizeStudio` in `src/lib/book/template-data.ts` (line 53, 83, 104). `DesignTemplate.interior?: StudioTemplateData` in `design-templates.ts`; `applyInteriorTemplate` (line 119) uses the stored pages. Photos are named `s1..sN` by first appearance, pages and items lose their ids and get new ones on every load, `normalizeStudio` repairs unknown layouts, slot counts and clip art and lists each repair.
- Tests: "design to template and back", "normalizeStudio validates imported designs", and the generated-data drift test in `templates-data/sample-templates.test.ts` (the committed file must equal what the builder makes).

## (b) Sample images: fixed
- Gap: sample pictures (`s1..`) could be mistaken for customer photos by autofill, cloud upload and print.
- Fix: `src/lib/book/sample-images.ts`: `isSampleImageId`, `replaceStudioPhoto` (cover, cover items, slots and page items; refuses non-sample ids), `replaceSamplesInOrder`, `stripSampleImages`. `studioUsedImageIds` ignores sample ids (`studio.ts` line 668), so cloud upload keeps only real photos. `autofillStudio` treats a sample slot as empty (line 715). `PrintSheets` strips samples, so they never print. `designSampleImages` (design-templates.ts line 109) gives the editor the pictures; `BookStudio` merges them under the customer's photos.
- Also fixed on the way: `studioUsedImageIds` ignored photos placed as free page items, so cloud save would not have uploaded them.
- Tests: "sample images never count as customer photos", "swaps three uploaded photos in slot by slot".

## (c) Duplicate a page: fixed (model only)
- `duplicateStudioPage` in `studio.ts` line 656. New page and item ids, inserted after the original. No button yet (deferred, one line in the pages panel).

## (d) Text features the books use: fixed
All fields are optional on `CoverItem` (missing means the old look), drawn by `CoverItemsLayer` in `src/components/book/StudioBook.tsx` (`textBoxStyle` line 44), so covers and pages share them.
- Text over a photo: `fill` backing with colour, opacity and optional fade (`gradient`); `valign`; a `rect` decoration (`COVER_DECORATIONS`) that uses the same `fill` for a fade over a whole photo. A scrim is not drawn while its text box is empty.
- `italic`, `weight`, `letterSpacing`, `lineHeight`.
- `dropCap` (`TextBoxWords`).
- `bleed`: an item may reach the trim (0 to 100) instead of the 5 to 95 safe area (`clampCoverItem`, studio.ts line 556).
- Page numbers: book-level `pageNumbers` (position outside or centre, style plain, dash or padded, `skipFirst`, `skipFullBleed`). `pageNumberFor` in `page-extras.ts`; drawn by `StudioPageView`; passed in by the editor spread, the flip book (`SheetView`, one prop) and `PrintSheets`, so print matches.
- Page border: `BookPageData.border` (colour, width, inset), drawn by `StudioPageView`.
- Caption colour `ivory` added to `CaptionColour`.
- Editor controls (smallest edits in `BookStudio.tsx`): Italic and Large first letter for a text box, Page numbers On and Off in the Product panel. Everything else is data only for now.
- Deferred: text shadow, curved text, an editor control for scrims, borders and the caption rectangle.
- Not testable in jsdom: `var()`, `color-mix` and gradients are dropped by jsdom, so those checks assert on the style object (`textBoxStyle`, `pageLineColour`) and the browser was used for the look.

## (e) Page background colour: fixed (partly)
- Fixed: `BookPageData.background` accepts a swatch, a palette role (`paper`, `ink`, `accent`, `cover`) or a hex, oklch, rgb or hsl colour. `resolvePageBackground` (`readable-colour.ts` line 84) refuses anything else, so saved data cannot inject CSS.
- Also fixed: default text on a dark page is now light. Before, an `ink` page showed dark text on dark paper.
- Deferred: a background image and a per-book paper tone (the template palette already sets the paper).

## (f) Caption position override: fixed
- `BookPageData.textRect` (types.ts) moves the caption box; `BookPage.tsx` line 65 uses it before the layout's own box. This also solves "two-rows and grid-4 have no caption": the books give the photos a `frame` and put the caption under them.

## (g) Cross-binding spread: deferred, not built
- Pages are single squares and the flip book pairs them as a spread, so a picture that runs across the fold needs a spread document type, print imposition and flip-book work. Listed only.

## Other gaps found
- A template must be listed in a theme (`themes.ts`) or its gallery card's Select button does nothing (`themeForTemplate` returns nothing). The three templates are now in the travel, family, memorial and general themes.
- The gallery needed a sample cover and spreads for templates with stored pages: `sampleCover`, `sampleImages`, `sampleInteriorPages` and `buildSampleDesign` read the stored pages. The five place covers now lead with their own picture (`LEAD_BY_TEMPLATE`, WebP in `public/samples/places/`).
- Sample words belong to the sample pictures. When a customer applies one of these templates with photos already in the book, page text and text boxes are left out so a caption never describes the wrong picture. Photos added afterwards (autofill) leave the sample words as they are. The owner may prefer to keep generic words.
- Print sheet geometry and the flip-book engine were not touched. `FlipBook.tsx` got one prop in `SheetView` and `PrintSheets.tsx` one prop plus `stripSampleImages`.
