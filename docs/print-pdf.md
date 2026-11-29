# Print-ready PDF (roadmap D1)

A draft print file for the printer: an interior PDF, a cover PDF and a job ticket, made in the browser from the /print page. Every print value is still unconfirmed (`PRINT_CONTRACT.unconfirmed`, `PRINT_SPEC_CONFIRMED = false`), so the files say DRAFT on every page, outside the trim.

## The design decision

Two paths were possible.

- A: draw the PDF ourselves with pdf-lib from the document model (live text, embedded fonts).
- B: keep the browser's Save as PDF and finish it with pdf-lib.

Findings that decided it:

1. Path B cannot be automated. The browser's print dialog never hands the PDF bytes to a script, so a Download button cannot post-process it. B only works if a person saves a PDF and loads it into a tool.
2. Path A with live text is blocked without new dependencies. The fonts are variable woff2 files. pdf-lib needs `@cantoo/fontkit` to embed any custom font, and woff2 needs brotli decoding and variable-font instancing first. None of that is installed, and no new dependency is allowed.
3. Redrawing the pages in pdf-lib would be a second renderer (clip art, borders, bubbles, themes, cover styles, text frames) that drifts from the screen.

Chosen: a hybrid, the smallest that delivers.

- The page artwork is the existing React renderer. Each `.print-sheet` on /print is serialised with its styles and the fonts it uses (as data addresses) into an SVG, drawn on a canvas at 300 dpi and saved as a JPEG. That is `src/lib/print/pdf/rasterize.ts`. Text frames, bubbles, clip art and spreads (split at the fold by `spreadHalf`) look identical to the screen because it is the same DOM.
- pdf-lib places each picture at its exact size and adds everything a printer needs: five page boxes, crop marks, fold marks, slug line, metadata, the cover layout.
- `postProcessPdf` in `pdf-post.ts` does the path B step for any one-page-per-sheet PDF (for example a browser Save as PDF). It is tested but has no screen yet.

Cost: text is not live (not searchable, no embedded fonts, soft on very close inspection at 300 dpi). The way forward is in "What remains for PDF/X-4".

## Files

| File | Job |
| --- | --- |
| `src/lib/print/pdf/boxes.ts` | Page box maths: MediaBox, BleedBox, TrimBox, ArtBox from the page spec |
| `src/lib/print/pdf/marks.ts` | Crop mark, fold mark and slug geometry |
| `src/lib/print/pdf/cover-wrap.ts` | Cover layout: back, spine, front, wrap, folds, from the contract |
| `src/lib/print/pdf/pdf-post.ts` | pdf-lib finishing: boxes, marks, slug, metadata, `postProcessPdf`, `readBoxesMm` |
| `src/lib/print/pdf/build.ts` | Builds the interior PDF and the cover PDF from page pictures, one at a time |
| `src/lib/print/pdf/generate.ts` | Makes all three files; takes the rasteriser as an argument |
| `src/lib/print/pdf/manifest.ts` | The job ticket and the pre-flight summary |
| `src/lib/print/pdf/rasterize.ts` | Browser only: sheet to picture, spine strip |
| `src/components/book/PrintFilesPanel.tsx` | The "Files for the printer" panel on /print |

## Boxes

Per page, in points (1 mm = 2.8346 pt), origin bottom left:

- MediaBox and CropBox: trim + bleed + a 12 mm marks area on every side (2 mm gap, 5 mm mark, 5 mm slug band).
- BleedBox: trim + bleed (default 3 mm).
- TrimBox and ArtBox: the finished page.

Example, 20 cm book, 3 mm bleed: media 230 x 230 mm, bleed box 206 x 206 mm at 12 mm, trim 200 x 200 mm at 15 mm. A5 landscape: media 240 x 178 mm. Exact numbers per trim are in `boxes.test.ts`.

## Marks and slug

Eight black crop marks (two per corner, 0.25 pt, start 2 mm outside the bleed so they never print in it). The cover adds a short mark above and below every fold. The slug line sits left aligned under the bottom marks: `Book <id> | <title> | <part> | <page> | <size, bleed> | DRAFT: print values unconfirmed`. The draft words go away when both confirmed flags are true. The slug uses the standard Helvetica font (not embedded).

## Cover

