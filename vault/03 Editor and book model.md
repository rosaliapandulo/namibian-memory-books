---
type: hub
area: lib
status: hand-written
tags: [area/lib, hub, book-model]
path: src/lib/book/
updated: 2026-11-28
---

# 03 Editor and book model

Back to [[00 Home]]. Folder note: [[Lib folder book]]. Components: [[Components book]].

## The document: StudioDesign

Everything a customer designs is one plain object, `StudioDesign`, defined in [[Lib book studio]] (operations on it live in the same file; types for pages are in [[Lib book types]]).

| Field | Meaning |
| --- | --- |
| `version` | Always 1 today. Keep the shape backward compatible: bump the version and migrate in `migrateStudio`. |
| `binding` | `hardcover` or `softcover` |
| `finish` | Cover lamination: `gloss` or `matte` |
| `sizeId` | `square-20` or `square-30` (square sizes only for now) |
| `front`, `back` | A `StudioCover` each: style, colour, text colour, font, placement, title, subtitle, date, dedication, photo id, crop, photo frame, free items and pattern |
| `spine` | Wording and colour of the spine. Preview only until the printer confirms the spine width |
| `pages` | Interior pages, an array of `BookPageData` |
| `pageNumbers` | Position, style and whether to skip the first or full-bleed pages |
| `templateId`, `occasionId`, `palette` | Which template and occasion the book started from, and its colours |

## Pages, slots and items

- A page (`BookPageData`) has a stable `id`, a `layoutId`, `slots`, a caption `text` with an optional `textStyle`, and optional `background`, `textRect`, `border`, `photoBorder` and `items`.
- A slot is one photo place: `imageId` (or null), a `crop` (zoom and focal point in percent) and an optional `frame` override (a rectangle in percent, a rotation, a layer and a border). A slot with `free: true` was added on its own and does not come from the layout. No frame means the layout's original geometry.
- An item (`CoverItem`) is a free-form object on a cover or page: text box, photo frame or clip art, with percent geometry and rotation. Array order is the stacking order. Operations are in [[Lib book studio]].
- Layouts are a registry of percentage rectangles in [[Lib book layouts]]. The thumbnails and the renderer use the same rectangles, so what you pick is what you get.
- Selection follows page ids, not indexes, so reorder and delete keep the right page selected.
- One gesture is one undo step.

## Templates

- Design templates (`DESIGN_TEMPLATES`) are in [[Lib book design-templates]]. Add an entry to add a design; the editor needs no change. Each has an id, name, category, palette, cover style, back title, a list of layouts and a sample set. The category list is `DESIGN_CATEGORIES`.
- Interior templates are whole finished books stored as data (`StudioTemplateData`, [[Lib book template-data]]): cover, palette, every page and the pictures named `s1..sN` with their URLs and credits. The data files are in `src/lib/book/templates-data/` (for example [[Lib book templates-data namibia-sample-magazine]]; the rest are listed in [[Lib folder book]]). A template with an `interior` uses these pages instead of cycling its layout list.
- Old template ids keep working through [[Lib book template-aliases]]. Themes are in [[Lib book themes]]. The approved lineup is described in [[Doc features template-lineup-17 README]] and [[Doc features templates-and-sample-books README]].
- The owner approved a lineup of 17 templates ([[08 Decisions log]]).
- Applying a template keeps the customer's title, photos and captions. Switching a cover asks for confirmation and keeps the interior pages.

## Sample ids

Sample pictures are ids `s1`, `s2`, and so on (a letter s and up to three digits). A template points at them by URL. They are never customer photos: autofill treats them as empty spots, and saving, cloud upload and print ignore them. See [[Lib book sample-images]]. The sample books are `namibia-sample-magazine`, `magazine-coast` and `gallery-portraits`, listed in [[Lib book sample-book-registry]] and built in [[Lib book sample-book]].

## Saving and drafts

- Local: [[Lib book local-draft]] keeps the design with the original photo blobs in IndexedDB. Several books can live in one browser ("My books" in the editor). Old single drafts open unchanged.
- Account: [[Lib book cloud-save]] saves to the signed-in customer's account and reopens elsewhere.
- [[Lib book creation-draft]] carries an occasion or template choice into `/create`. [[Lib book storage-quota]] handles a full browser store.
- The editor works without sign-in. Never require it for local editing.

## Editor shell and tools

- [[Lib book studio-shell]]: the full-screen shell is the default; `?shell=classic` brings back the old page-in-the-site layout.
- [[Lib book simple-mode]]: Simple mode is on unless turned off in this browser. The rail shows Photos, Text, Layouts and Cover first; Clip art, Borders, Backgrounds, Themes and Product sit under "More".
- [[Lib book editor-panels]] decides which panel is open.
- Shared pieces: [[Component book BookStudio]] (the editor), [[Component book StudioShell]] (the frame), [[Component book BookPage]] (the page renderer), [[Component book StudioBook]], [[Component book FlipBook]] (page-turn preview), [[Component book PhotoElement]] (move, resize, rotate, crop gestures).
- Photo shapes and borders: [[Lib book photo-borders]]. Snapping: [[Lib book snap]]. Clip art registries sit in [[Lib book studio]].

## Rules to keep

- Keep studio document operations in `studio.ts`; keep rendering and tools in focused components.
- Reuse the shared page renderer and layout geometry so previews match edits.
- Crop gestures change only the focal point and zoom, never the frame size.
- Template photos and slots store an optional `PhotoFrame`; absent means legacy geometry.

Related: [[05 Design system]], [[06 Print and PDF]], [[Doc editor-upgrade-design]], [[Doc editor-performance]], [[Doc flip-book]].
