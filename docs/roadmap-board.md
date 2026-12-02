# Roadmap board

> **History only since 2 December 2026.** Status and priorities are in [PROJECT.md](../PROJECT.md).

Updated 28 Nov 2026. Every feature has an agent, a status and the files it owns, so two agents never edit the same file at once. Order of the publication work (owner): A photo book and magazine, B children's book, C text book, D print-ready PDF last. The print contract (A1) comes first so nothing built later can break printing.

Status: RUNNING (agent working), QUEUED (waits for the named trigger), WAITING (needs the owner), DONE.

## Needed features
| Id | Feature | Status | Owns (files) | Starts when |
|---|---|---|---|---|
| A1 | Print contract tests (trim, bleed, safe zone, min resolution, page counts, spine, fonts) | DONE | src/lib/print/*, tests | now |
| A2a | Photo quality: DPI badge, low-resolution detection, warnings data | DONE | src/lib/photos/quality*, badge in photo panels | now |
| A2b | Photo preparation: orientation fix and smart crop | DONE | src/lib/photos/prepare* | owner approves exifr and smartcrop |
| A3 | Auto layout for photo pages | DONE | src/lib/book/auto-layout* | owner approves justified-layout |
| A4 | Spreads: a picture across the fold, spread editing view | DONE | studio model and renderer: types.ts, studio.ts, StudioBook.tsx, BookPage.tsx, FlipBook props, PrintSheets | now |
| A5 | Magazine tools: linked text frames and columns, masthead, cover lines, kicker, pull quote, running head, contents page | DONE | text frame model and tools | A4 lands |
| A6 | Hyphenation and typography | DONE | src/lib/typography/* | owner approves hyphenopoly |
| B1 | Page sizes: A5 portrait, A5 landscape, 30 x 30, 15 x 15 and 12, 16, 24, 32 pages | DONE (28 Nov 2026) | src/lib/book/trims.ts, catalog.ts, print-spec.ts, contract.ts, page-shape.tsx, TrimPicker.tsx | A1 and A4 land |
| B2 | Children's pack: kids fonts, large text on colour panel, speech bubbles, kids clip art | DONE (28 Nov 2026) | src/lib/typography/kids-*.ts, text-panel.ts, bubble-geometry.ts, kids-clipart.ts, TextBackdrop.tsx, KidsSection.tsx, KidsClipart.tsx | B1 lands |
| B3 | Read-aloud narration (recorded, word timing) | DONE (29 Nov 2026), real microphone not yet tested by hand | src/lib/narration/*, NarrationSection.tsx, ReadToMe.tsx, docs/narration.md | B1 lands |
| C1 | Word and Google Docs import (.docx, words only, flows into pages; docs/word-import.md) | DONE | src/lib/import/*, WordImportPanel | now |
| C2 | Text flow across pages, styles, contents page, footnotes (docs/text-book.md) | DONE (29 Nov 2026) | src/lib/typography/book-styles.ts, src/lib/import/contents.ts, footnotes.ts, BookTextBlock | now |
| D1 | Print-ready PDF (page boxes, crop marks, cover wrap with spine; text drawn as 300 dpi pictures, live fonts later) | DONE (28 Nov 2026), draft until the printer confirms | src/lib/print/pdf/*, PrintFilesPanel, print.tsx, docs/print-pdf.md | printer confirms values |
| N1 | Pre-flight check before ordering (warn but allow) | DONE | src/lib/book/preflight*, order dialog | now |
| N2 | Finishing service: paid extra priced by the admin | DONE | pricing model, admin price field, order dialog, order notes line | now |
| N3 | Workstation S1 Display menu | RUNNING | src/lib/prefs/*, DisplayMenu | now |
| N3b | Workstation S2, S3 (rail reorder) and S4 (task outlines) DONE; S5 account sync still queued until sign-in is on | RUNNING | panels | N3 and the suggest feature land |
| N4 | Payment proof upload and order tracking page | DONE | src/lib/order-proofs/*, /track route | R2 bucket and cloudflare/order-proofs.sql at deploy |
| N5 | Suggest something | RUNNING | src/lib/suggestions/*, SuggestDialog | now |
| N6 | Template lineup of 17, new pictures | RUNNING | design-templates, themes, previews | now |
| N7 | Fonts library | RUNNING | public/fonts, fonts.ts, font rules | now |
| N8 | Admin lock to this PC and production demo scripts | RUNNING | admin.server.ts, auth, access, tools/demo | now |
| N9 | Sign-in on, test account, admin role | WAITING | env, auth | templates and fonts land; owner creates the test account |
| N10 | Move to Cloudflare: apply D1 tables (shop, phone upload, suggestions), bindings, deploy | QUEUED | cloudflare/*, wrangler config | owner chooses the date |
| N11 | Flip sounds | WAITING | public/sounds | owner downloads 3 or 4 from Pixabay |

## Tooling already running
Browser audit toolkit and skill (tools/ui-audit), feature folders (docs/features), Obsidian vault (vault/, tools/vault).

## File ownership rules
- One agent owns a file at a time; others re-read before any one-line edit and never rewrite it.
- New code goes in new files first; wiring into shared files comes last and is small.
- Every feature updates its folder under docs/features and the roadmap tick in the same change.
- Nothing is pushed or committed without the owner's say-so; labelled commit groups afterwards.
