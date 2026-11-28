---
type: lib-folder
area: lib
status: generated
tags: [area/lib, folder]
path: src/lib/typography/
updated: 2026-11-28
generated: true
---

# Lib folder: typography

- Folder: `src/lib/typography/`

| Module | Purpose | Used by | Tests |
| --- | --- | --- | --- |
| [[Lib typography book-flow]] | Flow for a whole book: finds every magazine text frame (on pages and on spreads), follows the "continues in" links, and pours each story into its chain. | 7 | 1 |
| [[Lib typography canvas-measure]] | The browser's letter measurer for the flow engine: a canvas, the real font, at a fixed reference size, so the result does not depend on the screen, the zoom or the print scale. | 2 | 0 |
| [[Lib typography flow]] | Text flow: pours one story into a chain of frames. | 3 | 1 |
| [[Lib typography frame-ops]] | Small pure helpers the Magazine panel uses to make and change text frames. | 2 | 1 |
| [[Lib typography hyphenate]] | Hyphenation for English, Afrikaans and German, with hyphenopoly. | 9 | 1 |
| [[Lib typography hyphenopoly d]] |  | 0 | 0 |
| [[Lib typography smart]] | Typographic quotes, dashes and ellipsis for NEW text typed into a magazine frame. | 2 | 1 |
| [[Lib typography styles]] | Exports STYLE_IDS, StyleId, TextStyle, TEXT_STYLES, ... | 4 | 1 |

## Tests in this folder

- [[Test lib typography book-flow]]
- [[Test lib typography flow]]
- [[Test lib typography frame-ops]]
- [[Test lib typography hyphenate]]
- [[Test lib typography smart]]
- [[Test lib typography styles]]

Back to [[Lib index]].
