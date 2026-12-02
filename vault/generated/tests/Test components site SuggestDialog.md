---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/site/SuggestDialog.test.tsx
updated: 2026-11-30
generated: true
---

# SuggestDialog.test.tsx

- File: `src/components/site/SuggestDialog.test.tsx`
- Test cases: 10

## Subject

- [[Component site SuggestDialog]]

## What it checks

- SuggestDialog
- asks one question, shows six kinds and an optional email with one plain sentence
- sends the answer with the context it captured by itself and then says thank you
- explains a missing answer in plain words and sends nothing
- explains a wrong email and allows leaving it empty
- says plainly that it kept the suggestion when the server is down
- has a hidden honeypot that is out of the keyboard order
- closes with Escape
- SuggestButton
- opens the dialog with the context it was given
- has a target at least 44px tall in both looks
- sends only one suggestion when the button is pressed twice in the same instant

Back to [[Tests map]].
