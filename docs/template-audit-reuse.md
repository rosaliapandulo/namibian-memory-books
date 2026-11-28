# Template audit: REUSE angle

Read-only audit of `src/lib/book/design-templates.ts` (31 entries), `templates.ts`, `themes.ts`, `components/site/sample-design.ts` and `StudioTemplatePreview.tsx`. Colours are oklch `L C H`; palette order is paper / ink / accent / cover / coverText.

## 1. Inventory

Counts: 10 destination `cover-*`, 12 named designs, 6 `photo-*`, 3 stored-page magazines = 31.

### 1a. Ten destination covers (built by `destination()`)

Shared by all ten: category Travel & Namibia; paper `.96 .02 70`, ink `.3 .05 40`, accent `.58 .13 40`; cover style `minimal`, font serif, placement bottom; layouts `full, two-rows, full-caption, feature-left`; back title "Until next time, Namibia"; sample key `travel`; cover items are two decorations: a `wc-<place>` clip art (x18 y7 w64 h60) plus a `line` rule. Photos are the `travel` set (deadvlei, dunes, dune-hikers, zebra-waterhole) with s1 replaced by the lead below.

| id | name | cover colour / coverText | subtitle | clip colour | sampleCaption | lead photo (s1) |
|---|---|---|---|---|---|---|
| cover-sossusvlei | Sossusvlei Dunes | `.55 .14 38` / light | Sossusvlei · Namib Desert | ivory | Sunrise on Dune 45 | dunes (also s2, a repeat) |
| cover-deadvlei | Deadvlei | `.93 .03 80` / dark | Deadvlei · Namib-Naukluft | ink | Deadvlei, Namib-Naukluft | deadvlei |
| cover-etosha | Etosha Safari | `.5 .07 130` / light | Etosha National Park | ivory | Waterhole at dusk | etosha-elephants |
| cover-fish-river | Fish River Canyon | `.4 .08 25` / light | Fish River Canyon · Ai-Ais | ivory | Edge of the canyon | fish-river-canyon |
| cover-skeleton-coast | Skeleton Coast Wreck | `.38 .05 225` / light | Skeleton Coast | ivory | Skeleton Coast | skeleton-coast |
| cover-swakopmund | Swakopmund Lighthouse | `.9 .04 220` / dark | Swakopmund · Atlantic coast | ink | A day on the coast | swakopmund |
| cover-spitzkoppe | Spitzkoppe Arch | `.5 .1 55` / light | Spitzkoppe · Damaraland | ivory | Camping under the arch | spitzkoppe |
| cover-kolmanskop | Kolmanskop Ghost Town | `.82 .06 85` / dark | Kolmanskop · Lüderitz | ink | Sand in every room | kolmanskop |
| cover-damaraland | Damaraland Welwitschia | `.6 .08 160` / light | Damaraland · Twyfelfontein | ivory | A plant that outlives us all | etosha-elephants (no welwitschia photo exists) |
| cover-zambezi | Zambezi Baobab | `.35 .06 150` / light | Zambezi Region · Caprivi | gold | Evening on the river | zebra-waterhole (also s4, a repeat) |

Gallery rendering: `sampleTint` uses the cover colour for the placeholder art; `destinationFlavour()` builds the interior from the place's clip, `line-sunburst`, `st-welwitschia`, captions [own caption, "Golden hour, long shadows", "The road we took"], colour terracotta, no border. Interior clip art is therefore the same for ten books apart from one slot.

### 1b. Twelve named designs (hand-written object literals)

