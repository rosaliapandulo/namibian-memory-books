# Drafts and storage

## Name and one-line job
Drafts and storage: keeps the customer's book and original photos safe in their own browser while they edit, copes with a full device, and lets several books live side by side.

## Status
shipped. Cloud copies exist only after a manual save or "Add to cart"; there is no automatic cloud sync.

## Owner decision
2026-11-28: per-device data (drafts, photo blobs, session index) stays in the browser; shared business data goes to the server (`docs/ideas/shared-data-and-local-first-drafts.md`). `AGENTS.md`: local editing never requires sign-in, and legacy 1, 2 and 3 photo drafts must be migrated without dropping images.

## Who uses it and where
Every visitor who edits a book, in the editor at `/create`, in the saved books menu (Drafts button), and in My books (`/books`) for account copies.

## How it works
The draft is stored in IndexedDB database `memory-books`. The draft record holds only small JSON (design, title, photo ids and names). Each original photo is written once into a separate `photos` store and deleted when no draft refers to it, so autosaving after a keystroke never rewrites hundreds of megabytes. The editor saves about 0.4 seconds after a change. The book being edited sits at one key; other books wait under `saved:` plus an id and share the same photos store, so switching books copies no images. A draft that could not be read is not autosaved over, so an empty editor cannot replace a real book. When the device is full, a `QuotaExceededError` is turned into a plain message ("your book is still on your screen and nothing is lost yet") and the editor asks the browser not to evict the data (`navigator.storage.persist`). Old draft shapes are migrated by `migrateStudio`. When a customer signs in and orders, the design and photos are copied to the account (see order-choice-and-order-dialog); My books can reopen, rename, duplicate and delete those copies.

The price store (`nmb-settings`, IndexedDB) is a separate database that keeps the offline copy of the admin's prices (see pricing-model-and-shop-server).

## Key files
- `src/lib/book/local-draft.ts`: the draft store, photo store, saved books list, switching and starting a new book.
- `src/lib/book/storage-quota.ts`: quota error detection, `StorageFullError`, `requestPersistence`.
- `src/lib/book/creation-draft.ts`: turns the photos picked before the editor into a first draft.
- `src/lib/book/cloud-save.ts`: account copies (save, reopen, rename, delete).
- `src/components/book/DraftsButton.tsx`: the saved books menu in the editor.
- `src/routes/books.tsx`: My books.
- `src/components/site/BooksList.tsx`: the list rows and states.
- `src/lib/account-data.ts`: `useMyProjects`.
- `src/routes/create.tsx`: loading, autosave and the full storage message.
- `src/lib/pricing/price-store.ts`: the price store with its own IndexedDB database.

## Data and API
Browser: IndexedDB `memory-books` (stores `drafts` and `photos`), IndexedDB `nmb-settings` (prices), `localStorage` for small flags (`nmb-product-choice`, `nmb-editor-simple-mode`, `nmb-editor-tips-done`, `nmb-flip-sound`, set-aside cart items). Account: Supabase tables `projects` and `project_images` and the private `photos` bucket.

## Design rules that apply
`docs/design-language.md` section 5 (empty states: say what to do next) and section 7 (plain language). Never claim a book is saved to the account when it is only in the browser.

## Tests
- `src/lib/book/local-draft.test.ts`: splitting and joining drafts, several books.
- `src/lib/book/storage-quota.test.ts`: quota error handling and persistence request.
- `src/lib/book/cloud-save.test.ts`: account save helpers.
- `src/lib/book/creation-draft.test.ts`: first draft from picked photos.
- `src/components/site/BooksList.test.tsx`: My books list states.
- `src/lib/pricing/price-store.test.ts`: the price store.

## How to verify
1. Add photos in the editor, wait a second, reload. Must be visible: the same book and photos.
2. Open the Drafts menu, start a new book, then switch back. Must be visible: both books listed, each with its own photos, no delay copying images.
3. In the browser's developer tools fill the storage quota (or throttle it) and edit. Must be visible: the plain "storage is full" message and the book still on screen.
4. Open `/books` signed in. Must be visible: account copies with open, rename, duplicate, delete.
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Reading a saved draft of 60 photos (147 MB) took 27 ms in the measurement in `docs/editor-performance.md`. Photos are stored at original size, so a device with little space fills quickly.

## Known limits
- Clearing site data, browser eviction or a new device loses a book that was never saved to the account (tech-debt item TD-006). Persistence is requested but may be refused.
- There is no early low-space warning in the editor (the Admin Diagnose panel does show a storage estimate).
- Two tabs editing the same book can overwrite each other (one record, no lock; tech-debt item TD-005).
- Dexie is not used; the code uses plain IndexedDB, unlike the plan in the ideas note.
- Account saves are manual (Save or Add to cart), not automatic.

## Open questions
- Should cloud autosave be added, and when?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
