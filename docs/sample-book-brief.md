# Sample book from the new images: build brief

Goal: assemble a complete sample photo book from the 15 images in `C:\Users\rosal\Downloads\website-images` using our own studio model (plain data plus a standalone render), then turn it into a reusable template. Every missing feature found on the way is a gap to fix generally in the model or renderer, with a test.

The 15 images are AI-generated (Gemini, 28 Nov 2026). Captions must not present them as real customers or real photographs. 1264 x 848 is not enough for print: site and sample art only.

## 1. Reuse (what already exists)
- Base design: `photo-deadvlei` ("Deadvlei at Dawn", Travel & Namibia): edge-to-edge photo cover, dark foot, serif, accent oklch(0.65 0.14 45), paper oklch(0.96 0.02 70), NAMIBIA layouts (full, two-rows, full-caption, feature-left), thin border, line-flourish clip art, back title "Until next time, Namibia". Subtitle: "Namibia · Spitzkoppe · Kolmanskop · Swakopmund". Fallback: `red-dunes`.
- Also generate: `skeleton-coast` (editorial sans, blue-grey and sand, grid layouts) and `charcoal-gallery` (dark full-bleed gallery for people portraits).
- Best per category: Minimalist charcoal-gallery; Family sunday-table; Weddings golden-vows; Baby little-steps; Travel skeleton-coast or red-dunes; Birthdays confetti-pop; Graduation honour-roll; Modern electric-kalahari.
- Parts: `DESIGN_TEMPLATES` and helpers in `src/lib/book/design-templates.ts` (destination() :26, photoCover() :37, applyDesignTemplate :91); `STUDIO_COVER_STYLES`, `StudioDesign`, `CoverItem`, clip art libraries in `src/lib/book/studio.ts`; layouts in `src/lib/book/layouts.ts` (8 core and about 30 arrangement layouts incl. magazine, travel-collage, one-story, memory-details, three-main, quote-photo, title-page, full-text); `PHOTO_BORDERS` in `photo-borders.ts`; caption style (font serif/sans/script/playful, size, colour, align) in `types.ts`; sample builder `src/components/site/sample-design.ts` (FLAVOURS per template id, buildSampleDesign).
- Hard-coded things to adapt: a template cycles only its first 4 to 5 layout ids, so set `page.layoutId` directly for magazine layouts; `NAMIBIA_INTERIOR`/`NAMIBIA_LAYOUTS` are private; a new template needs its own FLAVOURS row; cover text positions come from CSS by cover style; caption font only the 4 values.

## 2. Images and efficiency
- Site chrome images (hero, 7 occasions, calendars, prints-and-boxes) go in `src/assets/` as WebP. The 5 place images go in `public/samples/places/<name>.webp` and into `SAMPLE_PHOTOS` and `LEAD_BY_TEMPLATE` in `src/components/site/StudioTemplatePreview.tsx` (cover-spitzkoppe, cover-fish-river, cover-kolmanskop, cover-skeleton-coast, cover-swakopmund currently use generic dune photos). Originals (JPG masters) stay out of served folders (use `work/`).
- Ship WebP only. Cards: 480 and 800 px wide with srcset; hero 768 and 1376 (no upscaling). Never lazy-load the hero. Declared hero size must become 1376x768 (16:9); occasion cards are 4:5 portrait but images are 3:2, so set focal points (`cardPosition`).
- Credits: add every file to `public/samples/CREDITS.md` and say "AI-generated".
- Templates reference images by URL (ids s1..sN), never embedded data. Byte budget for a slow connection: about 300 KB of images above the fold on the home page.
- Code to change for the site images (separate task): `src/routes/index.tsx`, `src/lib/occasions.ts`, `src/lib/shop.ts`, `StudioTemplatePreview.tsx`, tests that name `occasion-*` or `hero-photobook`.

## 3. Gaps in the model (build in this order; each general, with a test)
Model facts: a template today carries only cover styling and a layout cycle; `applyDesignTemplate` drops slot crops and frames, page textStyle, background and photoBorder. Photos are string ids into `images: Record<string, RenderImage>`; sample photos already load by URL (`sampleImages`, ids s1..s4).
- (a) `designToTemplate(design, meta)` and `templateToDesign(t, {photos?})`: serialise a design into template data (`StudioTemplateData`: v, id, name, category, palette, front, back, spine, binding, sizeId, pages[{layoutId, slots[{imageSlot, crop, frame}], text, textStyle, background, photoBorder, items}], images[{id, src, w, h, credit}]), map customer photo ids to s1..sN, strip page and item ids (regenerate on load), keep palette; plus `normalizeStudio` validating layout ids, slot counts, clip art ids on import. Extend `DesignTemplate` with an optional `interior?: StudioTemplateData` and let `applyDesignTemplate` use it instead of cycling `layouts`.
- (b) sample-image resolver and `replaceStudioPhoto(design, sampleId, realId)` (also cover.imageId and all items); mark sample ids (`isSampleImageId`) so autofill, `studioUsedImageIds`, IndexedDB persistence, cloud save and print ignore them.
- (c) `duplicateStudioPage(design, id)` with new page and item ids.
- (d) text features on `CoverItem`: `fill` scrim (colour, opacity) and shadow for text over photos; `italic`, `weight`, `letterSpacing`, `lineHeight`; `dropCap`; a `rect` decoration; book-level page numbers (`pageNumbers: {position, style, skipFirst}`) rendered in the page renderer and matched in print; a page-border decoration.
- (e) page background widened from 5 swatches to a palette or hex colour and an optional background image; per-book paper tone.
- (f) caption position override (`textRect` on the page).
- (g) cross-binding two-page spread: large; do last or leave listed.
Also: allow items to bleed (`clampCoverItem` limits to 5..95%); respect `print-spec.ts` bleed.
Do not touch the flip-book engine's internals or print sheet geometry beyond what a gap requires; say so explicitly if a gap needs it.
