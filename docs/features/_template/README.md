# Feature name

## Name and one-line job
The feature name, then one sentence on what job it does for the customer or the owner.

## Status
planned

Start this line with one word: planned, building, shipped or retired. Then say in plain words what is done and what is not.

## Owner decision
Date and what the owner approved (or "not recorded" if no decision is written down anywhere). Link the document where the decision is written.

## Who uses it and where
Who uses it (visitor, signed-in customer, admin, developer) and the routes or screens where it appears.

## How it works
In plain words, as a short story from the user's action to the result.

## Key files
- `src/path/to/file.ts`: one line on what the file does.

Every path in backticks that starts with src/, tools/, docs/ or cloudflare/ must exist (the consistency test checks this unless the feature is planned).

## Data and API
Where data is stored (browser storage, database tables, files), and the routes or server functions it uses.

## Design rules that apply
Link the items of `docs/design-language.md` that apply (colour, type, touch size, empty states, motion).

## Tests
- `src/path/to/file.test.ts`: what it covers.

## How to verify
Exact steps, and what must be visible at the end of each step. Link the browser audit recipe in tools/ui-audit/RECIPES.md if that file exists.

## Print and performance notes
What this feature does to printed output, page weight and slow connections. Write "none" if it has no effect.

## Known limits
Honest list of what does not work, is not tested or is only assumed.

## Open questions
Questions for the owner or the print partner that are still open.

## Changelog
- YYYY-MM-DD: what changed and why.
