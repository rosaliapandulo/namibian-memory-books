---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/root]
path: src/lib/shop.ts
updated: 2026-11-30
generated: true
---

# shop.ts

- File: `src/lib/shop.ts`
- Folder: [[Lib index]]
- Size: 185 lines

**Purpose.** Storefront product list: the shop grid, product pages and home-page popular books.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `FinishId` | type |  |
| `FINISHES` | const |  |
| `defaultProductChoice` | function | The size and finish a product page starts on: the first size the editor can order, and Matte. |
| `ShopProduct` | interface |  |
| `SHOP_PRODUCTS` | const |  |
| `SHOP_CATEGORIES` | const | Shop categories shown as tiles. |
| `getShopProduct` | function |  |
| `POPULAR_BOOKS` | const |  |
| `PRODUCT_CHOICE_KEY` | const | localStorage key: what the customer picked on a product page, for the order step to pre-select. |

## Imports

### Components
- none

### Lib modules
- [[Lib site-images]]
- [[Lib catalog]]
- [[Lib book trims]]

### Other files
- `src/assets/covers-stack.jpg`

## Imported by

### Routes
- [[Route create]]
- [[Route index]]
- [[Route product slug]]
- [[Route shop]]
- [[Route themes]]

### Other modules
- [[Component book OrderBookDialog]]
- [[Component site ShopBits]]
- [[Lib order-choice]]

## Tests

- [[Test lib book visual-build]]
- [[Test lib shop-choice]]
- [[Test lib shop-copy]]

Back to [[Lib index]].
