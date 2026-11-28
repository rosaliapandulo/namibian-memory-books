# Template line-up

The owner approved 17 templates on 28 Nov 2026. This replaces the 31 designs listed in `template-audit-words.md`. Source: `src/lib/book/design-templates.ts`. Old ids still work (see Aliases).

## 1. The 17 templates

| # | Id | Name | Category | Pages come from |
| --- | --- | --- | --- | --- |
| 1 | `cream-gold-wedding` | Cream and gold wedding book | Weddings and anniversaries | layouts |
| 2 | `soft-rose-anniversary` | Soft rose anniversary book | Weddings and anniversaries | layouts |
| 3 | `pale-pink-baby` | Pale pink baby book | Babies and children | layouts |
| 4 | `childrens-story-book` | Children's story book | Babies and children | stored pages (new) |
| 5 | `orange-cream-birthday` | Orange and cream birthday book | Birthdays | layouts |
| 6 | `navy-gold-graduation` | Navy and gold graduation book | School and graduation | layouts |
| 7 | `school-yearbook` | School or club yearbook | School and graduation | stored pages (new) |
| 8 | `cream-green-family` | Cream and green family book | Family and heritage | layouts |
| 9 | `family-cookbook` | Family cookbook | Family and heritage | stored pages (new) |
| 10 | `dune-red-travel` | Dune red travel book | Travel and Namibia | layouts, 5 cover art choices |
| 11 | `coast-travel` | Coast travel book | Travel and Namibia | layouts, 3 cover art choices |
| 12 | `bush-green-travel` | Bush green travel book | Travel and Namibia | layouts, 2 cover art choices |
| 13 | `travel-magazine` | Travel magazine, blue-grey and sand | Travel and Namibia | stored pages |
| 14 | `yellow-black-friends` | Yellow and black friends book | Friends, memorial and albums | layouts |
| 15 | `white-memorial` | White memorial book | Friends, memorial and albums | layouts |
| 16 | `charcoal-album` | Charcoal photo album | Friends, memorial and albums | layouts |
| 17 | `portrait-gallery` | Portrait gallery, dark pages | Friends, memorial and albums | stored pages |

The seven categories replace the eight old ones. "Minimalist and elegant" and "Modern and bold" are gone: they described looks, not occasions.

Cover titles, subtitles, back titles and the six sample captions of each template are in the code (`coverTitle`, `cover.subtitle`, `backTitle`, `captions`) and follow `template-audit-words.md`, with these changes made when checking the copy for invented facts:

| Audit wording | Now | Why |
| --- | --- | --- |
| Gran's handwriting | A recipe in handwriting | invents a relative |
| The one who is always late | A laugh together | invents a fact about a person |
| Our home for the week | Where we stayed | invents a length of stay |
| Cold wind, warm jackets | Wind off the sea | claims weather |
| Fish for lunch | Lunch by the water | claims a meal |
| Three generations | Young and old together | claims who is in the photo |
| Back title "The end" on the charcoal album | End of the album | "The end" is the story book's closing line, and back titles must differ |

The cover of a new book shows the plain cover title ("Our wedding") instead of the template name; the editor starts every book with the template name as its title, and `selectCoverDesign` swaps it for the cover title when it is still unchanged.

## 2. Aliases

Every one of the 31 old ids resolves through `src/lib/book/template-aliases.ts`. A saved book keeps its stored colours, pages and old `templateId`; a link with an old id opens the new template.

| Old ids | Now |
| --- | --- |
| golden-vows, photo-golden-hour | cream-gold-wedding |
| silver-years | soft-rose-anniversary |
| little-steps, photo-tiny-beginnings | pale-pink-baby |
| confetti-pop | orange-cream-birthday |
| honour-roll, photo-big-day | navy-gold-graduation |
| ocean-block | school-yearbook |
| sunday-table | cream-green-family |
| red-dunes, photo-dune-walk, photo-deadvlei | dune-red-travel |
| cover-sossusvlei, cover-deadvlei, cover-spitzkoppe, cover-kolmanskop, cover-damaraland | dune-red-travel with that cover art |
| skeleton-coast | coast-travel |
| cover-skeleton-coast, cover-swakopmund, cover-fish-river | coast-travel with that cover art |
| photo-etosha | bush-green-travel |
| cover-etosha, cover-zambezi | bush-green-travel with that cover art |
| magazine-coast, namibia-sample-magazine | travel-magazine |
| electric-kalahari | yellow-black-friends |
| quiet-ivory | white-memorial |
| charcoal-gallery | charcoal-album |
| gallery-portraits | portrait-gallery |

`getInteriorData(id)` looks up stored pages by the id a book was saved with. The Namibia sample magazine is no longer a gallery template (it stays on the `/sample-book` page), but a saved book that used it still finds its own 15 pictures.

## 3. Cover art

