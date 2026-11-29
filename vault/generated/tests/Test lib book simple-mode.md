---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/simple-mode.test.ts
updated: 2026-11-29
generated: true
---

# simple-mode.test.ts

- File: `src/lib/book/simple-mode.test.ts`
- Test cases: 16

## Subject

- [[Lib book simple-mode]]

## What it checks

- rail grouping
- simple mode shows Photos, Text, Layouts, Cover and a More group
- the full rail lists every tool and has no More group
- every tool appears exactly once in either mode
- labels are sentence case, never upper case
- remembering simple mode
- is on by default
- remembers the choice under one key
- treats an unknown stored value as the default
- survives storage that throws
- survives no storage at all
- which rail button is lit
- maps direct tools to themselves
- the default panel is Text on a page and Cover on a cover
- ...and 6 more

Back to [[Tests map]].
