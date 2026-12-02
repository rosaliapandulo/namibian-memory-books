---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/typography/hyphenate.test.ts
updated: 2026-11-30
generated: true
---

# hyphenate.test.ts

- File: `src/lib/typography/hyphenate.test.ts`
- Test cases: 6

## Subject

- [[Lib typography hyphenate]]

## What it checks

- hyphenate
- returns the text unchanged until a language has loaded
- puts soft hyphens into English words
- puts soft hyphens into German compound words
- puts soft hyphens into Afrikaans words
- leaves short words alone and does not double up soft hyphens
- falls back to no hyphenation when the pattern file cannot be loaded

Back to [[Tests map]].
