---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/typography/book-flow.test.ts
updated: 2026-11-29
generated: true
---

# book-flow.test.ts

- File: `src/lib/typography/book-flow.test.ts`
- Test cases: 11

## Subject

- [[Lib typography book-flow]]

## What it checks

- buildBookFlow
- pours the story of a frame into the frame it continues in, on the next page
- flags overflow on the last frame of the chain only
- flags overflow on a frame that is linked to nothing
- follows a frame that runs across the fold (a spread frame, 0 to 200 wide)
- uses the preset size unless the item sets its own
- applies the hyphenator to body frames and leaves headlines alone
- cuts a loop of links and gives every frame a place
- ignores a link to a frame that no longer exists
- lists only text items that are frames
- linkTargets
- offers frames on the same page, the other page of the pair and the spread, never itself or another pair
- does not offer a frame that already feeds another, or one that leads back

Back to [[Tests map]].
