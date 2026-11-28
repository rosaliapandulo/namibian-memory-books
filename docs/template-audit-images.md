# Template audit: pictures and weight

Read-only audit. No source was changed. Every one of the 25 sample pictures was opened and looked at. Sizes are KB (bytes / 1024) taken from the files on disk. Weight totals come from a small script that applied the mapping below.

## 1. How the previews pick pictures (what the code really does)

- `PHOTOS_BY_SAMPLE` gives each template four pictures by its `sample` group. `LEAD_BY_TEMPLATE` then replaces only slot 1 (the cover, `s1`). It never removes the same picture from slots 2 to 4, so duplicates appear (see section 4).
- The gallery cover is square (`aspect-square` in StudioBook.tsx), not 4:5. A square window cut from a 3:2 picture keeps the middle 67 percent of the width and all of the height. Use `objectPosition` x to move that window.
- Each card on /themes loads the cover (`s1`) plus two spreads of four pages. Page 1 of the first spread uses `s1` again, so the cover picture is shown twice on the same card. Slots `s2`, `s3`, `s4` fill the other pages. So a card = 4 pictures (3 when a duplicate exists).
- The three templates with `interior` (namibia-sample-magazine, magazine-coast, gallery-portraits) ignore all of this and use their own data files. See section 6.
- The `<img>` in StudioBook.tsx and PhotoElement.tsx has no `loading="lazy"` or `decoding="async"`. The /themes page is saved by `LazyMount` (600 px margin), which is the only thing delaying loads.

## 2. What each picture is, and how good it is

New AI pictures (WebP, 1264 x 848, 1376 x 768 for hero). Colour is warm and consistent. No text found in any of them.

| Picture | KB | Subject and colour | Square-cover safety | Verdict |
|---|---|---|---|---|
| wedding.webp | 139 | Couple walking, laughing, golden hour, guests behind | Couple at 42 to 68 percent: safe at centre | Best wedding cover. Faces visible. |
| graduation.webp | 82 | Mother hugging graduate, black gown, blue sky, terracotta shirt | Pair at 35 to 70 percent: safe | Best graduation cover. Namibian-looking setting. |
| birthday.webp | 131 | Girl blowing out "7" candles, four kids and a dad, braai smoke, bunting | Girl at 52 percent, all faces 20 to 90: use x 55 percent | Good. Strong colour (terracotta wall) for orange palettes. |
| baby.webp | 57 | Baby hand holding a finger, mustard muslin, warm | Hands at 40 to 60 percent: safe | Good. Matches yellow palettes. No face. |
| family.webp | 137 | Two grandmothers, three children, braai fire, mesa behind | Spread 10 to 90 percent: needs x 35 percent, loses the man at the fire | Good interior. Risky as cover. |
| hero-album.webp | 129 | Family on a bakkie tailgate with an album, red dune behind | 16:9, group at 35 to 70 percent: safe | Strong. Red dune + people. Also the home page hero. |
| travel.webp | 94 | Four friends, map on a 4x4 bonnet, gravel road, blue-grey hills | Group at 33 to 80 percent: use x 60 percent | Strong travel/road trip cover. |
| memorial.webp | 54 | Framed older man, candle, dried flowers, window light | Frame at 43 to 64 percent: safe | Good for memorial. Quiet. |
| calendars.webp | 89 | Older woman by a window, wall calendar with dunes | Face at 25 to 37 percent: use x 30 percent | Good quiet portrait. |
| prints-and-boxes.webp | 80 | Loose prints, kraft box, wooden table, dark | Prints left, box right: a square cut loses one | Good interior. Dark, matches charcoal. |
| places/spitzkoppe | 141 | Granite arch at sunrise, orange | Arch at centre: safe | Excellent. |
| places/fish-river-canyon | 110 | Canyon at dusk, purple-grey, dark | River bend at 60 percent: use x 60 percent | Good. Dark. |
| places/kolmanskop | 96 | Room filling with orange sand, peeling pastel walls | Window left, door right: x 40 percent | Excellent. |
| places/skeleton-coast | 109 | Grey beach, whale bones, driftwood, fog | Bones right: use x 65 percent | Excellent. Grey. |
| places/swakopmund | 83 | Couple on a foggy jetty, grey-blue | Couple at 49 to 66 percent: safe | Good. Cold, so wrong for "summer". |

Older Unsplash JPGs (1400 px, credited in CREDITS.md):

