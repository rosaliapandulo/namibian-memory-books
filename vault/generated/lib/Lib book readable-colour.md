---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/readable-colour.ts
updated: 2026-11-30
generated: true
---

# readable-colour.ts

- File: `src/lib/book/readable-colour.ts`
- Folder: [[Lib folder book]]
- Size: 107 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `STUDIO_COLOUR_VALUES` | const | The named studio colours as written in src/styles.css, so luminance can be computed without a browser. |
| `STUDIO_PAPER` | const | Page paper and the two text colours a new text box can take ("paper" is the ivory swatch, "ink" the dark one). |
| `STUDIO_DARK` | const |  |
| `parseColour` | function | Reads #rgb, #rrggbb, rgb(...) and oklch(...). |
| `relativeLuminance` | function | WCAG relative luminance, 0 (black) to 1 (white). |
| `contrastRatio` | function | WCAG contrast ratio, 1 to 21. |
| `readableItemColour` | function | The text colour for a new text box sitting on this background: "ivory" on dark, "ink" on light. |
| `coverBackgroundColour` | function | The colour a cover is painted with. |
| `isSafeCssColour` | const |  |
| `resolvePageBackground` | function | The CSS colour for a page background: a studio swatch name (as a CSS variable), a palette role (paper, ink, accent, cover) or a hex / oklch / rgb / hsl colour. |
| `pageBackgroundColour` | function | The colour an interior page is painted with, as a value luminance can be computed from: its own background, else the design's paper. |
| `newTextColourFor` | function | Default colour for a text box just added to the cover ("front" or "back") or to an interior page. |

## Imports

### Components
- none

### Lib modules
- [[Lib book types]]
- [[Lib book studio]]

## Imported by

### Routes
- none

### Other modules
- [[Component book BookStudio]]
- [[Component book KidsSection]]
- [[Component book StudioBook]]
- [[Component book TextBackdrop]]
- [[Lib book page-extras]]
- [[Lib book text-panel]]

## Tests

- [[Test lib book readable-colour]]

Back to [[Lib index]].
