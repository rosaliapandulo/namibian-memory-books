---
type: hub
area: meta
status: hand-written
tags: [area/meta, hub, howto]
path: docs/features/
updated: 2026-11-28
---

# 09 How to add a feature

Back to [[00 Home]]. The rule text lives in `docs/features/README.md` ([[Doc features README]]); this is the short path.

## Steps

1. **Write the feature folder first.** Copy `docs/features/_template/README.md` ([[Doc features template README]]) to `docs/features/<name>/README.md`. Name the job, in lower case words joined with hyphens. Set the status to `planned`. Fill in who uses it, the owner decision (date and what was approved), the acceptance checks as exact steps, and the known limits you can already see.
2. **Write the tests first.** Make a failing test next to where the code will live (`*.test.ts` or `*.test.tsx`), then the code. Put the test file names in the folder under "Tests".
3. **Put files where they belong.**
   - A page: a file in `src/routes/` ([[Routes index]]). An API endpoint: `src/routes/api/`, thin, calling a handler in `src/lib/<area>/api.server.ts` ([[API routes]]).
   - Pure logic: `src/lib/<area>/`, no browser or server APIs, so it tests without a browser.
   - Server-only code: a `.server.ts` file ([[Server modules]]). Shared data: a D1 table in `cloudflare/schema.sql` with the adapter pattern ([[01 Architecture]]). Never `supabase/` or `drizzle/`.
   - Screens: `src/components/<area>/` ([[Components index]]). Reuse the primitives in [[Components ui]] and the page renderer for anything that shows a book.
   - A new book design: one entry in [[Lib book design-templates]], with page data under `templates-data/` if it has an interior ([[03 Editor and book model]]).
   - Styles and tokens: [[05 Design system]]. Add tokens, never rename.
4. **Check it in the browser.** Use the audit recipes in `tools/ui-audit` ([[Tools index]]) at phone, tablet and desktop widths, on a production build when speed matters. Look for console errors. Say honestly what you could not check.
5. **Update the folder.** Status `building` while open, `shipped` when the checks pass. Fix "Key files", "Data and API" and "Known limits". Add a dated changelog line. Add or update the row in `docs/features/index.md` ([[Features]]).
6. **Run the checks.** `npx vitest run` (the feature docs test fails if a folder or index row is wrong), then `node node_modules/typescript/bin/tsc --noEmit -p .`.
7. **Update the vault.** Run `node tools/vault/build-vault.mjs`. Fix any broken link it reports. If the feature is a new hub-level idea, add a line to the right hand-written hub ([[02 Routes map]], [[03 Editor and book model]], [[04 Shop, prices and orders]]) and a row to [[08 Decisions log]] if the owner decided something.
8. **Back up, then push** only when the owner asks ([[07 Runbooks]]).

## Do not

- Do not edit generated or managed files (`routeTree.gen.ts`, Supabase types, `supabase/`, `drizzle/`).
- Do not invent a path, test name or route in a doc: every named file must exist.
- Do not use tool names in repo text. Write plain words, no em dashes.
- Do not pretend payment or print-ready PDF works until it has been built and tested.

See also: [[Tests map]], [[Doc environments-and-go-live]].
