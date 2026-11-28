# Print contract and print-ready PDF (phase D)

## Name and one-line job
Print contract and print-ready PDF: automatic print rules that every feature must keep passing, then, last of all, a print-ready PDF built on those rules.

## Status
building. The print contract (rules, numbers, tests, the guard over every template and sample book) and the photo sharpness check are done. The print-ready PDF is not started; it is built last (roadmap D1).

## Owner decision
2026-11-28 (`docs/ideas/publication-capabilities.md`): print-ready PDF is built last, so nothing added earlier can break the print rules. The printer is flexible, so design to a common standard (3 mm bleed, safe zone, PDF/X-4 style files) and mark every print value as unconfirmed. Full rules and values: `docs/print-contract.md`.

## Who uses it and where
Developers and agents (the tests guard every change). Customers meet it through the photo sharpness badge in the editor and the checks before ordering (see preflight-warnings). The owner and the printer receive the files later.

## How it works
`PRINT_CONTRACT` holds every number in one place and says it is unconfirmed. `checkPrintContract(design, images)` walks the real design (pages, photo frames and crops, free items, covers, spine) and returns plain-word problems at three levels: info, warn, block. `contract-invariants.test.ts` builds every template and sample book at both sizes and fails on any block level problem apart from the documented sample picture cases. The PDF step (later) reads the same numbers.

## Key files
- `src/lib/print/contract.ts`: all print numbers, trim rows, spine width, cover wrap.
- `src/lib/print/geometry.ts`: placed size in mm, effective dpi, rotation reach, text height estimate.
- `src/lib/print/issues.ts`: `PrintIssue` and `checkPrintContract`.
- `src/lib/print/print-contract.test.ts`: every rule with exact numbers.
- `src/lib/print/contract-invariants.test.ts`: the guard over all templates and sample books.
- `src/lib/book/print-spec.ts`: existing print page values (the bleed default must equal the contract).
- `docs/print-contract.md`: rules, values, what the printer must confirm, how to add a trim.

## Data and API
No storage and no routes. Pure functions over the design.

## Design rules that apply
`docs/design-language.md` section 9: do not alter the print sheets without a reason.

## Tests
- `src/lib/print/print-contract.test.ts`: values, page counts, spine and wrap examples, resolution (block, warn, clear), sample pictures, text and safe zone, empty pages, page count, cover photo.
- `src/lib/print/contract-invariants.test.ts`: all templates and sample books at 20 and 30 cm.

## How to verify
1. Run `npx vitest run src/lib/print/print-contract.test.ts`, then `src/lib/print/contract-invariants.test.ts`. Both pass.
2. Break a rule on purpose (move a text box off the page). The invariants guard fails.
3. PDF steps (not built): open the PDF and check boxes, crop marks, spine and embedded fonts; send one sample file to the printer and record the answer here.

## Print and performance notes
The check is pure and fast. The PDF will be heavy for 100 pages; test on a low-end phone when built.

## Known limits
- Every value is unconfirmed (see `docs/print-contract.md` for the list the printer must answer).
- Written for the current single page model; spreads (A4) may need a rule change in geometry.ts.
- Text fit is an estimate; cover title text is not checked.
- No PDF, crop marks or CMYK yet.

## Open questions
- Will the printer accept a standard PDF with 3 mm bleed and RGB colour?
- Cover and interior as one or separate files?
- Paper weight, board allowance and wrap width (they decide the spine width).

## Changelog
- 2026-11-28: folder written as planned.
- 2026-11-28: print contract, geometry, issues, tests and docs/print-contract.md added; folder set to building.
