# Feature folders

Every feature of this shop has its own folder under `docs/features/`. The folder says what the feature is, where it lives in the code, how to check it works and what is planned next. People and agents read it before they change anything, and update it in the same change.

## The rule

1. Every planned or changed feature has a folder. No folder, no feature.
2. When you change a feature, update its `README.md` in the same change. A change that touches code but not its folder is unfinished.
3. Each folder has one status, written on the line under the "Status" heading, starting with one of four words:
   - `planned`: decided or proposed, no code yet (or only a plan). Key files may not exist yet.
   - `building`: some of it exists, the rest is under way. Say what is done and what is not.
   - `shipped`: built and checked in the browser. It may still have honest limits listed under "Known limits".
   - `retired`: removed or replaced. Keep the folder, say what replaced it and when.
4. Write plain words. Say what is true today, not what is hoped. If you could not check something, say so.
5. Never invent a path, test name or route. Every path in "Key files" and "Tests" must exist (the test `src/lib/features-docs.test.ts` checks this for every feature that is not `planned`).

## Lifecycle of a new feature

1. Write the folder first, from `docs/features/_template/README.md`, with status `planned`. Fill in the owner decision (date and what was approved), who uses it, the acceptance checks under "How to verify" and the known limits you already see.
2. List the acceptance checks as exact steps with what must be visible. These become the browser check later.
3. Build test-first: write the failing test, then the code. Put the test file names under "Tests".
4. Verify in the browser. Use the browser audit recipes in tools/ui-audit/RECIPES.md when that file exists (it did not exist when this folder system was created, so check before relying on it). Check phone width and desktop width, and look for console errors.
5. Set the status to `building` while work is open and `shipped` when the checks pass. Fix "Key files", "Data and API" and "Known limits" to match what you built. Add a dated line to "Changelog".
6. Add or update the row in `docs/features/index.md` (status, routes, main files, link).
7. Run `npx vitest run src/lib/features-docs.test.ts`. It fails when a folder is missing a heading, the index misses a folder, a status is not one of the four words or a named file does not exist.

## Naming rules

- Folder names are lower case words joined with hyphens, for example `cart-and-codes`. Name the job, not the file or the person.
- One folder per feature a customer or the owner would name. Split a feature when two parts have different owners, tests or routes. Do not make a folder per source file.
- A planned feature that becomes real keeps its folder name. If you must rename, fix the index in the same change.
- `_template` is the only folder that starts with an underscore. It is the starting copy and is not listed in the index.
- Headings in every README are exactly the ones in the template, in the same order, so a person or a script can find them.

## Where things are

- Template: `docs/features/_template/README.md`
- Index of every feature: `docs/features/index.md`
- Environments and going live: `docs/environments-and-go-live.md`
