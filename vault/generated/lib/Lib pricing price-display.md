---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/pricing]
path: src/lib/pricing/price-display.ts
updated: 2026-11-29
generated: true
---

# price-display.ts

- File: `src/lib/pricing/price-display.ts`
- Folder: [[Lib folder pricing]]
- Size: 53 lines

**Purpose.** Turns price settings into the text the shop shows.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `moneyLabel` | const |  |
| `centsToRandInput` | function | "450" or "12.50" for a rand input box; empty when unset. |
| `randInputToCents` | function | Rand text to cents; undefined for empty, non-numeric or negative input. |
| `testPriceSettings` | function | The old placeholder prices from the catalogue, for trying the shop out. |
| `bookPriceLabel` | function |  |
| `deliveryPriceLabel` | function |  |
| `coverSurchargeLabel` | function |  |
| `startingPriceLabel` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib catalog]]
- [[Lib pricing pricing-model]]
- [[Lib book trims]]

## Imported by

### Routes
- [[Route cart]]
- [[Route delivery]]
- [[Route orders]]
- [[Route pricing]]
- [[Route product slug]]
- [[Route track]]

### Other modules
- [[Component admin CouponsPanel]]
- [[Component admin PriceSettingsPanel]]
- [[Component book FinishingOption]]
- [[Component book OrderBookDialog]]
- [[Component site CartCodes]]
- [[Component site OrderPlaced]]
- [[Component site SavedForLater]]
- [[Component site ShopBits]]
- [[Lib admin coupon-check]]
- [[Lib admin price-draft]]

## Tests

- [[Test lib pricing price-display]]
- [[Test lib pricing pricing-trims]]

Back to [[Lib index]].