One flat page. All numbers from `contract.ts`: spine = printed pages / 2 x 0.13 mm + board allowance (hardcover 3 mm); wrap 15 mm each side on hardcover, none on softcover; TrimBox is the whole flat cover without bleed. A 20 page hardcover 20 cm book: spine 4.3 mm, flat trim 434.3 x 230 mm, file art 440.3 x 236 mm (the contract size).

Layout (`cover-wrap.ts`): back panel, spine, front panel, left to right, with the wrap around. The back and front sheets are drawn with their own bleed but clipped at the spine edge, so a thin spine is never covered. The wrap area outside the bleed is filled with the cover colour sampled at the sheet edge (back colour left of the spine, front colour right). The spine is a strip with the wording rotated down, drawn when the spine is at least 2.5 mm wide (the contract only questions text under 6 mm; the ticket and the checks carry that note). Fold marks: hardcover four (board edges and spine edges), softcover two.

## Interior

One file, first interior page first. Pages are trim + bleed pictures at 300 dpi placed in the BleedBox. Blank pages are added at the end to reach the printed page count (`page-count` rule). A picture across the fold is already split per page (`spreadHalf`, see `docs/spread-model.md`), each half ending exactly at the fold. Facing page order follows the book (page 1 on the left of its pair); the front cover is not in this file.

## Fonts

None are embedded: text is part of the page picture, drawn with the self-hosted fonts (`public/fonts`), which the browser loads from this site. The SVG carries each used font file as a data address, so a font cannot go missing. The job ticket says `fonts.mode: "pictures"` and lists the library.

## Photos and memory

Photos come from the original files in the draft (never the small preview). One sheet is processed at a time; photos on a sheet are read one by one and shrunk only when they are more than 1.25 times larger than the sheet can show, otherwise used as they are. Nothing is kept between sheets except the stylesheet text and font files. The page yields to the browser between pages, shows progress and can be cancelled. Measured: JS heap stayed near 78 MB over four sheets with 12 megapixel photos; about 5 seconds per such sheet, so a 100 page book of full-page photos may take close to 10 minutes. A 12 page A5 book with little artwork took under 6 seconds in total.

A signed photo address from an order (the `?order=` route) must allow reading by the page (CORS). Not tested.

## Who may use it

Decision for now: the panel shows to everyone who can open /print (preview mode shows it to all). Production access (shop team only, or customers for their own book) is an owner decision. No access rules were changed.

## What the printer must confirm

Everything in `docs/print-contract.md`, plus: whether pictures of pages (300 dpi RGB) are acceptable or live text and embedded fonts are required; one cover file or separate files; whether the wrap is filled with a plain colour; RGB or CMYK; PDF/X-4 or not.

## How to verify with a PDF viewer

1. Open /print, press "Make the files", then download the interior PDF.
2. In Acrobat or a similar viewer open page properties and show the page boxes (Edit, Preferences, Page Display, Show art, trim and bleed boxes). Trim, bleed and media boxes must match the numbers above; marks must sit outside the bleed.
3. Check the slug line, the page count and that a picture across the fold lines up between the two pages.
4. Open the cover PDF and measure the spine and the folds against the job ticket (`cover.foldXsMm`, mm from the trim box left edge).

## Limits

- Text is a picture, not live text.
- No CMYK, no ICC output intent, no PDF/X identification.
- The slug font is not embedded (standard Helvetica).
- Wrap is a plain colour, not extended artwork.
- Large books are slow and heavy (a 100 page file can be hundreds of MB). A canvas side above 8192 px is refused (30 cm book at 300 dpi is about 3600 px, fine).
- The spine uses one serif font and a computed text colour, not the exact editor styling.

## What remains for a fully PDF/X-4 compliant file

1. Live text with embedded fonts: add `@cantoo/fontkit`, convert the woff2 files to static TTF at build time (brotli decode and instancing), and draw text frames from the flow result (`FlowedFrame` already gives explicit lines).
2. Embed the slug font.
3. An output intent and ICC profile, PDF/X-4 identification and an XMP block (the printer or an offline tool can add these).
4. Optional CMYK conversion if the printer asks.
5. Extend artwork into the hardcover wrap.
6. Confirm every value with the printer and flip the two confirmed flags.
