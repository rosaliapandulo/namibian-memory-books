---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/bubble-geometry.ts
updated: 2026-11-30
generated: true
---

# bubble-geometry.ts

- File: `src/lib/book/bubble-geometry.ts`
- Folder: [[Lib folder book]]
- Size: 107 lines

**Purpose.** Speech and thought bubbles, drawn in code.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `BUBBLE_SHAPES` | const | Speech and thought bubbles, drawn in code. |
| `BubbleShape` | type |  |
| `BUBBLE_TAILS` | const |  |
| `BubbleTail` | type |  |
| `BubbleSpec` | interface |  |
| `BUBBLE_NAMES` | const |  |
| `BUBBLE_AREA` | const | The drawing area around the text box, as percent of the box: the bubble reaches past the words on every side, and the tail hangs below. |
| `BODY_BOTTOM` | const | Bottom of the body on the 100 x 100 canvas (the rest is the tail). |
| `BubbleArt` | interface |  |
| `bubbleArt` | const |  |
| `bubblePoints` | function | Every plain coordinate the art uses (the arc flags and radii are not coordinates, so only the points are listed). |
| `isBubbleShape` | const |  |
| `isBubbleTail` | const |  |
| `sanitiseBubble` | function | The bubble as stored data, repaired. |
| `flipTail` | const | The same bubble with the tail on the other side. |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- none

### Other modules
- [[Component book KidsSection]]
- [[Component book TextBackdrop]]
- [[Lib book studio]]
- [[Lib book template-data]]
- [[Lib typography kids-ops]]

## Tests

- [[Test lib book bubble-geometry]]

Back to [[Lib index]].
