---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/suggestions]
path: src/lib/suggestions/suggest-model.ts
updated: 2026-11-30
generated: true
---

# suggest-model.ts

- File: `src/lib/suggestions/suggest-model.ts`
- Folder: [[Lib folder suggestions]]
- Size: 143 lines

**Purpose.** Pure helpers for "Suggest something": the kinds, validation, cleaning, grouping of similar texts and the per-caller limiter.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SUGGEST_KINDS` | const |  |
| `SuggestKind` | type |  |
| `kindLabel` | const |  |
| `isKind` | const |  |
| `STATUSES` | const |  |
| `SuggestStatus` | type |  |
| `isStatus` | const |  |
| `LIMITS` | const |  |
| `SuggestInput` | interface | What the browser sends. |
| `cleanText` | function | Control characters out, line breaks and tabs to a space, runs of spaces collapsed, ends trimmed. |
| `isEmail` | const |  |
| `Validation` | type |  |
| `HONEYPOT_FIELD` | const |  |
| `validateSuggestion` | function | Checks one suggestion. |
| `browserFamily` | function | Browser family only, never the full user agent string. |
| `normaliseText` | function | Lower case, punctuation trimmed from both ends, runs of spaces collapsed. |
| `countSimilar` | function | How many suggestions share each normalised text. |
| `similarOf` | const |  |
| `WindowRule` | interface | ---- per-caller limiter, in memory: 5 an hour and 20 a day by default |
| `WindowLimiter` | interface |  |
| `DEFAULT_RULES` | const |  |
| `createWindowLimiter` | function |  |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- none

### Other modules
- [[Component admin SuggestionsPanel]]
- [[Component site SuggestDialog]]
- [[Lib suggestions admin-client]]
- [[Lib suggestions api server]]
- [[Lib suggestions client]]
- [[Lib suggestions outbox]]
- [[Lib suggestions store server]]

## Tests

- [[Test lib suggestions suggest-model]]

Back to [[Lib index]].
