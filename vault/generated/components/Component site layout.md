---
type: component
area: components
status: generated
tags: [area/components, component, folder/site]
path: src/components/site/layout.ts
updated: 2026-11-30
generated: true
---

# layout.ts

- File: `src/components/site/layout.ts`
- Folder: [[Components site]]
- Size: 30 lines

**Purpose.** Shared page frame for the header, home page and footer: content 1200px wide, gutter 20px on phones and 32px from tablet up.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PAGE_WIDTH` | const | Shared page frame for the header, home page and footer: content 1200px wide, gutter 20px on phones and 32px from tablet up. |
| `SECTION_RHYTHM` | const | One vertical rhythm: each section adds 32px (phone) or 48px (desktop) above and below, so neighbours sit 64px or 96px apart. |
| `PAGE_NARROW` | const | Reading pages (FAQ, contact, legal): the same gutter as PAGE_WIDTH on a 48rem column. |
| `PAGE_PAD` | const | Top and bottom padding of a content page: 48px on phones, 64px from tablet up, the same on every route. |
| `BLOCK_GAP` | const | Space between the major blocks inside a content page. |
| `BTN_FLAT` | const | Flat 4px corners and no lift, for the shared Button on content routes. |
| `LINK_HIT` | const | A text link that keeps its look but has a 44px tall hit area. |
| `CARD` | const | Hairline card: 4px corners, a 1px border, no shadow. |
| `BTN_INK` | const | The quiet dark button: ink fill with paper text in light mode, paper fill with ink text in dark mode. |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- [[Route books]]
- [[Route contact]]
- [[Route delivery]]
- [[Route faq]]
- [[Route how-it-works]]
- [[Route index]]
- [[Route occasions slug]]
- [[Route occasions index]]
- [[Route orders]]
- [[Route pricing]]
- [[Route print]]
- [[Route product slug]]
- [[Route shop]]
- [[Route themes]]
- [[Route track]]

### Other modules
- [[Component admin AdminLocked]]
- [[Component book PrintFilesPanel]]
- [[Component site AccountGate]]
- [[Component site BooksList]]
- [[Component site LegalPage]]
- [[Component site NotFound]]
- [[Component site ProofDropzone]]
- [[Component site SampleBook]]
- [[Component site SiteFooter]]
- [[Component site SiteHeader]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Components site]] and [[Components index]].