| id | category | palette (paper / ink / accent / cover / coverText, italic) | cover style, font, placement | subtitle | back title | layouts | sampleCaption | sample (photos) |
|---|---|---|---|---|---|---|---|---|
| quiet-ivory | Minimalist | `.99 .004 85` / `.25 .01 60` / same as ink / `.97 .01 85` / ink | minimal, serif, center | Selected moments | "" | framed, full, two-columns, framed | A quiet afternoon | covers (deadvlei, dunes, dune-hikers, etosha) |
| charcoal-gallery | Minimalist | `.24 .005 60` / `.95 .005 80` / `.8 .02 80` / `.2 .005 60` / `.95` | photo, sans, bottom | Photographs | "" | full, framed, two-rows, full | Light and shadow | travel |
| sunday-table | Family | `.97 .012 110` / `.32 .03 140` / `.58 .06 145` / `.55 .05 145` / `.97` | editorial, serif, bottom | Stories worth keeping | Made with love | full-caption, grid-4, feature-left, two-columns | Everyone around the table | family (etosha, dune-hikers, zebra, dunes) |
| golden-vows | Weddings | `.975 .012 85` / `.32 .03 60` / `.7 .1 80` / `.93 .025 85` / `.4 .06 70`, italic | linen, serif, bottom | The day we said yes | Forever starts here | framed, full, two-columns, full-caption, feature-left | Our first dance | wedding (wedding-field, wedding-sunset, dunes, dune-hikers) |
| silver-years | Weddings | `.97 .006 20` / `.33 .02 20` / `.7 .06 15` / `.82 .04 18` / `.3 .03 20`, italic | editorial, serif, bottom | Twenty-five years together | Still us | full-caption, two-rows, framed, two-columns | Then and now | wedding |
| little-steps | Baby | `.985 .012 60` / `.42 .04 30` / `.78 .08 30` / `.9 .05 70` / `.42 .05 35`, italic | editorial, serif, bottom | Our first year together | Hello, little one | framed, two-rows, full-caption, feature-left | First smile | baby (baby-feet-held, baby-foot, etosha, dunes) |
| red-dunes | Travel | `.96 .02 70` / `.3 .05 40` / `.58 .13 40` / `.55 .13 40` / `.97 .015 80` | photo, serif, bottom | Sossusvlei | Until next time, Namib | NAMIBIA_LAYOUTS | Sunrise over the dunes | travel |
| skeleton-coast | Travel | `.95 .02 85` / `.3 .03 240` / `.5 .05 230` / `.42 .04 235` / `.95 .02 85` | editorial, sans, bottom | Swakopmund · Etosha · Windhoek | The road is the destination | feature-left, full-caption, grid-4, two-columns | Mile 108 | travel |
| confetti-pop | Birthdays | `.985 .012 80` / `.3 .05 20` / `.68 .17 28` / `.72 .15 30` / `.99` | editorial, sans, bottom | Here's to you | Make a wish | grid-4, full-caption, two-columns, feature-left | Blowing out the candles | birthday (graduation-caps, zebra, dune-hikers, deadvlei) |
| honour-roll | Graduation | `.98 .005 250` / `.28 .06 260` / `.72 .11 80` / `.28 .07 262` / `.88 .08 85` | linen, serif, bottom | The hard work paid off | The future starts here | full-caption, two-columns, feature-left, framed | Cap in the air | graduation (caps, dune-hikers, deadvlei, dunes) |
| electric-kalahari | Modern | `.98 .01 90` / `.18 .01 60` / `.8 .16 80` / `.82 .16 82` / `.18 .01 60` | editorial, sans, bottom | Big moments | "" | full, grid-4, two-rows, feature-left | Birthday | birthday (note: graduation-caps leads a birthday sample) |
| ocean-block | Modern | `.97 .01 200` / `.25 .04 220` / `.55 .1 200` / `.45 .09 205` / `.97 .01 200` | photo, sans, bottom | Summer on the coast | "" | two-columns, full, grid-4, full-caption | Waves at Walvis Bay | family (etosha elephants lead a coast book) |

### 1c. Six photo covers (built by `photoCover()`)

Shared: paper `.975 .01 80`, ink `.28 .02 50`, cover `.22 .02 50`, coverText `.97 .01 85`, italic true; cover style photo, serif, bottom. Only the accent, text and lead photo change.

