# Developer handover

Written 2 December 2026. You are taking over development of this website and building the approved redesign.

## 1. Who you work for

The owner is **not technical** and decides by looking at screens. Write in plain words, show pictures of what changed, ask one clear question at a time, and say honestly what you did not check. Do setup yourself rather than handing over command lines.

## 2. Read in this order

1. This page.
2. `PROJECT.md` (project root): the single source of truth for status, priorities, open work and decisions. Keep it up to date.
3. `docs/redesign/brief-2026-12-01.md`: the owner's redesign brief.
4. `docs/redesign/boards/png/`: pictures of the 19 approved design boards (HTML versions beside them, artwork in `boards/assets/`).
5. `AGENTS.md`: architecture rules. The project is connected to Lovable.

## 3. The product

People design printed books in the browser (photo books, magazines, children's books, text books), order, pay by bank transfer and upload proof of payment. Printer in Namibia. About half of users are on phones, often on slow internet. Success: more people finish a book and order it.

Launch name: **Goodness Bindery**. The current demo still says Namibian Memory Books; the redesign branch already carries the new name.

## 4. Code, branches, running

- Repository: `https://github.com/rosaliapandulo/namibian-memory-books` (private).
- `dev`: the current website and demo. `redesign/goodness-bindery`: **build the redesign here**. `main` is old (13 November).
- Stack: React 19, TanStack Start and Router, Vite, Tailwind 4, TypeScript. Supabase (schema managed by Lovable). Own Node server routes in `src/routes/api`. Drafts live in the browser (IndexedDB).
- **First step:** merge `dev` into the redesign branch so you have these documents there.
- Install with `bun install`. Run with **Node, never Bun**. Add `.env.local` with `VITE_DISABLE_AUTH=true` (demo only).
- Demo: port 8080, from the `dev` folder. Redesign: port 8090 (`node node_modules/vite/bin/vite.js dev --port 8090 --strictPort`). Never run the redesign on 8080.
- On the owner's PC: main folder `C:\Users\rosal\OneDrive\Attachments\Documents\Github\namibian-memory-books`, redesign copy `C:\dev\goodness-bindery`.

### Checks

- Type check: `node node_modules/typescript/bin/tsc --noEmit -p .`
- One test file: `node node_modules/vitest/vitest.mjs run --pool=forks --maxWorkers=1 --testTimeout=60000 <file>`
- All tests: `node node_modules/vitest/vitest.mjs run` (about 2,400; full pass on `dev` on 1 December). Not yet run in full on the redesign branch.

## 5. Where the redesign stands

| Stage | What | Boards | State |
|---|---|---|---|
| 1 | Colours, type, corners, logo, name | 1, 15 | Done on the redesign branch (`4aaa00f`). 202 contrast and style tests pass |
| 2 | Editor: desktop, tablet, phone, upgraded in place | 5, 8, 17 | **Next** |
| 3 | Home, shop, product, cart, sign-in, My books, orders, tracking, information pages | 2, 4, 7, 9 to 14, 19 | Not started |
| 4 | Pass over phone and tablet, handover notes | | Not started |

Known fault from stage 1: on the home page the dark "Shop photo books" button barely shows against the dark photo panel. Stage 3 replaces that section.

## 6. Stage 2: the editor

**Upgrade the existing editor. Do not rebuild it.** Saved books must open unchanged and existing tools keep working.

Main files: `src/components/book/BookStudio.tsx`, `StudioShell.tsx`, `StudioBook.tsx` (shared page renderer: editor, thumbnails, flip book and print all use it), `ItemToolbar.tsx`, `PhotoElement.tsx`, `OrderBookDialog.tsx`; `src/lib/book/studio.ts` (document model), `studio-shell.ts`, `phone-sheet.ts`, `editor-progress.ts`, `editor-shortcuts.ts`, `design-history.ts`, `preflight.ts`, `local-draft.ts`; styles in `src/styles.css`.

What the boards ask for:

- Header: G mark, back to shop, book title, a "Draft · not ordered" label, "Saved on this device" with the time, Undo, Redo, Preview, Add to cart.
- A step line: Photos, Cover, Pages (filled count), Preview, Order, with one sentence on what is still missing.
- Left rail: Photos, Text, Layouts, Cover, Pages, More.
- Cover panel: title, names and date, cover cloth colours, finish, spine. Switch between front, spine, back and whole cover.
- Right side: suggestions shown as "Coming soon" (no AI service is connected), and the print check.
- Bottom: page strip with drag to reorder and jump to page.
- Phone: progress bar, tool tabs, front/spine/back switch, bottom sheet.

Already built and to be kept: undo and redo with keyboard shortcuts, phone bottom sheet with 44 px handles and pinch zoom, quick toolbar on a selected item, progress line, drag ghost, four frame presets, look kits with Change look, autofill and auto layout, spreads, text frames, Word import, print files, read-aloud narration.

Careful:

- An earlier decision rejected moving all properties into a right-hand panel. The board's right side is for suggestions and the print check only.
- Finishes are shown only once the printer confirms them. Unknown facts read "to be confirmed".
- Do not claim syncing: books save in the browser, and online only on manual save or Add to cart.

## 7. Design rules

- Ink `#2E1D10`, paper `#F9F5EE`, card `#FFFDF9`, line `#E2D9CC`, field border `#8B7D70`, muted text `#66574A`, tan `#D9BA9E` (accent on ink), rust `#A4502F` (keyboard focus only). Black and white first.
- Cormorant Garamond headings, Jost text, both self-hosted. 4 px corners. Shadows on books only. 44 px touch targets. Page width 1216 px. 4 px spacing base.
- Logo: the stacked serif wordmark with its swash (`public/brand/`). Never retype or stretch it. Smallest height 44 px; below that use the G mark.
- Button labels: Create a book, Start this book, Continue editing, Add to cart, Place order, Track order. British spelling, "N$".
- No Namibian imagery in the brand, no emoji, no decorative icons. Respect reduced motion. Colours inside customers' books never change with the brand.

## 8. Rules that must not be broken

- Commit or push only when the owner asks. Never rewrite pushed history (Lovable syncs from it). Make a backup branch before pushing `dev`.
- No names of AI coding tools as authors in commits, code or documents; no co-author lines.
- Never rename or delete a clip art, frame, layout or page id: saved books point at them.
- Never open or change the owner's saved books: Sossusvlei Dunes, Our wedding, Dune Walk, Our baby. Name scratch books "ZZ…".
- Never invent prices, claims, reviews, dates or contact details.
- Do not edit `supabase/`, `drizzle/`, `.github/`, `package.json` or `.env` by hand, and do not touch `PlantClipart.tsx` without asking.
- Keep pages light for slow connections.

## 9. Open questions to put to the owner

- The brief says to continue without Supabase, but accounts, saved books and orders use it. Which is right?
- Printer: bleed, safe margin, resolution, sizes, paper, finishes, PDF type.
- Business facts: prices, delivery time, bank details, contact details.
- Which ideas on board 16 come first? Real photographs for the home page?
- Is the priority order in `PROJECT.md` right?

## 10. Things that have bitten before

- A half-written route file can break every page: restart the dev server after fixing it.
- The owner's PC has 8 GB of memory: one heavy job at a time, no spare servers, full tests only when memory is free.
- The project folder is inside OneDrive: if git says it cannot write the index, try again.
- Files mix Windows and Unix line endings; keep each file's own.
- Phone layout starts below 1024 px. Spread (cross-fold) items use 0 to 200 percent coordinates.
- Print values in `src/lib/print/contract.ts` are unconfirmed.
- Look at your work on screen at desktop and phone width; tests alone have missed ugly screens.

## 11. How to report

Say what changed, show it, say what is not done or not checked, and ask for one decision. Update `PROJECT.md` in the same piece of work.
