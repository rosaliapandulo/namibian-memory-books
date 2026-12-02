---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/suggestions/client.test.ts
updated: 2026-11-30
generated: true
---

# client.test.ts

- File: `src/lib/suggestions/client.test.ts`
- Test cases: 9

## Subject

- [[Lib suggestions client]]

## What it checks

- outbox
- keeps at most 5 and survives bad stored data
- does not throw when storage is blocked
- submitSuggestion
- sends and keeps nothing on success
- keeps it in the outbox when offline or the server fails
- says so when the outbox is full
- shows the server's plain message when the form is refused
- flushOutbox
- sends waiting suggestions and keeps the ones that still fail
- drops one the server refuses for good
- does nothing with an empty outbox

Back to [[Tests map]].
