---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/access.test.ts
updated: 2026-11-29
generated: true
---

# access.test.ts

- File: `src/lib/access.test.ts`
- Test cases: 10

## Subject

- [[Lib access]]

## What it checks

- ROUTE_ACCESS
- lists real routes only, each with a label
- matches the existing guards
- describeAccess
- signed out: only public pages are open
- signed in without a role: no admin
- admin can open everything
- preview mode: signed-in pages and the admin page are open, and the reason says it is preview only
- preview mode on another host than the host computer: the admin page is blocked with the plain reason
- the host computer flag changes nothing when sign-in is on
- explainWhy
- returns null when allowed
- explains each denial

Back to [[Tests map]].