| id | category | accent | subtitle | back title | layouts | sampleCaption | sample / lead |
|---|---|---|---|---|---|---|---|
| photo-deadvlei | Travel | `.65 .14 45` | Deadvlei · Namib-Naukluft | Until next time, Namibia | NAMIBIA_LAYOUTS | Deadvlei, Namib-Naukluft | travel / deadvlei |
| photo-dune-walk | Travel | `.62 .14 40` | Sossusvlei · first light | Until next time, Namibia | NAMIBIA_LAYOUTS | Climbing before the heat | travel / dune-hikers (also s3, a repeat) |
| photo-etosha | Travel | `.6 .02 80` | Etosha National Park | Until next time, Namibia | NAMIBIA_LAYOUTS | Waterhole at dusk | travel / etosha-elephants |
| photo-golden-hour | Weddings | `.72 .11 75` | Forever begins | Forever starts here | full, framed, two-columns, full-caption, feature-left | The first dance | wedding / wedding-sunset |
| photo-tiny-beginnings | Baby | `.75 .08 35` | The first weeks | Hello, little one | framed, full, full-caption, feature-left | First hello | baby / baby-feet-held |
| photo-big-day | Graduation | `.7 .1 80` | Graduation | Proud of you | full-caption, two-rows, framed, feature-left | Cap in the air | graduation / graduation-caps |

### 1d. Three stored-page magazines (`templates-data/*.ts`, 20 pages each, generated by `sample-templates.test.ts` with WRITE_SAMPLE_TEMPLATES=1)

| id | name | category | palette | cover (style, font, placement, title, subtitle) | back title | layouts used | sample |
|---|---|---|---|---|---|---|---|
| namibia-sample-magazine | Namibia Sample Magazine | Travel | identical to photo-deadvlei (`.975 .01 80`, ink `.28 .02 50`, accent `.65 .14 45`, cover `.22 .02 50`) | photo, serif, bottom, "Our Namibia", Spitzkoppe · Kolmanskop · Swakopmund | Until next time, Namibia | title-page, full x2, full-caption x4, framed, two-rows, magazine, memory-details, one-story, one-title, one-whitespace, quote-photo, text x5 | own images: 5 AI place pictures plus 10 shop `/samples/*.webp` images |
| magazine-coast | Coast Magazine | Travel | identical to skeleton-coast (`.95 .02 85`, `.3 .03 240`, `.5 .05 230`) | editorial, sans, bottom, "The Long Road", Five places on one road | The road is the destination | full x3, full-caption x2, grid-4, magazine, memory-details, one-story, one-title, quote-photo, travel-collage, text x7 | 5 AI place pictures plus family, hero-album, travel, calendars, prints-and-boxes |
| gallery-portraits | Charcoal Gallery Portraits | Minimalist | identical to charcoal-gallery | photo, sans, bottom, "Portraits", A quiet gallery of people | "" | full x6, full-caption x2, one-whitespace x3, two-columns, title-page, text x7 | baby, birthday, family, graduation, hero-album, memorial, wedding `.webp` |

`DesignTemplate.layouts` for the three magazines is a hand-copied list (NAMIBIA_LAYOUTS, skeleton-coast's four, charcoal's four) used only if the stored pages are ignored. `sampleCaption` is the first page text.

## 2. Themes (themes.ts) and the older BookTemplate list

11 themes. Template membership (a template can sit in several themes):

| theme | templateIds |
|---|---|
| baby | photo-tiny-beginnings, little-steps, quiet-ivory |
| first-birthday | little-steps, confetti-pop |
| birthday | confetti-pop, electric-kalahari |
| wedding | photo-golden-hour, golden-vows, silver-years, quiet-ivory, charcoal-gallery |
| anniversary | photo-golden-hour, silver-years, golden-vows |
| graduation | photo-big-day, honour-roll, electric-kalahari |
| family | sunday-table, ocean-block, namibia-sample-magazine |
| travel | 3 photo-* places, red-dunes, skeleton-coast, ocean-block, all 10 cover-*, namibia-sample-magazine, magazine-coast (18 of the 31) |
| friendship | confetti-pop, ocean-block, electric-kalahari |
| memorial | quiet-ivory, silver-years, charcoal-gallery, gallery-portraits |
| general | quiet-ivory, charcoal-gallery, sunday-table, gallery-portraits |
| other | electric-kalahari, ocean-block, quiet-ivory |

