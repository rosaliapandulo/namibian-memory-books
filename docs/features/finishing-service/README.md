# Finishing service

## Name and one-line job
Finishing service: a paid extra where the shop finishes a customer's book for them (checks the layout, fixes spacing and photo placement, tidies the text), priced by the admin.

## Status
shipped (2026-11-28). Building and verifying finished the same day.

## Owner decision
2026-11-28: customers make their books in the editor, with an optional paid "we finish it for you" (`docs/ideas/publication-capabilities.md`). The admin sets the price; no price is invented in code.

## Who uses it and where
- Customer: ticks "Finish my book for me" in the order dialog (`/create`), sees it in the cart, the confirmation, My orders and `/track`.
- Admin: sets the fee in Admin, Prices, "Finishing service"; sees a "Finishing requested" pill and a note in the order drawer.

## How it works
- One flat fee per book (not per copy). The admin enters it in Prices as "Finishing service (per book)". Empty means the service is not offered as a priced extra.
- Order dialog: with a price, a tick box with the fee and a plain description. Without a price, the text "Finishing service: ask us for a quote" with WhatsApp and email links (message already written from the contact details in `src/lib/business.ts`); nothing is added to the cart for that. When the pre-flight checks find problems, the option is introduced as "Not sure? Let us finish it for you". The pre-flight block is unchanged.
- The tick is saved with the book design (`finishingService: true`), so it travels with the cart row. It is remembered when the customer reopens the book.
- Pricing: the fee is a separate line in `cartPricing` (`finishingCents`). Decision: bulk tiers and coupons never reduce it (it is a service, not a book); a gift card can pay for it. The fee counts books that asked, not copies.
- At order time the server counts the books that asked and works the fee out again from the shared price document (`priceOrder`); the browser amount is never trusted. The order total includes it; `subtotal_cents` stays books only.
- The order notes carry a line, like discounts and tracking: `[Finishing: yes, 2 books, 50000 cents]`, or `[Finishing: yes]` when the shop had no price (a quote request). Pure helpers in `src/lib/shop/finishing-note.ts` read, build and hide it.
- If a book still carries the request but the admin has since cleared the price, the cart says "we will send you a quote" and the order records the plain request.

## Key files
- `src/lib/pricing/pricing-model.ts`: `finishingCents` setting, `FINISHING_MAX_CENTS` (N$ 10 000), `finishingFeeCents`, `cartPricing` option `finishingBooks`.
- `src/lib/pricing/price-store.ts`, `server-price-adapter.ts`: validation and sharing through the server price document (`src/lib/shop/api.server.ts` needs no change: it migrates the document).
- `src/lib/admin/price-draft.ts`, `src/components/admin/PriceSettingsPanel.tsx`: the Prices row and checks.
- `src/lib/shop/finishing-note.ts`, `finishing-quote.ts`: notes line and quote links.
- `src/lib/shop/order-pricing.server.ts`, `src/lib/orders.functions.ts`, `src/lib/dev-auth.ts`: server and preview order placing.
- `src/components/book/FinishingOption.tsx`, `OrderBookDialog.tsx`: the order dialog.
- `src/routes/cart.tsx`, `src/components/site/OrderPlaced.tsx`, `src/routes/orders.tsx`, `src/routes/track.tsx`, `src/lib/order-proofs/order-lookup.server.ts`, `src/components/admin/OrderDrawer.tsx`, `src/lib/notifications/templates.ts`: where it is shown.

## Data and API
No database column (the schema is managed elsewhere). The price document gains one optional field, `finishingCents`, validated as a whole number from 0 to 1 000 000 cents on every read and on the admin save. The request lives in the order notes line and in the book design JSON.

## Design rules that apply
`docs/design-language.md` section 5 (price tags: nothing shown until the admin has set the price). Dune Paper look, 44 px touch targets, no em dashes.

## Tests
Run one file at a time:
- `src/lib/pricing/pricing-model.test.ts` (fee per book, not discounted, hidden without price)
- `src/lib/pricing/price-store.test.ts`, `server-price-adapter.test.ts`, `src/lib/shop/api.server.test.ts` (validation, sharing)
- `src/lib/shop/order-pricing.server.test.ts` (server recomputes, quote case)
- `src/lib/shop/finishing-note.test.ts`, `finishing-quote.test.ts`
- `src/lib/admin/price-draft.test.ts`, `src/components/admin/PriceSettingsPanel.test.tsx`
- `src/components/book/finishing-option.test.tsx`, `src/routes/track-finishing.test.tsx`
- `src/lib/notifications/notifications.test.ts`, `src/lib/order-proofs/preview-orders.test.ts`

## How to verify
1. With no finishing price, open the order dialog: "Finishing service: ask us for a quote" with WhatsApp and email links, no tick box.
2. In Admin, Prices, enter an amount under "Finishing service" and save. The dialog shows "Finish my book for me" with "per book".
3. Tick it, order (preview mode). The cart shows the book note and a "Finishing service" line; the total includes it.
4. The confirmation, My orders, `/track` ("Finishing service: yes") and the admin order drawer ("Finishing requested" pill, fee line) all show it.
5. Clean up with `node tools/ui-audit/preview-data.mjs clean-all`, delete IndexedDB `nmb-settings`, reload.
Verified in the browser on 2026-11-28 at 1280 wide (scale 0.6 screenshots) and once at 390 for the quote case.

## Print and performance notes
None. The service does not change the print file.

## Known limits
- The customer cannot untick it in the cart; they reopen the book and order again, or remove the book.
- The request is one choice per book design, so a book re-ordered later keeps the tick until it is unticked.
- Turnaround time, how the designer receives the book and what happens when the customer disagrees are not defined; the shop contacts the customer to confirm.
- The fee is not shown on the admin orders table, only in the drawer.
- The quote request is a prepared WhatsApp or email message, not a record in the shop.

## Not doing
- Per page or per size finishing prices (one flat fee only).
- Discounting the fee with bulk tiers or coupons.
- Export of pages to a designer (waits for the PDF work, see print-contract-and-pdf).

## Open questions
- What does the service include, and how long does it take? (Wording in the dialog is a first draft.)

## Changelog
- 2026-11-28: folder written as planned.
- 2026-11-28: built and shipped: price, admin row, order dialog, notes line, cart, confirmation, My orders, tracking, admin drawer, email.
