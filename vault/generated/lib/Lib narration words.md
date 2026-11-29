---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/narration]
path: src/lib/narration/words.ts
updated: 2026-11-29
generated: true
---

# words.ts

- File: `src/lib/narration/words.ts`
- Folder: [[Lib folder narration]]
- Size: 51 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PageWord` | type | A word of the page's story and where the flow engine drew it. |
| `readableFrames` | function | Readable frames of one page: text items with a children's style preset, in page order. |
| `pageStory` | const | The page's story as plain text (the words as typed). |
| `wordsOf` | const | The words of a piece of text, split on spaces. |
| `pageWords` | function | The words of the page as drawn: taken from the flow lines so each word knows its line and place in it. |
| `pageLines` | function | The text of each drawn line of each readable frame on the page, so a highlighter can find the frame in the page it is drawn in. |

## Imports

### Components
- none

### Lib modules
- [[Lib typography book-flow]]
- [[Lib typography kids-styles]]
- [[Lib book studio]]

## Imported by

### Routes
- none

### Other modules
- [[Component book NarrationSection]]
- [[Component book ReadToMe]]
- [[Lib narration highlight]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
