# Making magazines and books in our editor

## Problem Statement
How might we let customers make a magazine-quality photo book, a children's book and a text book in our own editor, using free tools, and still hand a Namibian printer files that always print correctly?

## Owner decisions (28 Nov 2026)
- Order: 1) photo book and magazine, 2) children's book, 3) text book, 4) print-ready PDF last, so nothing added earlier can break the print rules.
- Who makes the books: customers in the editor, with an optional paid "we finish it for you".
- Cost: free tools only (no paid Cloudflare plan).
- Printer: flexible, so we design to a common standard (PDF/X-4 style, 3 mm bleed) and mark every print value as unconfirmed.

## Recommended Direction
Build the capabilities in the owner's order, but write the print rules first as automated checks. A "print contract" test suite (trim and bleed, safe zone, minimum picture resolution, page counts, spine width by page count, fonts available, cover wrap) is written now against the data model, and every later feature must keep it passing. The actual print PDF is built last, on top of rules that have been enforced all along.

Use only free, maintained libraries that load on demand so slow connections are not penalised: self-hosted variable fonts, hyphenation, smart crop and photo preparation in the browser, auto layout, and direct-manipulation handles for frames. For PDF, use the browser's print engine with CSS page boxes, then post-process in the browser with the maintained pdf-lib fork to set the trim and bleed boxes and crop marks. True PDF/X and CMYK conversion are left to the printer or an offline step, because the only realistic tool (Ghostscript) is AGPL.

The inversion worth keeping: do not rebuild InDesign. Offer "we finish it for you" and export pages as PDF or SVG so a designer can finish difficult books in Affinity or Scribus.

## Phases
**A. Photo book and magazine** (customers see the biggest jump here)
1. Self-hosted fonts (12 to 16 free families; needs the owner's OK to download them), with real bold weights.
2. Photo preparation: orientation, smart crop, a resolution badge on every photo.
3. Auto layout: justified and templated photo pages, 15 to 20 page templates.
4. Spreads: a picture across the fold, spread editing view (the largest model change).
5. Magazine tools: linked text frames and columns, masthead, cover lines, kicker, pull quote, drop cap, running head and folio, contents page.
6. Hyphenation for English, Afrikaans and German; widow and orphan control.
7. Direct manipulation (move, resize, rotate handles) and page drag-reorder.

**B. Children's book**
1. Page sizes: portrait and landscape trims, and 12, 16, 24 and 32 page counts, generalising the square-only model (the print contract tests must pass for every size).
2. Friendly reading fonts (Lexend, Atkinson Hyperlegible, a rounded face), large text on a colour panel, speech bubbles, text-on-picture legibility check.
3. Kids clip art and sticker set; AI illustration pages are supplied by the owner (Gemini), not built in.
4. Read-aloud later: recorded narration with word timing; not the browser voice.

**C. Text book**
1. Word and Google Docs import (mammoth), paragraph and character styles.
2. Text flow across many pages, chapters, generated contents page, page numbers, front and back matter, footnotes.
3. Typography: justified text with hyphenation, drop caps, section breaks.

**D. Print-ready PDF (last)**
1. CSS page boxes with trim and bleed, crop marks, fonts embedded, images at 150 dpi or better.
2. Page boxes and cover wrap with spine width from the page count, set in the PDF with the pdf-lib fork.
3. A pre-flight screen that lists problems before ordering; files built to the printer's real spec once known.

## Key Assumptions to Validate
- [ ] The printer will accept a standard PDF with 3 mm bleed and RGB colour. Test: send one sample file to the printer early, even before phase D.
- [ ] Free tools are enough for linked text frames and flow. Test: build a two-page magazine spread with columns before committing to phases B and C.
- [ ] A picture across the fold can be added to the model without breaking the flip book and print. Test: a prototype on one spread.
- [ ] Self-hosted fonts and hyphenation stay small enough on a slow connection. Test: measure bytes on first load; lazy-load by language.

## MVP Scope
In: print-contract tests, self-hosted fonts, photo preparation, auto layout, spreads, text frames, hyphenation. Out: any new page size, Word import and the print PDF itself (they follow in order).

## Not Doing (and Why)
- Konva, Fabric, PixiJS, tldraw: our own renderer already draws pages, and tldraw's licence is restrictive.
- Ghostscript, mupdf, Vivliostyle: AGPL and heavy; the printer converts instead.
- IDML import, Yjs collaboration: large, not needed for the first books.
- Paid services, paid Cloudflare plan: you chose free only.
- A built-in AI image generator: Gemini is already your tool.
- Browser voice as the narrator: poor quality; recorded narration later.
- Competing with InDesign on features: customers get guidance and templates, the finishing service covers hard cases.

## Open Questions
- Fonts: may we download the 12 to 16 free font files from Google Fonts (OFL licence) into the project?
- Is "we finish it for you" priced by the admin like any other product?
- Which children's trims first (for example 20 x 20 square, A5 portrait, A5 landscape)?
- Do you want a pre-flight warning when a customer orders a book with low-resolution photos?