Every template is in at least one theme. Most reused: quiet-ivory (5 themes), electric-kalahari (4), ocean-block (4). first-birthday and anniversary and friendship are only re-orderings of other themes' templates. `/themes` with no theme shows all 31.

Older list `src/lib/book/templates.ts` (`TEMPLATES`, 8 entries: ivory-vows, desert-romance, confetti, cap-and-gown, little-dune, road-trip, kitchen-table, gallery; 167 lines): NOT used by the studio. Its only consumer is `design.ts` `createDesign()`, and nothing calls `createDesign`. The other readers of `design.ts` (`DEFAULT_CROP`) are `TemplateCoverPreview.tsx`, which nothing imports, and `BookViewer.tsx` (134 lines), which nothing imports. Only the `BookTemplate` TYPE in `types.ts` is still live, because `BookPage.tsx` and `StudioBook.tsx` build a `BookTemplate` from the studio palette (`paletteTemplate`). `lib/notifications/templates` is an unrelated email module.

## 3. Gallery rendering

- Plain templates: `StudioTemplatePreview` draws `sampleCover()` (template.cover with colour "template", title = template name, subtitle, imageId s1) with `sampleImages()` (4 photos from `PHOTOS_BY_SAMPLE[sample]`, s1 overridden by `LEAD_BY_TEMPLATE`). `buildSampleDesign()` makes an 8-page book from the template's layouts and `FLAVOURS` (clips, 3 captions, clip colour, border).
- Stored-page templates (`interior`): `sampleInteriorPages`, `buildSampleDesign`, `sampleImages` and `sampleCover` all return early with the stored data, so FLAVOURS is never read for them.
- FLAVOURS has 20 explicit entries. Dead ones: `namibia-sample-magazine`, `magazine-coast`, `gallery-portraits` (early-returned). Near-copies: the six `photo-*` entries all use `["line-flourish"]` with a thin border; `photo-golden-hour`, `photo-tiny-beginnings`, `photo-big-day` repeat the captions of golden-vows, little-steps, honour-roll word for word; `red-dunes` captions "Sunrise over the dunes / Climbing before the heat" duplicate photo-dune-walk. The ten covers go through `destinationFlavour()`; no per-place entries exist.
- `sampleTint()` special-cases `id.startsWith("cover-")`; `destinationFlavour` and tint both depend on that id prefix.

## 4. Duplication findings

1. Ten destination covers share one interior (palette, layouts, back title, sample key, captions 2 and 3, clip list) and differ only by cover colour, one `wc-*` clip, subtitle, one caption and one photo. Fifteen templates (10 covers, 3 Namibia photo covers, red-dunes, namibia-sample-magazine) use the same `NAMIBIA_LAYOUTS` and the "Until next time, Namibia" family of back titles (14 exact, 1 "Namib").
2. Four Sossusvlei books: cover-sossusvlei, red-dunes (same paper/ink/accent; cover `.55 .13 40` vs `.55 .14 38`; coverText identical), photo-dune-walk (Sossusvlei, same layouts and back title), plus the Namibia magazine. Same for Deadvlei (cover-deadvlei and photo-deadvlei share subtitle, caption, lead photo) and Etosha (cover-etosha and photo-etosha share subtitle, caption "Waterhole at dusk", lead photo). Photo versus clip-art is already a cover-style choice the customer can change.
3. Three stored magazines copy another design's palette exactly: namibia-sample-magazine = photo-deadvlei, magazine-coast = skeleton-coast, gallery-portraits = charcoal-gallery (the last two also copy layouts). `design-templates.test.ts` already excuses this ("variants ... share its palette on purpose").
4. The six `photo-*` entries share paper, ink, cover, coverText, italic and cover style. The three non-Namibia ones are the same occasion as a named design with the same back title and captions: golden-vows/photo-golden-hour, little-steps/photo-tiny-beginnings, honour-roll/photo-big-day.
5. Repeated back titles: "Until next time, Namibia" x14, "Forever starts here" x2, "Hello, little one" x2, "The road is the destination" x2, blank x5 (quiet-ivory, charcoal-gallery, electric-kalahari, ocean-block, gallery-portraits). Repeated captions: "Waterhole at dusk" x2, "Deadvlei, Namib-Naukluft" x2, "Cap in the air" x2, "first dance" x2, "Climbing before the heat" x2.
6. Repeated words: "Namibia"/"Namib" in 15 back titles or subtitles; "first" in four captions and subtitles; "Until next time" in 15.
7. Weak sample wiring: cover-damaraland and cover-zambezi show elephants and a zebra for a welwitschia and a baobab; electric-kalahari (a birthday look) leads with graduation-caps; ocean-block (coast) uses family sample with elephants; cover-sossusvlei and photo-dune-walk each show the same photo twice in four slots.
8. Shared infrastructure that is NOT duplication: `destination()` and `photoCover()` factories, `magazineTemplate()`, `applyDesignTemplate`/`applyInteriorTemplate`, `selectCoverDesign`, `templateToDesign`/`templateImages`, `SAMPLE_PHOTOS`, `placeholderPhoto`, the StudioCoverDisplay renderer, themes' `getThemeTemplates`/`themeForTemplate`. These stay.

