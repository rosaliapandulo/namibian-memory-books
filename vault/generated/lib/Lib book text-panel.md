---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/text-panel.ts
updated: 2026-11-29
generated: true
---

# text-panel.ts

- File: `src/lib/book/text-panel.ts`
- Folder: [[Lib folder book]]
- Size: 67 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `TextPanel` | interface | A rounded colour panel behind a children's text frame. |
| `PANEL_PAD_CQW` | const | How far the panel reaches past the text box on every side, in cqw. |
| `PANEL_OPACITY` | const |  |
| `PANEL_RADIUS` | const |  |
| `PANEL_MIN_CONTRAST` | const | WCAG AA for normal text. |
| `newTextPanel` | const |  |
| `sanitisePanel` | function | The panel as stored data, repaired: a bad colour drops the panel, a bad opacity or radius is clamped. |
| `panelCss` | function | The CSS value the renderer paints the panel with (a swatch becomes its CSS variable), blended with the page by `opacity`. |
| `panelBackdrop` | const | The panel colour as a value luminance can be worked out from. |
| `panelContrast` | function | Contrast of the item colour on the panel (1 when either cannot be read). |
| `panelTextColour` | function | The text colour to draw on a panel: the chosen one when it reads well (4.5 : 1), otherwise ink or ivory, whichever is clearer. |

## Imports

### Components
- none

### Lib modules
- [[Lib book readable-colour]]
- [[Lib book studio]]

## Imported by

### Routes
- none

### Other modules
- [[Component book KidsSection]]
- [[Component book StudioBook]]
- [[Component book TextBackdrop]]
- [[Lib book template-data]]
- [[Lib typography kids-ops]]
- [[Lib typography styles]]

## Tests

- [[Test lib book text-panel]]

Back to [[Lib index]].
