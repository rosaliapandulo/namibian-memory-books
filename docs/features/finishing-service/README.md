# Finishing service

## Name and one-line job
Finishing service: a paid extra where the shop finishes a customer's book for them, priced by the admin like any other product.

## Status
planned.

## Owner decision
2026-11-28: the owner decided that customers make their books in the editor, with an optional paid "we finish it for you" (`docs/ideas/publication-capabilities.md`). The ideas note still lists "is it priced by the admin like any other product?" as a question; the build request for this folder states that the admin prices it.

## Who uses it and where
Customers choose it when ordering; the owner or a designer does the work; the admin sets the price and sees the request on the order.

## How it works
Planned: the customer ticks the finishing service in the order dialog and may leave a note. The price comes from the admin's price settings, so no price shows until the admin enters one. The order carries the request. A designer can finish difficult books outside the editor, so pages can be exported as PDF or SVG, for example to finish in Affinity or Scribus. Details of the export depend on the PDF work (see print-contract-and-pdf).

## Key files
Existing files this work will change:
- `src/lib/pricing/pricing-model.ts`: price settings and cart pricing (a new price line is needed).
- `src/components/admin/PriceSettingsPanel.tsx`: where the admin enters it.
- `src/components/book/OrderBookDialog.tsx`: where the customer chooses it.
- `src/lib/orders.functions.ts`: stores the request with the order.
- `src/lib/shop/order-pricing.server.ts`: server side pricing.
- `src/components/admin/OrderDrawer.tsx`: shows the request to the admin.
New files are not named yet (to be created).

## Data and API
The orders table has no column for it and the database schema is managed by Lovable, so the first version would carry the request in the order notes (as discounts are today) or ask Lovable for a column. The price document gains one field.

## Design rules that apply
`docs/design-language.md` section 5 (price tags: nothing shown until the admin has set the price).

## Tests
To be created first: price model with and without the service, server order pricing includes it, hidden until priced.

## How to verify
Acceptance checks (to run when built):
1. With no finishing price set, open the order dialog. Must be visible: no finishing option.
2. Set a finishing price in Admin, Prices. Must be visible: the option with its price in the order dialog.
3. Order with it. Must be visible: the total includes it and the admin sees "finishing requested" on the order.
4. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
None until the export exists.

## Known limits
- Nothing built. Turnaround time, what "finished" includes and how the designer receives the book are not defined.

## Open questions
- What does the service include, and how long does it take?
- Export format for the designer (PDF, SVG or both)?

## Changelog
- 2026-11-28: folder written as planned.
