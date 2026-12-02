---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/suggestions/suggest-model.test.ts
updated: 2026-11-30
generated: true
---

# suggest-model.test.ts

- File: `src/lib/suggestions/suggest-model.test.ts`
- Test cases: 13

## Subject

- [[Lib suggestions suggest-model]]

## What it checks

- cleanText
- strips control characters, turns line breaks into spaces and trims
- returns an empty string for anything that is not text
- validateSuggestion
- accepts a plain suggestion and defaults the kind
- needs 3 to 500 characters
- rejects an unknown kind and a bad email, accepts an empty email
- treats a filled honeypot as a bot
- never trusts the other fields: page must be a path, long values are cut, non-text is dropped
- copes with a body that is not an object
- browserFamily
- names the browser only
- normaliseText and countSimilar
- lower-cases, trims punctuation and collapses spaces
- ...and 4 more

Back to [[Tests map]].
