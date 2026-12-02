---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/typography/styles.test.ts
updated: 2026-11-30
generated: true
---

# styles.test.ts

- File: `src/lib/typography/styles.test.ts`
- Test cases: 6

## Subject

- [[Lib typography styles]]

## What it checks

- magazine text styles
- has one preset for every style the panel offers
- uses only fonts from the registry, in a weight and style the family offers
- keeps every size at or above the print contract minimum at the smallest trim
- is set in plain, sane numbers
- falls back to body text for an unknown id
- makes the body text justified and the masthead the biggest style

Back to [[Tests map]].
