---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/suggestions/store.server.test.ts
updated: 2026-11-28
generated: true
---

# store.server.test.ts

- File: `src/lib/suggestions/store.server.test.ts`
- Test cases: 8

## Subject

- [[Lib suggestions store server]]

## What it checks

- suggestion store contract: ${name}
- adds a suggestion with status new and an empty note
- lists newest first
- filters by status and kind
- updates the status and the note, and says when the id is unknown
- stores hostile text as plain data
- file store on disk
- keeps suggestions between two store objects
- starts empty when the file is missing
- createRuntimeSuggestionStore
- uses D1 when the binding exists, the file store otherwise

Back to [[Tests map]].