| Picture | KB | What it really shows | Verdict |
|---|---|---|---|
| dunes.jpg | 144 | NOT dunes. An aerial of the white Deadvlei clay pan with trees and an orange dune edge | Pale. Good for pale covers. Misnamed: a "dunes" cover shows a white pan. |
| deadvlei.jpg | 214 | Two big camelthorn trees, red dune, deep teal sky, saturated | Striking. Main tree at 8 to 65 percent: use x 25 percent. |
| etosha-elephants.jpg | 237 | Black and white: elephant spraying mud, calf, zebras | Only B and W picture. Elephant at 47 to 88 percent: use x 60 percent. |
| zebra-waterhole.jpg | 206 | One zebra drinking, tan water, ratio 1400 x 837 | Graphic. Head at 18 to 30 percent: use x 30 percent. No faces. |
| dune-hikers.jpg | 46 | Tiny hikers on a red ridge, blank white sky (70 percent) | Cheap file, big empty space good for titles. Hikers at 19 to 90 percent: a square cut loses 4 of 11. |
| wedding-sunset.jpg | 101 | Couple in silhouette, dark teal sky, orange horizon | Ageless, no faces, safe at centre. Dark. |
| wedding-field.jpg | 237 | Couple seen from behind in gold grass, sun flare | Warm, very dark. Safe at centre. No faces. |
| baby-foot.jpg | 81 | Newborn foot on white fleece, very pale, yellow dots | Perfect for pale pink and yellow palettes. |
| baby-feet-held.jpg | 155 | Newborn feet in an adult palm, dark sunlit, warm | Moody. Good on dark photo covers. |
| graduation-caps.jpg | 255 | Six graduates tossing caps in front of a salmon and white Russian building | PROBLEM. Cyrillic words and a year are readable on the building. Real people, European setting, red sashes. Breaks the rule "reject anything with text". Not Namibian. Replace. |

Quality notes for the older pictures: they are real, sharp photographs, but they are 1400 px (about 3 to 6 times wider than the 240 px cover they appear in). The three heavy ones (etosha 237, wedding-field 237, graduation-caps 255) have grain that WebP compresses well.

## 3. Today's mismatches, ranked

The 6 worst:

1. **Confetti Pop and Electric Kalahari (birthday)**: cover is graduation-caps. A birthday book opens on graduation gowns, then a zebra, hikers and Deadvlei. birthday.webp exists and is used by neither.
2. **Honour Roll and The Big Day (graduation)**: both use graduation-caps (text on the building). Then they show hikers, Deadvlei and a pale aerial. graduation.webp (the best picture) is unused by both. Both cards share the same cover.
3. **Sunday Table (family)**: cover is a black and white elephant, then hikers and a zebra. A family template with no people. family.webp, hero-album.webp unused.
4. **Little Steps and Tiny Beginnings (baby)**: slot 3 is the elephant and slot 4 is a dune. baby.webp unused. Both cards show the same four pictures.
5. **Golden Vows and Silver Years (wedding)**: identical four pictures (wedding-field, wedding-sunset, dunes, hikers). Slots 3 and 4 are dunes and hikers in a wedding book. wedding.webp unused. Silver Years shows a young couple under "Twenty-five years together".
6. **Cover-Sossusvlei, Cover-Damaraland, Cover-Zambezi, Photo-Etosha (travel)**: Sossusvlei shows the white Deadvlei pan, not red dunes, and uses it for slots 1 and 2. Damaraland (Welwitschia) shows Etosha elephants, the same cover picture as Cover-Etosha and Photo-Etosha. Zambezi (baobab) shows a zebra twice (slots 1 and 4).

Others:
- Quiet Ivory (in baby, wedding, memorial and general) opens on Deadvlei. memorial.webp and calendars.webp unused.
- Ocean Block (teal, "Waves at Walvis Bay", family theme) opens on the Etosha elephant. No sea picture exists. Even swakopmund is cold fog.
- Skeleton Coast Journal and Red Dunes and Charcoal Gallery all show deadvlei, dunes, hikers, zebra: three templates with the same four pictures.
- Photo-Dune-Walk shows dune-hikers on the cover and again at slot 3 (duplicate). Photo-Golden-Hour shows wedding-sunset at slots 1 and 2 (duplicate).
- Cover-Etosha and Cover-Damaraland and Photo-Etosha all have `etosha-elephants.jpg` as cover. Three cards in the travel view show the same cover picture.

## 4. Mapping table (paste into code)

