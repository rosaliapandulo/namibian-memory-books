# Tester and design collaborator handover

For the external tester session (visual design, site mapping, clip art, templates). Read PROJECT.md in the project folder first: it is the source of truth for status and priorities. Then read this.
Project folder: C:\Users\rosal\OneDrive\Attachments\Documents\Github\namibian-memory-books (branch dev).
Written 2 Dec 2026. Plain words please when reporting: the owner is not technical.

## 1. How to reach the site
- Public link (use this to test): https://peso-backup-tipped.ngrok-free.dev . First visit may show a one-time "Visit Site" page: click through it. In scripts send the header `ngrok-skip-browser-warning: 1`.
- On the owner's PC: http://localhost:8080 (dev server, hot reload shows code edits live).
- Preview mode: sign-in is off (yellow "Preview mode: sign-in off" badge). Orders are saved in the browser only. Nothing is charged or sent.
- /admin only opens on the owner's PC. Skip admin.
- Drafts are stored per browser (IndexedDB). Never open or edit the owner's drafts: "Sossusvlei Dunes", "Our wedding", "Dune Walk", "Our baby". Name your own scratch books starting with ZZ, and list the ones you could not delete.

## 2. Site map (from src/routes, access rules in src/lib/access.ts)
Public pages: / (home), /shop, /occasions, /occasions/:slug, /product/:slug (e.g. childrens-picture-book), /pricing, /how-it-works, /faq, /contact, /delivery, /returns, /terms, /privacy, /sample-book (flip-book sample), /themes (template picker with Flip through), /auth, /reset-password.
Customer flow: /themes -> /create (full-screen editor, steps: photos, design) -> order dialog -> /cart -> preview order -> confirmation -> /track (payment proof upload) ; /books (My books), /orders, /print (print files), /phone-upload (QR photo upload).
Admin (skip): /admin (Overview, Orders, Prices, Coupons, Launch checklist, Diagnose).
API routes live in src/routes/api (orders proofs, phone upload, shop prices, coupons, suggestions): do not call them directly.
Machine-readable route list with key elements and notes: tools/ui-audit/routes.json. Audit method and recipes: tools/ui-audit/RECIPES.md. Earlier walks: docs/route-walk.md, docs/ux-audit.md, docs/bug-hunt-2026-11-29.md (31 findings, 21 fixed).

## 3. Development journey (read in this order)
1. docs/roadmap-board.md (what was planned and done), docs/features/index.md (one folder per feature with README).
2. docs/design-language.md and docs/features/design-language-dune-paper/ (current look: Dune Paper).
3. docs/ideas/confidence-and-phone-editor.md (latest decisions: shortcuts, phone sheet, frames, what is NOT being done and why).
4. docs/tech-debt-audit.md, docs/template-audit-*.md, docs/publication-gaps.md, docs/print-contract.md (print values are unconfirmed with the printer).
5. vault/ (Obsidian notes, generated index of routes, components, lib; regenerate with `node tools/vault/build-vault.mjs`).
6. `git log --oneline` for history. HEAD bd27c0a is a checkpoint with all recent editor work (phone sheet, quick toolbar, frame presets, template look kits). Not pushed yet.
Design proposals: private artifact https://claude.ai/artifact/5jHVSHm62QuUKkfFsa3sVG (Goodness Bindery rebrand boards, design only) and https://claude.ai/artifact/2LdR1USPpPHLtpR49MmxAa (earlier options).

## 4. Clip art: where it lives and the rules
- Components: src/components/book/*Clipart.tsx (themed sets: Baby, Birthday, Wedding, Graduation, Family, Travel, Friends, Memorial, Memories, Kids, Namibia, Plant, Frame, More, Theme), styles: ArtClipart.tsx (watercolour wc-, line line-), StyleWatercolours/StyleLineArt/StyleStickers, WildlifeStickers.tsx, imported open-licence images under public/clipart/openclipart (ids start open-).
- Registry, categories, search: src/lib/book/studio.ts (CLIPART_CATEGORIES, ART_CLIPART, NAMIBIA_CLIPART, CLIPART_LIBRARY, searchClipart). Picker UI: src/components/book/ClipartPicker.tsx.
- Hard rules (enforced by tests such as src/components/book/art-clipart-render.test.tsx and one test file per set):
  - NEVER rename or delete an existing piece id: saved books point at ids. Add new ids; improve a drawing in place.
  - Every registered piece needs a drawing and every drawing a registry entry; unique ids library-wide; a known category, a name and at least 3 search words.
  - Each drawn piece is an svg with several shapes; line art may only use currentColor, var(--clip-accent, currentColor) or var(--studio-paper); the watercolour filter (#nmb-wc) only on wc- pieces; one-colour pieces must keep recolour working (colour and accent props, opacity, flip).
  - Style families: one piece, one style (bold flat, fine line, coloured outline); consistent stroke widths; keep each drawing small (slow connections).
  - src/components/book/PlantClipart.tsx: left alone by an earlier owner rule for the rebrand. Ask the owner before editing it.
- Quality complaint from the owner: many pieces look crude. Goal: audit every piece visually (picker at 1x and 3x, light and dark paper, recoloured), list the worst, then redraw or replace them to a consistent style.

## 5. Working agreement (shared agentic co-work)
- Who edits what: the tester may edit clip art files and their tests, new template data in src/lib/book/templates-data/ and src/lib/book/design-templates.ts, and docs. The build session owns BookStudio.tsx, PhotoElement.tsx, StudioBook.tsx, create.tsx, cart.tsx, src/lib/print and server code: send requests instead of editing them.
- Do not commit, push or use `git add -A`. The owner commits. No names of AI coding tools as authors in code, comments or docs.
- Before reporting an edit as done: `node node_modules/typescript/bin/tsc --noEmit -p .` clean and the focused test files for the files you touched pass.
- Reporting: first a page-by-page site map with what each page does and anything broken, then findings in batches (about every 10 pages) with severity (blocker, major, minor), exact steps, expected vs seen, and a screenshot description. Send to the session "Client's PC NMB [933348]" with SendMessage. Real bugs in code owned by the build session are collected and fixed in groups.

## 6. Memory rules (the owner's PC has 8 GB and is often above 90 percent used)
- Use the existing site (public link or localhost:8080). Do NOT start another dev server, a second browser profile, or a full test run.
- Tests: one file at a time with `node node_modules/vitest/vitest.mjs run --pool=forks --maxWorkers=1 --testTimeout=60000 <file>`. Never the full suite; the build session runs it when memory is free.
- Keep browser tabs to one or two and close them when done. Prefer text and DOM reads over screenshots; take screenshots only for visual judgement.
- Check free memory before heavy steps (Windows: Get-CimInstance Win32_OperatingSystem, FreePhysicalMemory). If under about 0.8 GB free, pause and tell the build session.
- One heavy job at a time. No parallel helper agents unless the build session says memory allows.