## 5. Verdict per template

| id | verdict | reason / what changes / who absorbs |
|---|---|---|
| cover-sossusvlei | KEEP | Used on the home SampleBook. Absorbs red-dunes and photo-dune-walk. Fix repeated dunes photo (s1 = s2). |
| cover-deadvlei | KEEP | Absorbs photo-deadvlei (customer who wants a photo cover switches cover style). |
| cover-etosha | KEEP | Absorbs photo-etosha. |
| cover-fish-river | KEEP | Distinct place. |
| cover-skeleton-coast | KEEP | Distinct place; also takes over the "coast journal" job with magazine-coast. |
| cover-swakopmund | KEEP | Distinct place. |
| cover-spitzkoppe | KEEP | Distinct place. |
| cover-kolmanskop | KEEP | Distinct place. |
| cover-damaraland | REWORK | No matching sample photo (shows elephants). Generate or pick a welwitschia/Twyfelfontein picture, or fold into one "Namibia destinations" template with a place picker if the list is to shrink further. |
| cover-zambezi | REWORK | Shows a zebra for a baobab; add a river/baobab sample picture. |
| quiet-ivory | KEEP | Only plain minimal look; in 5 themes. Optionally give it a back title. |
| charcoal-gallery | CUT | Same palette and layouts as gallery-portraits, which has real pages. Absorbed by gallery-portraits (rename it "Charcoal Gallery"). |
| sunday-table | KEEP | Only green family look. |
| golden-vows | KEEP | Linen/gold wedding. |
| silver-years | KEEP | Anniversary/memorial look. |
| little-steps | KEEP | Baby look. |
| red-dunes | CUT | Palette, layouts, back title equal cover-sossusvlei (a photo cover instead of clip art). Absorbed by cover-sossusvlei. Also the only "Until next time, Namib" typo-variant. |
| skeleton-coast | CUT | Same palette, layouts, back title as magazine-coast and a name that collides with cover-skeleton-coast. Absorbed by magazine-coast (and cover-skeleton-coast). |
| confetti-pop | KEEP | Birthday look. |
| honour-roll | KEEP | Graduation look. |
| electric-kalahari | REWORK | Sample leads with graduation photo for a birthday; caption "Birthday", empty back title, name says Kalahari but copy is generic. Give it its own caption, back title and a modern/bold sample photo; it sits in 4 themes so keep it. |
| ocean-block | REWORK | Coast book uses the family sample (elephants) and has no back title. Switch to travel sample, add back title, keep. |
| photo-deadvlei | CUT | Same subtitle, caption, lead photo as cover-deadvlei; palette equals namibia-sample-magazine. Absorbed by cover-deadvlei. |
| photo-dune-walk | CUT | Sossusvlei again; absorbed by cover-sossusvlei. |
| photo-etosha | CUT | Same subtitle, caption, photo as cover-etosha; absorbed by cover-etosha. |
| photo-golden-hour | REWORK | Real need (photo-cover wedding) but same back title and captions as golden-vows; give it its own back title and captions, and a wedding-tinted paper/cover instead of the shared dark brown. Build it as `golden-vows` plus a cover-style override rather than a separate palette. |
| photo-tiny-beginnings | REWORK | Same as above against little-steps ("Hello, little one" is shared). |
| photo-big-day | REWORK | Same as above against honour-roll; accent `.7 .1 80` almost equals honour-roll `.72 .11 80`. |
| namibia-sample-magazine | REWORK | Keep as the single showcase of a 20-page finished magazine, but give it its own palette (it equals photo-deadvlei) and a customer-facing name ("Our Namibia" or similar); drop its dead FLAVOURS entry. |
| magazine-coast | REWORK | Keep (absorbs skeleton-coast); it only copies skeleton-coast's palette, so fine after the cut; rename "The Long Road" for the gallery and drop dead FLAVOURS entry. |
| gallery-portraits | REWORK | Keep (absorbs charcoal-gallery); rename to "Charcoal Gallery", drop the duplicate layouts list and dead FLAVOURS entry. |