Replaces `PHOTOS_BY_SAMPLE` and `LEAD_BY_TEMPLATE` with one `PHOTOS_BY_TEMPLATE: Record<string, readonly SamplePhoto[]>` giving `[s1 cover, s2, s3, s4]`. Rule for each row: s1 is on the cover and page 1; no picture appears twice in one row. A `*` marks a stand-in until a new picture exists (section 5). The key names are the `SAMPLE_PHOTOS` keys; the new WebPs must be added to `SAMPLE_PHOTOS` and to `photoUrl` (`/samples/<key>.webp`).

| template id | cover s1 | s2 | s3 | s4 | note |
|---|---|---|---|---|---|
| cover-sossusvlei | deadvlei* | hero-album | kolmanskop | travel | red cover; needs red-dune sunrise picture; crop x 100 percent so the dune fills the square |
| cover-deadvlei | dunes | deadvlei | dune-hikers | kolmanskop | pale pan on the cream cover is a perfect match |
| cover-etosha | etosha-elephants | zebra-waterhole | travel | spitzkoppe | caption "elephant at the waterhole" fits; crop x 60 |
| cover-fish-river | fish-river-canyon | spitzkoppe | dune-hikers | travel | brown-red cover harmonises with purple dusk; crop x 60 |
| cover-skeleton-coast | skeleton-coast | swakopmund | fish-river-canyon | travel | blue-grey cover; all cool tones; crop x 65 |
| cover-swakopmund | swakopmund | skeleton-coast | dune-hikers | travel | pale blue cover |
| cover-spitzkoppe | spitzkoppe | hero-album | kolmanskop | travel | orange cover, all warm |
| cover-kolmanskop | kolmanskop | dunes | deadvlei | skeleton-coast | sand-pale cover |
| cover-damaraland | travel* | spitzkoppe | etosha-elephants | dune-hikers | needs Welwitschia picture; Damaraland-like gravel and mountains meanwhile |
| cover-zambezi | family* | etosha-elephants | zebra-waterhole | travel | needs baobab/river picture; family.webp is evening fire light, weak match |
| quiet-ivory | calendars | memorial | prints-and-boxes | baby | neutral, quiet, people-free of travel; works in baby, wedding, memorial, general; crop x 30 |
| charcoal-gallery | etosha-elephants | prints-and-boxes | wedding-sunset | skeleton-coast | dark grey pages: B and W, dark and moody pictures only |
| sunday-table | family | hero-album | birthday | calendars | cream and green; warm family people; crop x 35 |
| golden-vows | wedding-field | wedding-sunset | wedding | prints-and-boxes | gold and cream; golden light |
| silver-years | wedding-sunset* | wedding | calendars | prints-and-boxes | needs older couple picture; "then and now" via prints and calendars |
| little-steps | baby-foot | baby-feet-held | baby | family | cover has yellow dots like the yellow cover |
| red-dunes | hero-album | dune-hikers | deadvlei | travel | red-brown, photo cover; family on red dune |
| skeleton-coast | travel | swakopmund | skeleton-coast | fish-river-canyon | blue-grey, multi-place road trip subtitle; crop x 60 |
| confetti-pop | birthday | family | travel | hero-album | orange-red; terracotta wall matches; crop x 55 |
| honour-roll | graduation-caps* | graduation | family | dune-hikers | navy and gold; needs a clean cap-toss picture; graduation-caps has text |
| electric-kalahari | travel | zebra-waterhole | dune-hikers | hero-album | black and yellow: bold stripes and sand; friends picture for "Big moments" |
| ocean-block | swakopmund* | skeleton-coast | family | travel | teal; needs a sunny beach picture; crop x 55 |
| photo-deadvlei | deadvlei | dunes | dune-hikers | kolmanskop | description "dead trees against dunes" fits; crop x 25 |
| photo-dune-walk | dune-hikers | hero-album | deadvlei | spitzkoppe | removes the duplicate; crop x 20 so four hikers stay |
| photo-etosha | zebra-waterhole | etosha-elephants | travel | spitzkoppe | so Etosha cards do not share the cover; description should say "zebras at the waterhole"; crop x 30 |
| photo-golden-hour | wedding | wedding-field | wedding-sunset | prints-and-boxes | faces plus golden light; removes the duplicate |
| photo-tiny-beginnings | baby-feet-held | baby | baby-foot | family | dark cover picture flows into the dark photo foot |
| photo-big-day | graduation | graduation-caps* | family | hero-album | faces and blue sky on a dark foot |

