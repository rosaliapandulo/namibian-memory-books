---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/typography]
path: src/lib/typography/hyphenate.ts
updated: 2026-11-29
generated: true
---

# hyphenate.ts

- File: `src/lib/typography/hyphenate.ts`
- Folder: [[Lib folder typography]]
- Size: 77 lines

**Purpose.** Hyphenation for English, Afrikaans and German, with hyphenopoly.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `TEXT_LANGUAGES` | const |  |
| `TextLanguage` | type |  |
| `DEFAULT_LANGUAGE` | const |  |
| `LANGUAGE_NAMES` | const |  |
| `isTextLanguage` | const |  |
| `HTML_LANG` | const | Language tag for the lang attribute and CSS hyphenation. |
| `SOFT_HYPHEN` | const |  |
| `Hyphenator` | type |  |
| `PatternLoader` | type | Reads a pattern file; the browser fetches it, tests read it from disk. |
| `onHyphenatorReady` | const |  |
| `loadHyphenator` | function | Loads a language once. |
| `hyphenatorFor` | const | The hyphenator, if it has already loaded. |
| `hyphenate` | function | Soft hyphens in `text`, or the text unchanged when the language has not loaded (or failed to). |
| `resetHyphenators` | function | Test helper: forget loaded languages. |

## Imports

### Components
- none

### Lib modules
- none

Packages: `hyphenopoly`

## Imported by

### Routes
- none

### Other modules
- [[Component book FlowedFrame]]
- [[Component book MagazineSection]]
- [[Component book SpreadEditor]]
- [[Component book StudioBook]]
- [[Component book WordImportPanel]]
- [[Component book useBookFlow]]
- [[Lib book studio]]
- [[Lib import to-book]]
- [[Lib typography smart]]

## Tests

- [[Test lib typography hyphenate]]

Back to [[Lib index]].
