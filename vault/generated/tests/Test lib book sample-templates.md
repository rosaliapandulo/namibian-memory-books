---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/sample-templates.test.ts
updated: 2026-11-28
generated: true
---

# sample-templates.test.ts

- File: `src/lib/book/sample-templates.test.ts`
- Test cases: 10

## Subject

- [[Lib book design-templates]]
- [[Lib book sample-images]]
- [[Lib book sample-book-registry]]
- [[Lib book studio]]
- [[Lib book template-data]]
- [[Component site sample-design]]

## What it checks

- sample magazine templates
- registers every sample book as a design template with its stored pages, except the website sample
- the Namibia magazine is a website sample: it is not in the gallery, but its old id still finds its pictures
- points at sample pictures by URL (ids s1..sN) that exist, never embedded data, and says AI-generated
- is a clean design: valid layouts, slot counts and clip art, every photo id is a sample
- uses plain copy: no em dashes, and no real place name
- shows sample pictures and words until the customer adds photos
- swaps three uploaded photos in slot by slot, keeps the other samples, and turns the sample words into generic ones
- places extra uploaded photos on added pages
- draws a gallery card: sample cover and spreads come from the stored pages, with the light picture copies on cards
- builder output is a valid design (no repairs needed)

Back to [[Tests map]].