Magazine templates (`interior`): leave as is, see section 6.

Check on the result: no two cards in one theme share a cover picture, with one exception: Cover-Sossusvlei and Photo-Deadvlei both open on deadvlei.jpg until the red-dune picture (section 5, item 1) exists. Also, travel.webp opens both Cover-Damaraland and Skeleton Coast Journal, which are both in the travel theme: a second stand-in clash until the Welwitschia picture (item 2) exists. It also opens Electric Kalahari (not in the travel theme).

## 5. New pictures still needed (Gemini prompts)

Style block to paste first: see `docs/image-prompts.md` ("Shared style block"). Output WebP, 1264 x 848 or larger, 3:2, no text. These prompts add that "No text" line.

1. Red dune at sunrise, no people (Cover-Sossusvlei, Red Dunes alternative): `[style block] A single red dune crest at sunrise in the Namib, razor-sharp ridge line, deep shadow on one side, clear sky, no people, no text.`
2. Welwitschia (Cover-Damaraland): `[style block] A wide, low, strap-leafed Welwitschia plant on a gravel plain in Damaraland, dry hills behind, soft morning light, no people, no text.`
3. Baobab on the Zambezi (Cover-Zambezi): `[style block] A huge baobab tree on a green riverbank at sunset with a wooden mokoro boat on calm brown water, no people, no text.`
4. Sunny coast (Ocean Block): `[style block] Turquoise Atlantic surf and a flamingo-lined lagoon near Walvis Bay on a bright summer morning, a few people paddling in the shallows, no text.`
5. Older couple (Silver Years): `[style block] A couple in their sixties dancing slowly in a sunlit lounge, their faces warm and relaxed, soft rose and grey tones, nobody looking at the camera, no text.`
6. Cap toss, Namibian setting (Honour Roll, Big Day): `[style block] Four young graduates in plain black gowns throwing their caps in the air outside a low modern sandstone building, blue sky, aloe plants, no signs, no writing on the building.`
7. Toddler face and first steps (Baby): `[style block] A one-year-old taking first steps across a wooden floor toward a parent's outstretched hands, face smiling, soft window light, no text.`
8. Adult birthday (Birthday, Friendship): `[style block] Six adult friends laughing around a braai at dusk with drinks, fairy lights in an acacia tree, candid, no one looking at the camera, no text.`
9. Optional: colour elephants at a waterhole (Etosha): `[style block] Two elephants at an Etosha waterhole at golden hour, dust in the air, no people, no text.`

Priority: 6, 8, 7, 1, 2, 3, 4, 5, 9.

## 6. Interior (magazine) templates

- namibia-sample-magazine: s1 spitzkoppe, then hero, calendars, birthday, graduation, baby, prints, travel, family, kolmanskop, fish-river, swakopmund, skeleton-coast, memorial, wedding. Fifteen pictures, 1,557 KB for the whole book. Good use of the new set.
- magazine-coast "The Long Road": 10 pictures (skeleton-coast, fish-river, spitzkoppe, kolmanskop, swakopmund, travel, hero, prints, calendars, family), 1,084 KB. Fine.
- gallery-portraits: 7 pictures (wedding, family, hero, birthday, graduation, baby, memorial), 741 KB. It is listed under Memorial, yet the cover is wedding.webp. Suggest memorial.webp as `s1` for this template (it is `s7` now). That is a data change in `templates-data/gallery-portraits.ts`, not in the preview code.

## 7. Weight of the gallery previews

Library on disk: 25 pictures, 3,233 KB. Old JPGs 1,676 KB (10 files), new WebPs 1,557 KB (15 files).

Per card today: 4 pictures (3 for four cards with duplicates), 340 to 720 KB per card, average about 590 KB for the 28 non-interior cards. Heaviest: Confetti Pop and Electric Kalahari 721 KB (graduation-caps 255 + zebra 206 + deadvlei 214 + hikers 46); Etosha, Damaraland, Sunday Table, Ocean Block, Photo-Etosha 633 KB. Lightest: Photo-Golden-Hour 392 KB.

Distinct pictures loaded today by the whole gallery (non-interior): 15 (the ten old JPGs plus 5 places), 2,223 KB. Adding the three magazine templates raises it to all 25, 3,233 KB. The five new people pictures and the people-WebPs are only reached through the three magazines today.

