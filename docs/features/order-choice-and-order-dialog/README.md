# Order choice and order dialog

## Name and one-line job
Order choice and order dialog: decides the size, cover, finish and copies for an order, and saves the finished book to the account and the cart.

## Status
shipped. The signed-in path (real account save) has not been run end to end in this repository; the preview mode path is what is exercised.

## Owner decision
Not recorded as a dated decision. Built as the editor "Order" step (`roadmap.md`: "choose square size, cover and page count, upload photos to the account, add to cart").

## Who uses it and where
A customer pressing the order button in the editor (`/create`). The size and finish arrive from the product page or theme picker.

## How it works
`resolveChoice` picks each value in this order of trust: the address, then the choice stored by the product page, then defaults (square 20 cm, hardcover, matte). A value that is not a known, orderable id is ignored and listed as missing, so the dialog opens the options only when something needs fixing. The dialog shows the price (if prices are set), a note when the printed book will have blank pages (printed counts go up in steps of 10 from 20) with a button to add empty pages, and the quantity. On confirm, in preview mode the book goes into a cart kept in this browser; when signed in, `saveDesignToAccount` writes a project row, image rows and private photo files, then adds the book to the cart.

## Key files
- `src/lib/order-choice.ts`: choice rules and defaults.
- `src/components/book/OrderBookDialog.tsx`: the dialog.
- `src/lib/book/cloud-save.ts`: `saveDesignToAccount`, retry with growing pauses, printed page count, blank page note, which sizes the editor can order.
- `src/lib/cart.ts`: `useAddToCart` and `useCart`.
- `src/lib/dev-auth.ts`: the preview mode cart kept in the browser.
- `src/lib/shop.ts`: finishes and the stored choice key.

## Data and API
Browser: `localStorage` `nmb-product-choice` (read), preview cart in `localStorage`. Signed in: tables `projects`, `project_images`, `cart_items` and the private `photos` storage bucket through Supabase (policies limit each customer to their own rows). No new routes.

## Design rules that apply
`docs/design-language.md` section 5 (dialogs: focus moves in and returns, 16 px radius is the proposal; the code uses the shared dialog component) and section 7 (touch size).

## Tests
- `src/lib/order-choice.test.ts`: order of trust, unknown ids, defaults.
- `src/lib/shop-choice.test.ts`: default product choice.
- `src/lib/book/cloud-save.test.ts`: retry, page counts, blank note.
- `src/components/book/book-studio-shell.test.tsx`: the editor shell that opens the dialog.

## How to verify
1. From a product page choose Matte and the 30 cm square, start a book, open the editor and press the order button. Must be visible: the dialog already on 30 cm and Matte, with the other options collapsed.
2. With fewer designed pages than the printed count, must be visible: a note about blank pages and an "Add N pages" button.
3. Confirm in preview mode. Must be visible: a "saved in this browser only" message and the book in the cart.
4. Signed-in run (needs a real test account): the book appears in My books and the cart, and photos are uploaded.
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Uploading photos to the account is the slow step on weak connections; each photo retries up to three times. The editor has no early warning for photos that are too small (see preflight-warnings).

## Known limits
- Only square sizes can be ordered from the editor.
- Photos are first checked for problems (HEIC, corrupt, very large) at this step, after the book is designed (tech-debt item TD-012 in `docs/tech-debt-audit.md`; check whether it is still open).
- The signed-in save path has no automated end to end test.

## Open questions
- Should upload problems be found earlier, when photos are added?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
