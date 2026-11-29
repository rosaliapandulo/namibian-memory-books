---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/prefs/prefs.test.ts
updated: 2026-11-29
generated: true
---

# prefs.test.ts

- File: `src/lib/prefs/prefs.test.ts`
- Test cases: 18

## Subject

- [[Lib prefs prefs]]

## What it checks

- parsePrefs
- returns safe defaults for missing, null or non-object data
- keeps valid values and replaces invalid ones field by field
- accepts every allowed text size
- reads files from a newer version without crashing and keeps what it understands
- keeps the reserved fields tidy and drops junk in them
- does not pollute prototypes
- serialisePrefs
- stays under 4 KB even with huge reserved fields
- store
- defaults when storage is empty
- writes under nmb-prefs-v1 and reads it back
- migrates the old nmb-theme key so nobody loses their choice
- prefers the new key over the old one
- ...and 7 more

Back to [[Tests map]].
