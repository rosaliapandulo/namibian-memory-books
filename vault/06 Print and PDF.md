---
type: hub
area: lib
status: hand-written
tags: [area/lib, hub, print]
path: src/lib/book/print-spec.ts
updated: 2026-11-28
---

# 06 Print and PDF

Back to [[00 Home]].

## What exists today

- The print file page `/print` ([[Route print]]) shows a book at printed size, one sheet per page: front cover, every interior page, back cover ([[Component book PrintSheets]]). The browser makes the PDF: choose Print, then Save as PDF with margins None, scale 100 percent and Background graphics on. Administrators reach it from the Print file link on each order item.
- Empty photo spaces print as plain paper. Sample pictures (ids `s1..sN`) are ignored.
- Everything about sizes lives in [[Lib book print-spec]] so a correction is a one-place change.

## Spec assumptions (not confirmed)

| Item | Assumed value |
| --- | --- |
| Trim sizes | square 200 mm and 300 mm (`square-20`, `square-30`) |
| Bleed | 3 mm default; the print page offers 0, 3 and 5 mm |
| Covers | separate sheets, artwork scaled to fill the bleed |
| Spine | text and colour resolved by `resolveSpine`; the spine width is not known because it depends on the printer's page-count table |
| Colour and format | RGB, plain PDF from the browser; true PDF/X and CMYK are left to the printer |

`PRINT_SPEC_CONFIRMED` stays false until the print partner confirms trim sizes, bleed, spine and file format. It is one of the go-live switches in [[Doc environments-and-go-live]]. Details: [[Doc emails-and-print-files]]. The printer is in Namibia ([[08 Decisions log]]).

## The planned print contract

Owner order of work: photo book and magazine, then children's book, then text book, and the print-ready PDF last, so nothing added earlier can break the print rules ([[Doc ideas publication-capabilities]]).

The contract is a set of automated checks written first against the data model, which every later feature must keep passing:

- trim and bleed, safe zone, minimum picture resolution
- page counts and spine width by page count
- fonts available, cover wrap
- the same checks for every page size once more sizes exist

The final PDF is built last: CSS page boxes with trim and bleed, crop marks, fonts embedded, images at 150 dpi or better, page boxes and cover wrap set with a maintained pdf-lib fork, and a pre-flight screen that lists problems before ordering. Pre-flight warns but still allows the order ([[08 Decisions log]]). The finishing service ("we finish it for you") covers hard cases, and pages can be exported as PDF or SVG for a designer.

Heavy tools with AGPL licences are not used; the printer converts colour. Background: [[Doc publication-gaps]], [[Doc publication-libraries]].

## Where to look in code

[[Lib book print-spec]], [[Route print]], [[Component book PrintSheets]], [[Lib book studio]] (spine and cover), [[Lib book cloud-save]] (page counts for ordering).

## The print contract in code

The planned contract now exists in [[Lib folder print]]: [[Lib print contract]] (the rules), [[Lib print geometry]] (trim, bleed, safe zone) and [[Lib print issues]] (what is reported). Pre-flight warnings that warn but allow the order: [[Doc features preflight-warnings README]]. Feature docs: [[Doc features print-contract-and-pdf README]], [[Doc features print-file-page README]], [[Doc features fonts-library README]].