The ten Namibia destination covers are now cover art choices of the three travel templates (`coverArt` on the template). The art keeps the template's pages and paper colours and changes the cover colour and the drawing. `/themes` shows a "Cover art" row on those cards. A choice links with its old id (`linkId`), for example `cover-etosha`, which `getDesignTemplate` turns into bush-green-travel with the elephant art. Their subtitles no longer name a place.

## 4. Pictures per template (cover, then five inside)

| Template | Pictures |
| --- | --- |
| cream-gold-wedding | wedding, wedding-field, wedding-sunset, prints-and-boxes, older-couple, family |
| soft-rose-anniversary | older-couple, wedding, calendars, prints-and-boxes, wedding-sunset, family |
| pale-pink-baby | baby-foot, baby-feet-held, baby, toddler-first-steps, family, prints-and-boxes |
| orange-cream-birthday | birthday, adult-birthday-friends, family, hero-album, travel, prints-and-boxes |
| navy-gold-graduation | graduation-cap-toss, graduation, family, hero-album, prints-and-boxes, calendars |
| cream-green-family | family, hero-album, birthday, calendars, older-couple, prints-and-boxes |
| dune-red-travel | red-dune-crest-sunrise, dune-hikers, deadvlei, travel, hero-album, kolmanskop |
| coast-travel | skeleton-coast, swakopmund, walvis-bay-coast, travel, fish-river-canyon, dunes |
| bush-green-travel | etosha-elephants, zebra-waterhole, zambezi-baobab, travel, welwitschia, spitzkoppe |
| yellow-black-friends | adult-birthday-friends, travel, dune-hikers, hero-album, zebra-waterhole, birthday |
| white-memorial | memorial, calendars, prints-and-boxes, older-couple, baby, family |
| charcoal-album | prints-and-boxes, etosha-elephants, wedding-sunset, skeleton-coast, memorial, fish-river-canyon |

Cover art choices lead with their own picture: dunes red-dune-crest-sunrise, dead trees dunes, rock arch spitzkoppe, house of sand kolmanskop, desert plant welwitschia, shipwreck skeleton-coast, lighthouse swakopmund, canyon fish-river-canyon, elephant etosha-elephants, baobab zambezi-baobab.

Stored-page templates bring their own pictures: story book (toddler-first-steps, hero-album, family, baby, birthday), cookbook (family, older-couple, calendars, birthday, prints-and-boxes), yearbook (graduation-cap-toss, graduation, adult-birthday-friends), travel magazine and portrait gallery as before.

Rules, all tested (`template-lineup.test.ts`): six different pictures per row; the cover picture is never repeated on page 1 of a card and no picture shows twice on one card; no two covers in one theme share a picture. A card draws its pages from the five inside pictures and only takes a layout that leaves a picture for each later page, so a card shows fewer small-photo layouts (for example a grid of four) than the flip-through does.

Weight: every sample picture has a 640 px WebP copy in `public/samples/thumb/` (50 KB at most; 800 KB for all 32). Cards use the copies; the flip-through dialog, the home page sample and the editor use the full files. A card is under 250 KB. The old 1400 px JPGs stay in place because the "try a sample photo" feature still offers them.

The eight new AI pictures (Gemini, 28 Nov 2026) are in `public/samples/` and credited in `public/samples/CREDITS.md`. `graduation-caps.jpg` (readable Cyrillic text and a year) is deleted.

## 5. Placeholder words

When a customer applies a template to a book that already has photos (`applyDesignTemplate`):

- Layout templates: a page that has a place for words and no words gets "A moment we want to keep." Words the customer wrote are kept. A book with no photos gets none.
- Stored-page templates: each sample text becomes one generic line by its kind (title, label, body, caption, quote, list; see `placeholder-words.ts`). Notes about the sample or AI, and lists of page numbers, are removed. The sample story and sample captions never appear.

Placeholder words are real text. If a customer leaves them, they print. Say so in the editor help if the owner wants a warning.

## 6. What was cut and why

- 10 destination covers, 3 Namibia photo covers, Red Dunes: the same book with a different cover. Now cover art on three travel templates.
- Golden Hour, Tiny Beginnings, The Big Day: same job as Golden Vows, Little Steps, Honour Roll.
- Skeleton Coast Journal: folded into the coast travel book; its invented route subtitle is gone.
- Namibia Sample Magazine: overlaps the travel magazine and family book. Kept only on `/sample-book`.
- Dead code: `templates.ts` (old 8-template list), `design.ts`, `BookViewer.tsx`, `TemplateCoverPreview.tsx`, the six `occasion-*.jpg` stock images that the old previews used, the `FLAVOURS` table and the clip-art stickers on sample pages (they sat on top of photos). The `BookDesign` type in `types.ts` is no longer imported anywhere and can go later.

## 7. Adding a template

Add it to `DESIGN_TEMPLATES`, list it in a theme in `themes.ts` (or its Select button does nothing), add a row to `PHOTOS_BY_TEMPLATE`, and give it six captions. For stored pages, add a builder (see `sample-book-new.ts`) and run `WRITE_SAMPLE_TEMPLATES=1 npx vitest run src/lib/book/templates-data`.
