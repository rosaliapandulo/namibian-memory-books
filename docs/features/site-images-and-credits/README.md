# Site images and credits

## Name and one-line job
Site images and credits: the set of pictures used on the storefront and in sample books, how they are sized, and the written record of where each one came from.

## Status
shipped.

## Owner decision
2026-11-28: the site and sample pictures were generated with an AI image tool by the owner and supplied as masters; the images are for screens and not for print (`public/samples/CREDITS.md`). Real photographs are preferred for real places (`docs/image-prompts.md`).

## Who uses it and where
Every visitor sees them: home page hero, occasion tiles and cards, product pages, theme picker previews and sample books.

## How it works
`src/lib/site-images.ts` imports the WebP files from `src/assets/site/` and exposes one object per picture with its widths (480 and 800 for cards, 768 and 1376 for the hero) and a focal point used for cropping. Components use the width sets so phones download the small file. Sample pictures for templates and the sample book live in `public/samples/` (JPEG from Unsplash and WebP from the AI tool), with place covers in `public/samples/places/`. Every file is listed in `public/samples/CREDITS.md` with who made it or which tool, the licence and what it shows. The AI pictures show invented scenes and people.

## Key files
- `src/lib/site-images.ts`: the site picture set, widths and focal points.
- `src/assets/site/hero-1376.webp`: example of the picture files (one set per occasion, plus calendars and prints).
- `public/samples/CREDITS.md`: the credit list for every sample and site picture.
- `public/samples/`: sample pictures for templates.
- `docs/image-prompts.md`: the prompts for making new pictures.
- `src/lib/book/sample-photo-files.ts`: which sample files are used.
- `src/lib/shop.ts`: product pictures and crops.

## Data and API
Files only. No storage or routes.

## Design rules that apply
`docs/design-language.md` section 6 (imagery: warm, natural light, real Namibian places; never filter customers' photos) and section 7 (meaningful alt text).

## Tests
- `src/lib/site-images.test.ts`: hero widths, each occasion has its own picture, calendars and prints tiles, products use real images, and only WebP is kept in the site folder.
- `src/lib/book/sample-photo-files.test.ts`: sample pictures are turned into named image files, and a picture that cannot be fetched is skipped.

## How to verify
1. Open `/` at phone width and check the network list in developer tools. Must be visible: the 480 or 768 wide files loading, not the 800 or 1376 wide ones.
2. Open each occasion tile. Must be visible: a distinct picture per tile, no stretched or badly cropped faces.
3. Compare the files in `public/samples/` with the lines in `public/samples/CREDITS.md`. Must be visible: a credit line for every file (there is no automatic test for this).
4. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
The AI sample pictures are about 1264 by 848 pixels (hero album 1376 by 768), too small for print. They are stripped from print files and never uploaded as customer photos (see templates-and-sample-books).

## Known limits
- The pictures are invented scenes, so they cannot stand in for real customers or real places.
- The template audit found sample pictures that contradict the template they appear in (`docs/template-audit-images.md`); whether every case is fixed was not checked.
- The master JPEGs are kept outside the repository.

## Open questions
- Real photographs for the five place covers (Spitzkoppe, Fish River Canyon, Kolmanskop, Skeleton Coast, Swakopmund)?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
