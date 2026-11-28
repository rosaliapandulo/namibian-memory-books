# Preflight warnings

## Name and one-line job
Preflight warnings: before ordering, tells the customer about problems that would spoil the print (soft photos, sample pictures, empty pages, a missing cover photo) and always lets them order.

## Status
shipped. Photo sharpness badges (editor shell) and the "Checks before you order" block in the order dialog are built and were checked in the browser. Limits are listed below.

## Owner decision
2026-11-28: warn clearly but allow the order. A block level problem asks for one tick ("I understand") and then ordering is allowed. Nothing prints a sample picture silently.

## Who uses it and where
Customers in the editor (badge on photo thumbnails in the Photos panel and on placed photos, shell mode only) and in the order dialog on `/create`.

## How it works
The editor reads each photo's real pixel size one at a time. `qualityOf` turns pixels, placed size and crop into dots per inch and a level: sharp (150 or more), may be soft (100 to 150), too small (under 100), using the print contract numbers. A badge shows an icon and words, with a one line explanation on hover and focus. When the order dialog opens it reads the sizes of the photos in use and runs `runPreflight`, which groups the print contract problems into lines. Each line names the pages with "Go to page" buttons. With only warnings the order button reads "Order anyway". With a block level problem it stays off until the tick is ticked. The double submit guard is unchanged.

## Key files
- `src/lib/photos/quality.ts`: sharpness levels and plain text.
- `src/lib/photos/use-photo-sizes.ts`: reads real pixel sizes, one photo at a time.
- `src/components/book/PhotoQualityBadge.tsx`: the badge and the badges laid over a page.
- `src/lib/book/preflight.ts`: groups contract issues into the check list.
- `src/components/book/PreflightBlock.tsx`: the collapsible "Checks before you order" block.
- `src/components/book/OrderBookDialog.tsx`: shows the block, the tick and "Order anyway".
- `src/components/book/BookStudio.tsx`: badges in the Photos panel and on pages, and the "Go to page" listener.
- `src/lib/print/issues.ts`: the rules underneath.

## Data and API
No storage. A pure check over the design and the photo sizes.

## Design rules that apply
`docs/design-language.md` section 7 (never colour alone: icon and words), 44 px touch targets, plain words.

## Tests
- `src/lib/photos/quality.test.ts`: levels and dpi numbers.
- `src/components/book/photo-quality-badge.test.tsx`: badge text, tooltip, page overlay.
- `src/lib/book/preflight.test.ts`: grouping, wording, never blocking an order.
- `src/components/book/preflight-block.test.tsx`: count, Go to page, the tick.

## How to verify
1. Start a scratch book with one small (800 px) and one large (3000 px) photo. The Photos panel shows "Too small" and "Sharp" badges.
2. Put the small photo on a page. A "Too small" badge sits on it; hover or tab to it for the explanation.
3. Open Add to cart. "Checks before you order" shows a count and each problem with Go to page buttons; "Order anyway" is the button.
4. Set a page to Full bleed with the small photo. A "Needs attention" line appears and the button stays off until the tick is ticked.
5. Press Go to page. The dialog closes and that page opens.

## Print and performance notes
Pixel sizes are read one photo at a time, and only the dialog reads the original files, so 100 large photos are never decoded together. The check runs when the dialog opens.

## Known limits
- The 150 and 100 dpi numbers are unconfirmed (see `docs/print-contract.md`).
- Badges show only in the editor shell, not the classic layout.
- A photo whose size could not be read is not checked (the block says how many).
- The page buttons are page numbers, not thumbnails.
- The mobile check was a 390 px frame of the dialog; the editor page badges were checked at desktop width only.

## Open questions
- Which dpi counts as soft for each size (print partner)?

## Changelog
- 2026-11-28: folder written as planned.
- 2026-11-28: badge, quality module, preflight module and the order dialog block built; set to shipped.
