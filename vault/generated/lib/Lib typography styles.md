---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/typography]
path: src/lib/typography/styles.ts
updated: 2026-11-30
generated: true
---

# styles.ts

- File: `src/lib/typography/styles.ts`
- Folder: [[Lib folder typography]]
- Size: 90 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `STYLE_IDS` | const |  |
| `StyleId` | type |  |
| `AnyStyleId` | type | Any style a text frame can use: the magazine presets and the children's presets (kids-styles.ts). |
| `TextStyle` | interface |  |
| `TEXT_STYLES` | const |  |
| `DEFAULT_STYLE` | const |  |
| `getTextStyle` | const |  |
| `fontOfStyle` | const | The registry entry of a style's font. |
| `cssFamilyOfStyle` | const | CSS font-family value for a style: the registry family, then its fallback stack. |
| `COLUMN_CHOICES` | const |  |
| `ColumnCount` | type |  |
| `TextFrame` | interface | What makes a text item a magazine text frame. |
| `DEFAULT_GAP` | const |  |
| `newTextFrame` | const |  |
| `minCqwForTrim` | const | Smallest size, in cqw, that stays readable in print on a trim of this width (mm). |

## Imports

### Components
- none

### Lib modules
- [[Lib book fonts]]
- [[Lib typography kids-styles]]
- [[Lib typography book-styles]]
- [[Lib book text-panel]]

## Imported by

### Routes
- none

### Other modules
- [[Component book KidsSection]]
- [[Component book MagazineSection]]
- [[Lib book studio]]
- [[Lib print issues]]
- [[Lib typography book-flow]]
- [[Lib typography book-styles]]
- [[Lib typography frame-ops]]
- [[Lib typography kids-ops]]
- [[Lib typography kids-styles]]

## Tests

- [[Test components book narration-ui]]
- [[Test lib typography styles]]

Back to [[Lib index]].
