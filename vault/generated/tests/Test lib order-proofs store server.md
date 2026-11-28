---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/order-proofs/store.server.test.ts
updated: 2026-11-28
generated: true
---

# store.server.test.ts

- File: `src/lib/order-proofs/store.server.test.ts`
- Test cases: 10

## Subject

- [[Lib order-proofs store server]]

## What it checks

- stores a proof with its bytes and lists it as received
- keeps the customer's file name as a label only
- changes the status with a note and says null for an unknown id
- refuses files over the limit and orders over the proof cap
- deletes everything for one order and leaves others
- file store on disk
- keeps the files under the folder and remembers them after a restart
- D1 store without a bucket
- says unavailable instead of storing nothing
- the database refuses a status or type the table does not know
- helpers
- cleans names and notes
- chooses D1 when the binding is there and the file store otherwise

Back to [[Tests map]].
