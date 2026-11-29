---
type: lib-folder
area: lib
status: generated
tags: [area/lib, folder]
path: src/lib/typography/
updated: 2026-11-29
generated: true
---

# Lib folder: typography

- Folder: `src/lib/typography/`

| Module | Purpose | Used by | Tests |
| --- | --- | --- | --- |
| [[Lib typography book-flow]] | Flow for a whole book: finds every magazine text frame (on pages and on spreads), follows the "continues in" links, and pours each story into its chain. | 11 | 1 |
| [[Lib typography book-styles]] | Exports BOOK_STYLE_IDS, BookStyleId, BOOK_STYLES, isBookStyleId, ... | 4 | 1 |
| [[Lib typography canvas-measure]] | The browser's letter measurer for the flow engine: a canvas, the real font, at a fixed reference size, so the result does not depend on the screen, the zoom or the print scale. | 3 | 0 |
| [[Lib typography flow]] | Text flow: pours one story into a chain of frames. | 4 | 1 |
| [[Lib typography frame-ops]] | Small pure helpers the Magazine panel uses to make and change text frames. | 1 | 1 |
| [[Lib typography hyphenate]] | Hyphenation for English, Afrikaans and German, with hyphenopoly. | 9 | 1 |
| [[Lib typography hyphenopoly d]] |  | 0 | 0 |
| [[Lib typography kids-ops]] | Small pure helpers the Children section of the Text panel uses to make and change children's text: a story text frame, text on a colour panel and speech bubbles. | 1 | 2 |
| [[Lib typography kids-styles]] | Exports KIDS_STYLE_IDS, KidsStyleId, KIDS_STYLES, isKidsStyleId | 4 | 2 |
| [[Lib typography smart]] | Typographic quotes, dashes and ellipsis for NEW text typed into a magazine frame. | 2 | 1 |
| [[Lib typography styles]] | Exports STYLE_IDS, StyleId, AnyStyleId, TextStyle, ... | 9 | 2 |

## Tests in this folder

- [[Test lib typography book-flow]]
- [[Test lib typography book-styles]]
- [[Test lib typography flow]]
- [[Test lib typography frame-ops]]
- [[Test lib typography hyphenate]]
- [[Test lib typography kids-styles]]
- [[Test lib typography smart]]
- [[Test lib typography styles]]

Back to [[Lib index]].