Proposed mapping: 25 distinct pictures, 3,233 KB, sum over cards 13,950 KB if nothing were cached (28 cards). Browser caching means the real download is the distinct total. The point of the new map is relevance, not weight. A card still costs about 400 to 680 KB.

Page weight is dominated by size, not count. Cover = 240 px at most (`max-w-[240px]`, and `w-1/2` in the theme row); a spread page is about 100 px. A 1264 or 1400 px picture is 5 to 10 times what is drawn.

Recommendation:
- Yes, replace the ten older JPGs with WebP. Do not re-use the 1400 px JPG; also do not re-compress the AI WebPs only by quality, resize them.
- Make preview-size copies: 640 px wide WebP, quality about 70. Estimated 25 to 45 KB each (estimate from typical WebP ratios for these subjects; not measured). 25 pictures would then weigh about 0.8 to 1.0 MB in total, and a card about 100 to 180 KB. Keep the full-size versions only where the editor or the sample book viewer needs them (flip-through, magazine pages).
- Put them in `public/samples/thumb/` and let `photoUrl` return the thumb for previews, the large file for the flip view. Update the `SAMPLE_PHOTOS` width and height to 640 x 427 for the thumbs.
- Add `loading="lazy"` and `decoding="async"` to the cover and page `<img>` in StudioBook.tsx and PhotoElement.tsx. This matters for the preview dialog and the sample books that are not behind `LazyMount`.
- Fix `credits`: CREDITS.md says "resized to 1400 px wide"; update after conversion.

## 8. Loading budget on a slow connection

Assumptions: 3G-class link of about 400 kbit/s effective (50 KB/s), 1.5 MB for the app shell already loaded.

| Case | Today | After thumbs and lazy |
|---|---|---|
| First screen of /themes, 4 cards in view plus margin (about 8 cards with the 600 px margin) | 8 x 590 = about 4.7 MB (distinct maybe 3 MB), about 60 to 90 s | about 8 x 140 = 1.1 MB (distinct about 0.6 MB), about 12 to 20 s |
| Whole /themes list (all 28 cards, distinct) | 2.2 MB to 3.2 MB, about 45 to 65 s | about 0.8 to 1.0 MB, about 16 to 20 s |
| One flip-through of a magazine | 0.7 to 1.6 MB | same (full size is acceptable here, only on click) |

Budget to adopt:
- First visible set of cards: under 600 KB total, a usable first card under 3 seconds on 3G.
- Per preview picture: 50 KB maximum, 640 px wide.
- Whole library of preview thumbs: under 1.1 MB.
- Hero image: keep under 250 KB (it is 129 KB now).
- Show the template name and the palette colour as a flat background before the picture arrives so the card is never blank (`LazyMount` already reserves `minHeight` 260).

## 9. Pictures used nowhere

Today (non-interior previews, `PHOTOS_BY_SAMPLE` and `LEAD_BY_TEMPLATE`): ten new people pictures are not used by any single-template preview: baby, birthday, calendars, family, graduation, hero-album, memorial, prints-and-boxes, travel, wedding. They are reached only through the three magazine templates (namibia-sample-magazine uses all 15 new ones). Nothing is in `public/samples` unreferenced anywhere in the code (also `sample-book.ts` lists them all).

Other leftovers outside `public/samples`: `src/assets/occasion-*.jpg`, `covers-stack.jpg` (94 to 168 KB each, 7 files, 886 KB) are still imported by `StudioTemplatePreview.tsx` as `DESIGN_SAMPLES`. They are only used by DesignGallery as `SAMPLES`. They are old stock images of finished books, and the file comment says previews no longer use finished-book photos; check whether they can be deleted.

With the proposed mapping every one of the 25 pictures is used by at least one template; `memorial` only once (quiet-ivory), `birthday` twice, `graduation` twice.

## 10. Code changes this implies (for whoever implements)

1. Add the 15 new keys to `SAMPLE_PHOTOS` and a `photoUrl` that handles `/samples/<key>.webp` for the ten top-level WebPs (today only `places/` is WebP; everything else is `.jpg`).
2. Replace `PHOTOS_BY_SAMPLE` + `LEAD_BY_TEMPLATE` by the table in section 4. Keep `PHOTOS_BY_SAMPLE` as the fallback for any future template.
3. Add a test that no row has a duplicate and no two templates in one theme share `s1` (extend `sample-templates.test.ts`).
4. Optional: let the table carry a crop (`x`) per cover so the square window keeps the subject.
