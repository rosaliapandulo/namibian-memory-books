---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/root]
path: src/lib/catalog.ts
updated: 2026-11-29
generated: true
---

# catalog.ts

- File: `src/lib/catalog.ts`
- Folder: [[Lib index]]
- Size: 231 lines

**Purpose.** Product catalogue and pricing.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SizeId` | type |  |
| `CoverId` | type |  |
| `DeliveryId` | type |  |
| `BookSize` | interface |  |
| `CoverType` | interface |  |
| `MIN_PAGES` | const | Photo book page counts. |
| `MAX_PAGES` | const |  |
| `PAGE_STEP` | const |  |
| `PAGE_OPTIONS` | const |  |
| `SIZES` | const |  |
| `COVERS` | const |  |
| `DELIVERY_OPTIONS` | const |  |
| `NAMIBIA_REGIONS` | const |  |
| `MAX_QUANTITY` | const |  |
| `getSize` | function |  |
| `getCover` | function |  |
| `getDelivery` | function |  |
| `printedPagesFor` | function | Printed page count for a design with `interiorPages` pages: rounded up to the next allowed step (unused pages print blank). |
| `isValidPageCount` | function |  |
| `printedPagesForDesign` | function | Printed page count for a design with this size and kind (the kind falls back to what the size allows). |
| `bookPriceCents` | function | Price of a single book in NAD cents. |
| `startingPriceCents` | function |  |
| `PricedLine` | interface |  |
| `orderTotals` | function |  |
| `formatNAD` | function |  |
| `PRICES_CONFIRMED` | const | Prices below are placeholders until the business confirms them; never show them as real. |
| `SHOW_TEST_PRICES` | const | While real prices are unconfirmed, the placeholders can be shown as clearly labelled test prices so the whole order flow can be tried. |
| `PRICES_SHOWN` | const | True when any price (real or test) is shown. |
| `IS_TEST_PRICING` | const |  |
| `TEST_PRICE_NOTE` | const |  |
| `PRICE_PENDING` | const |  |
| `priceLabel` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib book trims]]

## Imported by

### Routes
- [[Route books]]
- [[Route cart]]
- [[Route delivery]]
- [[Route faq]]
- [[Route orders]]
- [[Route pricing]]
- [[Route product slug]]

### Other modules
- [[Component admin OrderDrawer]]
- [[Component admin OrdersPanel]]
- [[Component admin PriceSettingsPanel]]
- [[Component book OrderBookDialog]]
- [[Component site SavedForLater]]
- [[Component site ShopBits]]
- [[Lib admin price-draft]]
- [[Lib book cloud-save]]
- [[Lib launch-readiness]]
- [[Lib notifications templates]]
- [[Lib order-choice]]
- [[Lib orders functions]]
- [[Lib pricing price-display]]
- [[Lib pricing pricing-model]]
- [[Lib shop]]
- [[Lib size-outline]]

## Tests

- [[Test lib book visual-build]]
- [[Test lib branding-pricing]]
- [[Test lib catalog-trims]]
- [[Test lib print print-contract]]
- [[Test lib shop-choice]]
- [[Test lib shop-copy]]

Back to [[Lib index]].
