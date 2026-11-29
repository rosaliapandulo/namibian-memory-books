---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/typography]
path: src/lib/typography/kids-ops.ts
updated: 2026-11-29
generated: true
---

# kids-ops.ts

- File: `src/lib/typography/kids-ops.ts`
- Folder: [[Lib folder typography]]
- Size: 67 lines

**Purpose.** Small pure helpers the Children section of the Text panel uses to make and change children's text: a story text frame, text on a colour panel and speech bubbles.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `kidsFrameDefaults` | function | The fields for `newCoverItem("text", ...)` that make a new children's text item of this style. |
| `panelFrameDefaults` | function | Story text on a rounded colour panel. |
| `bubbleDefaults` | function | A new speech, thought or shout bubble with words inside. |
| `bubbleTextColour` | const | The words colour that reads on a bubble's fill. |
| `kidsPresetPatch` | function | Another style for a children's item: size, alignment and a stored look are reset to the style; panel and bubble stay. |
| `panelPatch` | function | Put a panel on a text frame (or take it off with undefined); the words colour is kept readable. |
| `bubblePatch` | const |  |
| `flipBubbleTail` | const |  |

## Imports

### Components
- none

### Lib modules
- [[Lib book bubble-geometry]]
- [[Lib book text-panel]]
- [[Lib book studio]]
- [[Lib typography kids-styles]]
- [[Lib typography styles]]

## Imported by

### Routes
- none

### Other modules
- [[Component book KidsSection]]

## Tests

- [[Test components book kids-text-render]]
- [[Test lib print kids-text-size]]

Back to [[Lib index]].
