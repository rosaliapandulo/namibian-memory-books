# Template line-up of 17

## Name and one-line job
Template line-up of 17: replaces the 31 current designs with 17 clearly named designs for real occasions, keeping old saved books working through aliases.

## Status
building. When this folder was written (2026-11-28) the audit and proposal were documents only. During the same session another working session put the 17 templates, the alias map and new template data files into the working tree. That work was found uncommitted, has not been checked in a browser by the author of this folder and may still change. Check `git status` before relying on the file list below.

## Owner decision
2026-11-28: the owner approved the audit's proposal of 17 designs with its renames, cuts and aliases (`docs/template-audit-words.md` sections 6 to 8; supporting audits `docs/template-audit-reuse.md`, `docs/template-audit-root-causes.md`, `docs/template-audit-images.md`). Approval is stated in the build request for this folder; the audit documents themselves still end with open points for the owner (section 9).

## Who uses it and where
Customers choosing a design in `/themes`, `/occasions/$slug` and the editor Themes panel.

## How it works
The proposed set, by category (names as in the audit):
- Weddings and anniversaries: 1 Cream and gold wedding book; 2 Soft rose anniversary book.
- Babies and children: 3 Pale pink baby book; 4 Children's story book (new).
- Birthdays: 5 Orange and cream birthday book.
- School and graduation: 6 Navy and gold graduation book; 7 School or club yearbook (reworked from Ocean Block).
- Family and heritage: 8 Cream and green family book; 9 Family cookbook (new).
- Travel and Namibia: 10 Dune red travel book; 11 Coast travel book; 12 Bush green travel book; 13 Travel magazine.
- Friends: 14 Yellow and black friends book.
- Memorial: 15 White memorial book.
- Albums and magazines: 16 Charcoal photo album; 17 Portrait gallery, dark pages.

Mapping from the 31 existing designs (audit section 7): Golden Vows to 1 (Golden Hour cut into it); Silver Years to 2; Little Steps to 3 (Tiny Beginnings cut into it); Confetti Pop to 5; Honour Roll to 6 (The Big Day cut into it); Ocean Block reworked to 7; Sunday Table to 8; Red Dunes to 10 (Sossusvlei Dunes, Dune Walk, Deadvlei, Deadvlei at Dawn, Spitzkoppe Arch, Kolmanskop Ghost Town and Damaraland Welwitschia cut as templates, their clip art kept as cover choices); Skeleton Coast Journal to 11 (Skeleton Coast Wreck, Swakopmund Lighthouse and Fish River Canyon cut, clip art kept); Etosha Safari, Etosha Wild and Zambezi Baobab folded into 12; Coast Magazine to 13 (Namibia Sample Magazine cut, kept as a sample on the website only); Electric Kalahari to 14; Quiet Ivory to 15; Charcoal Gallery to 16; Charcoal Gallery Portraits to 17. Totals in the audit: 12 renamed, 2 reworked, 2 new.

Aliases (built, see `src/lib/book/template-aliases.ts`): existing user books keep their stored `templateId`, so every cut id must keep resolving, through a small alias map in `getDesignTemplate`, to its absorbing design. Only names and the picker change.

Also in the proposal: replace the 8 categories with the 9 above (the working tree has 7); rewrite the 12 themes so each lists the new ids; unique back titles and plain default subtitles that never name a place; no clichés; sample captions of 3 to 8 words.

## Key files
Existing files this work will change:
- `src/lib/book/design-templates.ts`: the registry (`DESIGN_TEMPLATES`, `getDesignTemplate`), now with the new ids.
- `src/lib/book/template-aliases.ts`: the alias map from every old id (with the cover art choice it had) to its replacement.
- `src/lib/book/themes.ts`: themes and their template ids.
- `src/components/site/sample-design.ts`: sample flavours and lead pictures per template.
- `src/lib/occasions.ts`: occasion copy (two lines to watch, and possible Friends and Recipes occasions).
- `src/lib/book/templates-data/travel-magazine.ts`: Travel magazine data.
- `src/lib/book/templates-data/namibia-sample-magazine.ts`: kept as a website sample.
- `src/lib/book/templates-data/portrait-gallery.ts`: Portrait gallery data.
- `src/lib/book/templates-data/childrens-story-book.ts`: the new Children's story book.
- `src/lib/book/templates-data/family-cookbook.ts`: the new Family cookbook.
- `src/lib/book/templates-data/school-yearbook.ts`: the School or club yearbook.
- `docs/template-audit-words.md`: names, words and mapping.
- `docs/template-audit-reuse.md`: what code the cuts remove.


## Data and API
Stored drafts and account projects keep `templateId`; the alias map is the migration. No storage change.

## Design rules that apply
`docs/design-language.md` and the wording rules in `docs/template-audit-words.md` section 5 (plain, no slogans, one name per design).

## Tests
Tests to have (the working tree already changes the first two files; check that these cases are covered): every old id resolves to a design; a saved draft with a cut id keeps its look (`hasCustomStyling`, `themeForTemplate`, `selectCoverDesign` do not treat it as unknown); every theme lists only existing ids; the 17 have distinct palettes. Test files: `src/lib/book/design-templates.test.ts`, `src/lib/book/themes.test.ts`, `src/lib/book/sample-templates.test.ts` and `src/lib/book/templates-data/sample-templates.test.ts`.

## How to verify
Acceptance checks (to run when built):
1. Open `/themes`. Must be visible: the categories of the new line-up and 17 designs with the new names, none truncated.
2. Open a draft saved before the change with a cut design (for example Etosha Safari). Must be visible: it opens unchanged and shows its absorbing design's name.
3. Select each design. Must be visible: the editor opens with its cover and pages.
4. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Fewer designs means fewer sample images and less template data to load.

## Known limits
- The audit's own totals do not add up exactly with its table (it says 15 cut, the table cuts more rows); the table is the source and the numbers must be checked when building.
- `docs/template-audit-reuse.md` plans an intermediate set of 25; the 17 of the words audit supersede it.
- The working tree uses 7 categories ("Friends, memorial and albums" is one category), not the 9 of the audit; confirm that this is intended.

## Open questions
- Are the Children's story book and the Family cookbook wanted as new designs (audit section 9)? The request lists them in the 17.
- New occasions for Friends and Recipes?

## Changelog
- 2026-11-28: folder written as planned.
