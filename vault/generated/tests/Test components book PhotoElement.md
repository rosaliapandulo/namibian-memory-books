---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/PhotoElement.test.tsx
updated: 2026-11-30
generated: true
---

# PhotoElement.test.tsx

- File: `src/components/book/PhotoElement.test.tsx`
- Test cases: 12

## Subject

- [[Component book PhotoElement]]

## What it checks

- one finger on a selected photo
- moves the frame and saves one change when the finger lifts
- a tap on a photo that is not selected only selects it
- pointercancel throws the move away instead of saving it
- two fingers on a selected photo (pinch)
- spreading the fingers zooms the crop and saves one change when both lift
- pinching in never goes below 1 and spreading never goes above 3
- lifting one finger does not make the other one drag the photo
- pinch works while the crop tool is open, and cancel on both fingers saves nothing
- a second finger set down while moving keeps the frame move as it was
- handles
- are real buttons with names a screen reader can read
- styles give every handle a 44 px touch area on screens under 1024 px or touch screens
- the pale copy left behind while dragging
- ...and 2 more

Back to [[Tests map]].
