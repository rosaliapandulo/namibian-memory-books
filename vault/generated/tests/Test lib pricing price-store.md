---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/pricing/price-store.test.ts
updated: 2026-11-28
generated: true
---

# price-store.test.ts

- File: `src/lib/pricing/price-store.test.ts`
- Test cases: 10

## Subject

- [[Lib pricing price-store]]

## What it checks

- price settings migration
- falls back to no prices for missing or damaged data
- keeps valid entries and drops invalid ones
- price store
- starts empty, loads what was saved, and tells subscribers about changes
- keeps working in memory when the browser refuses to store it
- finishing price migration
- keeps a whole, non-negative amount within the limit
- drops anything else, which means the service is not offered
- price store load status
- starts loading, becomes ready after a good read, and keeps the saved prices
- a failed first read is 'failed', not 'ready with no prices', and a retry can recover
- a later failed background read keeps the prices already loaded
- passes the allowEmpty flag from an update to the adapter write

Back to [[Tests map]].