Totals: KEEP 15, REWORK 10, CUT 6. Result: 25 templates (31 minus 6).

## 6. Code removed or simplified by the cuts

Template cuts (6: red-dunes, skeleton-coast, charcoal-gallery, photo-deadvlei, photo-dune-walk, photo-etosha):
- `design-templates.ts`: 6 entries (3 `photoCover(...)` calls and 3 object literals, about 9 lines); `NAMIBIA_LAYOUTS` stays (used by covers and the magazine).
- `themes.ts`: remove ids from travel (5), wedding/memorial/general (charcoal-gallery x3, replaced by gallery-portraits which memorial/general already list).
- `sample-design.ts`: FLAVOURS entries `red-dunes`, `skeleton-coast`, `charcoal-gallery`, `photo-deadvlei`, `photo-dune-walk`, `photo-etosha` (6 lines); `LEAD_BY_TEMPLATE` entries photo-deadvlei, photo-dune-walk, photo-etosha. Also already dead: FLAVOURS `namibia-sample-magazine`, `magazine-coast`, `gallery-portraits`. After this, FLAVOURS is down to about 9 real entries.
- Saved books: any draft with `templateId` of a cut id must map to its absorber (add a small alias map in `getDesignTemplate`), otherwise `hasCustomStyling`, `themeForTemplate` and `selectCoverDesign` treat it as an unknown template.
- Tests: `design-templates.test.ts` and `themes.test.ts` reference ids and counts ("at least 12", distinct palettes); update. `sample-templates.test.ts` stays.
- Note the distinct-palette test already exempts stored-page templates, so after the cut it holds with no exemptions needed for photo-deadvlei.

Dead code removable independently of template choices (verified no importers):
- `src/lib/book/templates.ts` (167 lines, 8 templates).
- `src/lib/book/design.ts` (118 lines: `createDesign`, `makePage`, `DEFAULT_CROP`).
- `src/components/book/BookViewer.tsx` (134 lines) and `src/components/site/TemplateCoverPreview.tsx` (34 lines), both unreferenced. Check their tests (if any) before deleting.
- Keep the `BookTemplate` type in `types.ts` (used by `BookPage`/`StudioBook`); consider renaming to a palette-theme type once `TEMPLATES` is gone.

Simplifications from the reworks (optional, same files):
- Give the destination factory a place list and a `place` picker or at least one shared flavour object, so adding a place is one line; remove the `startsWith("cover-")` id sniffing in `sampleTint` and `flavourOf` by adding `tint` or `flavour` to `DesignTemplate`.
- Make the three remaining `photo-*` variants derive from their named design (`withPhotoCover(base)`), removing the repeated palette literal and FLAVOURS copies.
- Replace the hand-copied `layouts` on the three magazines with `[...new Set(data.pages.map(p => p.layoutId))]` inside `magazineTemplate()`.
