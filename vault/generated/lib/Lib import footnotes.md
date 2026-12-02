---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/import]
path: src/lib/import/footnotes.ts
updated: 2026-11-30
generated: true
---

# footnotes.ts

- File: `src/lib/import/footnotes.ts`
- Folder: [[Lib folder import]]
- Size: 115 lines

**Purpose.** Footnotes for the text book (roadmap C2).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `FN` | const |  |
| `marker` | const |  |
| `splitMarked` | function | The text in pieces: the odd pieces between two joiners are the raised numbers. |
| `refsIn` | function | Reference numbers in a piece of text, in order, each once. |
| `plainOf` | const | The text with the joiners removed: what a plain reader (a search, a copy) sees. |
| `NoteSplit` | interface |  |
| `extractNotes` | function | Takes the "[n] note" lines out of the paragraphs. |
| `markRefs` | const | "[n]" becomes a marked number when there is a note n; anything else stays as typed. |
| `noteLine` | const | A note as it is set at the foot of a page: the raised number, a space, the words. |
| `SettleInput` | interface |  |
| `Settled` | interface |  |
| `settleNotes` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib import docx]]

## Imported by

### Routes
- none

### Other modules
- [[Component book FlowedFrame]]
- [[Component book WordImportPanel]]
- [[Lib import to-book]]

## Tests

- [[Test lib import footnotes]]

Back to [[Lib index]].
