# Cart and codes

## Name and one-line job
Cart and codes: shows what the customer is buying, takes delivery and payment details, applies coupon and gift card codes, and places the order.

## Status
shipped. Works in preview mode; the signed-in path has not been run end to end in this repository.

## Owner decision
Not recorded as a dated decision. The cart and checkout were built in the Photobubble parity work (`roadmap.md`). Payment is manual bank transfer (EFT) with admin checking, as in `README.md`; online card payment is listed as "coming soon" and cannot be chosen.

## Who uses it and where
A signed-in customer (or the preview visitor when sign-in is off) on `/cart`.

## How it works
The cart lists each saved book with quantity, remove and "Save for later" (the set-aside list is kept in this browser per visitor). The summary works out the subtotal, bulk discount, coupon, delivery and gift card from the admin's price settings. The visitor picks delivery (courier or collect), gives a name, phone and address (a region from the Namibian list is required for courier), chooses EFT and may add notes. A coupon or gift card code is checked by the server routes; the answer is asked again when the amount changes. If the server cannot check a code right now the code is simply not applied and the order can still be placed. Pressing place order calls the server function `placeOrder`, which prices the order again on the server, stores the totals and writes a `[Discounts applied: ...]` line into the order notes. The "order placed" screen then shows what was taken off and what is still to pay by EFT. When no prices are set, the order is recorded with zero totals and the shop replies with a quote.

## Key files
- `src/routes/cart.tsx`: the cart and checkout page.
- `src/lib/cart.ts`: cart reading and add-to-cart.
- `src/lib/account-data.ts`: cart actions (quantity, remove) and account queries.
- `src/lib/saved-for-later.ts`: the "Save for later" list kept in the browser.
- `src/components/site/SavedForLater.tsx`: its screen.
- `src/components/site/CartCodes.tsx`: the coupon and gift card input.
- `src/lib/shop/use-cart-codes.ts`: asks the server to check codes and keeps the amounts in step.
- `src/lib/shop/check-client.ts`: the two check calls.
- `src/lib/shop/discount-note.ts`: writes and reads the `[Discounts applied: ...]` line.
- `src/components/site/OrderPlaced.tsx`: the confirmation screen.
- `src/lib/pricing/pricing-model.ts`: `cartPricing`, the order of discounts.
- `src/lib/orders.functions.ts`: `placeOrder` server function.
- `src/lib/payments/methods.ts`: payment methods and the bank details (`EFT_DETAILS`).
- `src/lib/catalog.ts`: delivery options, Namibian regions, quantity limit.
- `src/lib/dev-auth.ts`: the preview cart and preview orders kept in the browser.
- `src/components/site/AccountGate.tsx`: asks the visitor to sign in first.

## Data and API
Signed in: tables `cart_items`, `orders`, `order_items`, `profiles` in Supabase (rows limited to their owner). Preview mode: `localStorage` only. Server function `placeOrder` (needs sign-in). Routes `POST /api/shop/coupons/check` and `POST /api/shop/gift-cards/check` (20 calls a minute per caller). Order of discounts: subtotal, bulk discount, coupon on the discounted amount, delivery, gift card on the total.

## Design rules that apply
`docs/design-language.md` section 5 (inputs 44 px high with labels above, errors under the field, price text, toasts) and section 7 (touch targets, no colour alone).

## Tests
- `src/lib/shop/use-cart-codes.test.tsx`: code checking and re-checking when amounts change.
- `src/lib/shop/check-client.test.ts`: the two check calls and failures.
- `src/lib/shop/discount-note.test.ts`: writing and reading the note line.
- `src/lib/shop/order-pricing.server.test.ts`: server side order pricing and redemption.
- `src/lib/saved-for-later.test.ts`: set-aside list.
- `src/components/site/SavedForLater.test.tsx`: its screen.
- `src/lib/pricing/pricing-model.test.ts`: discount order and totals.

## How to verify
1. In preview mode add a book to the cart from the editor, then open `/cart`. Must be visible: the book with quantity, remove and save for later, and a summary.
2. With prices and a test coupon seeded (Admin, Coupons and gift cards), enter the code and press Apply. Must be visible: a "Coupon CODE" line with a minus amount and a lower total.
3. Choose courier, leave the region empty and place the order. Must be visible: a message that a region is required, nothing placed.
4. Fill everything in and place the order. Must be visible: "Order NMB-... placed", the amounts and "Still to pay by EFT".
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
None for print. The check routes are called only when a code is typed or the amount changes.

## Known limits
- Online card payment is not available; only EFT.
- The coupon use is not given back when a later step fails after it was counted (the order is undone, the coupon use stays).
- The rate limit is kept in the memory of one server process, so several instances count separately.
- Preview mode does not take coupon uses or gift card balance.
- No automated test runs `placeOrder` against a real Supabase.

## Open questions
- Which online payment provider, and when?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
