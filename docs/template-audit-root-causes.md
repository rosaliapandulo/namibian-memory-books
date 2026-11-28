# Template gallery audit: root causes (angle: altitude)

Method: looked at /themes in a live browser (All, Baby & newborn; scrolled about two thirds of "All"), /occasions (top of page), then read the data and renderer files that explain what was seen. Strict luxury-editorial lens.

Coverage limits, stated plainly:
- /create with 3 templates: NOT completed. The editor sat on "Opening your book" for over a minute (see root cause 9), so I have no cover/spread observations from inside the editor. I started one fresh scratch book via the Little Steps link (`/create?occasion=baby&template=little-steps&fresh=true`). It never finished opening, so I could not put it away by hand. Check My books for an "Untitled" baby draft and remove it if present.
- /sample-book and one /occasions/{slug} page: not examined in a browser (tab froze). Flip-through dialog: judged from code only (`TemplateFlipDialog.tsx`).
- Shots saved (jpeg, 0.5 scale) in `C:\Users\rosal\AppData\Local\Temp\claude-chrome-screenshots-YP2Rwx\`:
  - S1 `screenshot-1795880754873-113.jpg` (All: Sossusvlei, identical-interior pattern)
  - S2 `screenshot-1795880906816-114.jpg` (Little Steps with elephants inside; Red Dunes cover band)
  - S3 `screenshot-1795880955942-115.jpg` (Golden Vows and Silver Years, same photo)
  - S4 `screenshot-1795880669474-111.jpg` (Baby filter, grey-beige blank cards before mount)
  - S5 `screenshot-1795880420875-109.jpg` (All, blank cards before mount)
  - S6 `screenshot-1795881372415-119.jpg` (/occasions, real lifestyle photos)
  - Unsaved but viewed: Damaraland/Zambezi/Kolmanskop rows, Skeleton Coast Journal / Confetti Pop / Honour Roll / Electric Kalahari rows.

## Verdict in one paragraph

The gallery feels weak not because any single cover is ugly (the watercolour destination covers are actually the best thing in it) but because the system produces *one template, N skins*. A template is a palette plus a cover style plus a list of layout names; the thumbnail interior is not a designed page, it is the same generic layout cycle filled with whatever four stock photos the `sample` key points at. So covers differ, interiors do not, photos contradict the title, and 31 cards pretend to be a range while saying the same thing. The strongest template (Namibia Sample Magazine) proves the fix: stored-page templates with their own pictures and words. Only 3 of 31 are built that way.

## Ranked root causes

### 1. Interiors are generated, not designed; many cards share the same interior (layer: template data + preview builder). Effort L
Evidence: `src/lib/book/design-templates.ts` lines 33-41 (`destination()` gives all 10 Namibian covers `NAMIBIA_LAYOUTS` and one shared interior palette, lines 31-32); `src/components/site/sample-design.ts` lines 52-65 (`sampleInteriorPages` cycles `layouts[i % n]`, caption on even pages, one clip art in a corner); line 49 shows only `template.interior` templates get real pages. Screenshot S1 and the Fish River / Skeleton Coast / Swakopmund / Spitzkoppe rows: ten cards show the same right-hand spread (orange dune cut-out, zebra at a waterhole, empty grey slot).
Why it matters: a customer scanning the grid reads "ten identical books with different front covers". The interior is where the book is actually bought; if it is identical across themes there is nothing to choose between.
Fix: convert templates to stored-page data (the `interior` mechanism already exists in `template-data.ts`) starting with the 8 most-viewed; give each a distinct page rhythm (opener, full-bleed, collage, quote, closer). Until then, at minimum give each destination its own captions, layout order and hero photo for pages 1 to 4.

### 2. Sample photos contradict the template (layer: imagery + sample map). Effort M
Evidence: `StudioTemplatePreview.tsx` lines 54-62 (`PHOTOS_BY_SAMPLE`): baby = baby foot, baby foot, **elephants**, **dunes**; birthday and graduation both lead with `graduation-caps`; wedding pads with dunes and hikers; family leads with elephants. Screenshots: S2 (Little Steps: baby cover, grey elephants and dunes inside), Confetti Pop and Electric Kalahari (birthday covers showing the graduation-gown photo, then Deadvlei trees on page 2), Honour Roll (graduation gown cover, orange dunes inside), Skeleton Coast Journal (cover is Deadvlei at dawn but the title says coast), Damaraland Welwitschia (cover photo is elephants), S3 (Golden Vows and Silver Years: the identical couple photo).
Why it matters: this is the fastest way to look amateur. A birthday book with a graduation photo and a safari scene tells the customer "the templates are unfinished", and it undermines trust in the rest of the shop.
Fix: the sample library is the root cause, not the mapping. Commission or generate 6 to 10 proper images per category (baby, birthday, kids, family braai, wedding, graduation, pets, food, coast) and make `PHOTOS_BY_SAMPLE` category-pure; never pad a set with other categories. If a category has fewer than 4 pictures, repeat them, do not borrow. Add a unit test: every `sample` key's photos carry that key's tag.

### 3. The gallery is a travel gallery with a thin skin of everything else (layer: template data + category structure). Effort M
Evidence: `themes.ts` line 14 lists 18 template ids under Travel; of 31 templates in `DESIGN_TEMPLATES`, 19 are travel or Namibia destinations. Baby has 3 templates, birthday 2, graduation 3, friendship 3 (reused ones), "Other special occasions" reuses `electric-kalahari`, `ocean-block`, `quiet-ivory`. The same template ids recur in many categories (`quiet-ivory` appears in baby, wedding, memorial, general, other), so the "All" view and category views feel recycled.
Why it matters: someone planning a wedding or christening book sees four near-identical Namibian landscapes before they meet a template for them. It reads as a one-trick catalogue.
Fix: (a) in `themes.ts` give every category at least 5 own templates and stop recycling; (b) order "All" by category priority, not by array order; (c) cap destination covers into one "Namibian places" collection with its own sub-grid. 

### 4. Missing categories and templates a real customer expects (layer: template data + theme list). Effort L
Evidence: `BOOK_THEMES` (themes.ts lines 7-18) has 11 themes. None exist for: children's storybook / "my first book", recipe / family cookbook, yearbook / school / sports team, pets, wedding guest book, baby milestones / monthly baby book, Namibian heritage / family tree / oral history, business portfolio / lookbook, retirement / farewell, christening / confirmation, Christmas / year in review. `DesignCategory` (design-templates.ts lines 10-13) hard-codes 8 groups so adding any requires a type change.
Why it matters: search intent ("recipe book", "baby milestone book") fails on arrival; the shop is also where the Namibian-specific edge could win (heritage, farm life, braai, church, school), and today that edge is landscape postcards only.
Fix: add themes in priority order: Baby milestones (monthly layout), Children's storybook, Recipe book, Pets, Wedding guest book, Heritage and family history, Yearbook, Portfolio. Each needs 3 stored-page templates, a special layout (recipe card, milestone grid, guest-book lines) and its own clip art set. Effort per theme M, so L overall.

### 5. Covers are one formula: same placement, same serif title, tiny subtitle, year (layer: cover renderer + template data). Effort M
Evidence: `placement: "bottom"` is on 27 of 31 templates (design-templates.ts). Photo covers use a semi-opaque colour band across the lower photo (S2, Red Dunes: brown box with year, title, tiny subtitle). Destination covers are clip art in a rounded blob plus a tiny line, title, a year, subtitle: the structure is identical across all ten (S1 and the following rows). Year "2026" is auto-printed on every sample cover. Titles use the template name ("Sossusvlei Dunes", "Skeleton Coast Wreck") rather than something a customer would write.
Why it matters: editorial design depends on scale contrast and confident asymmetric placement. Every cover here is centred, bottom-weighted, small type; the year line and subtitle are body-size and add noise. Nothing says "design director".
Fix in cover renderer: add real layout variants (top-left oversized title, vertical spine title, title over full-bleed with no band, split cover, boxed outline, monogram), type scale 2x larger on at least a third of covers, remove the auto year from samples, and let a template choose title treatment (case, tracking, italic). Template data then just selects a variant.

### 6. Flat, close-valued palettes and clip art that clashes with photos (layer: template data + imagery). Effort M
Evidence: palette helper `p(paper, ink, accent, cover, coverText)` (line 28). Interiors are all cream paper with one muted accent (Quiet Ivory, Sunday Table, Golden Vows, Silver Years all nearly the same off-white). Clip art is a mix of watercolour (`wc-`), sticker (`st-`) and line (`line-`) in the same sample spread (sample-design.ts FLAVOURS): e.g. Confetti Pop spread shows sticker icons stuck onto a Deadvlei photo (screenshot Confetti Pop row); Little Steps shows a teddy sticker on a photo of elephants (S2). Watercolour covers sit beside flat teal Ocean Block with no shared logic.
Why it matters: clip art stuck on top of photographs, in three different illustration styles, reads as a kids' app, not a keepsake. Palettes with no strong dark/light contrast make everything look the same on the grid.
Fix: pick one illustration family per template (never mix `st-`, `wc-`, `line-` on one spread); keep clip art off photo corners; give templates at least one dark-paper or tinted-paper interior and one high-contrast accent. Tighten `FLAVOURS` so photo-led templates use none.

### 7. Thumbnails: cover plus a micro-spread that is not the real interior, and truncated names (layer: gallery UI + preview builder). Effort S to M
Evidence: `themes.tsx` lines 130-148: each card renders a cover and two 2-page mini spreads (pages 0-1 and 4-5 for generated templates). Names and descriptions are `truncate` on one line (screenshots: "Swakopmund Light...", "Kolmanskop Ghost ...", "Damaraland Welwit...", "Skeleton Coast Jour...", description "Ancient bare trees on white crac..."). Cards are 2 per row at laptop width, ~390px high, so 31 cards is about 6,000px of scrolling with no sort, no search, no preview of colour palette, no "photos" or "pages" count, no price or size.
Why it matters: names are cut off in the one place customers decide; descriptions are cut off mid-word; the thumbnails look the same (see 1).
Fix: let the name wrap (or shorten the data names to 2 words), show the full description in 2 lines, show a spread at readable size, and add a small label: "12 pages, hardcover, from N$...". Add per-card "Use my photos" preview if the customer already uploaded photos.

### 8. Naming, copy and category order (layer: copy + theme list). Effort S
Evidence: descriptions are written as spec sheets, not promises: "Cream pages, gold details, italic titles", "Pale pink and yellow pages with plenty of space around photos", "Orange-red and cream pages with plain bold headings", "Black and yellow with large headings" (design-templates.ts lines 69-89). Names mix registers: "Sossusvlei Dunes", "Skeleton Coast Wreck" (object captions), "Golden Hour", "Electric Kalahari" (brand names). Category order (themes.ts) is baby, first birthday, birthday, wedding, anniversary, graduation, family, travel, friendship, memorial, general, other: it is a list of occasions with duplicates (baby and first birthday overlap; wedding and anniversary share templates), and the first thing in "All" is a Blank book then ten Namibian landscapes. The flip-through dialog says "Placeholder pictures are shown" (TemplateFlipDialog.tsx line 17) even though the pictures are real stock photos, which is inaccurate and teaches customers the pictures are fake.
Why it matters: copy tells the customer what the pages look like instead of how the book will feel; mixed naming makes the range feel unplanned.
Fix: one naming rule (2 words, evocative, no place suffix unless Namibian), one-line benefit copy ("For the first year, month by month"), merge baby and first birthday, put the strongest 8 templates in a "Featured" group at the top of All, fix the dialog copy.

### 9. The gallery and editor are too heavy to evaluate (layer: preview builder / performance). Effort M
Evidence: every card mounts a full cover and 2 spreads of the real page renderer (`SampleSpread` calls `StudioPageView` per page). With `LazyMount` (rootMargin 600px) several cards mount at once. During this audit the tab repeatedly timed out on screenshots, cards stayed as grey-beige blocks for 30 seconds or more (S4, S5), and `/create` stayed on "Opening your book" for over 60 seconds. Other agents were also using the machine, so this is partly contention, but the gallery is clearly the heaviest screen in the site.
Why it matters: a customer on a mid-range phone sees blank beige squares in the template picker; the quality impression is lost before any design is seen.
Fix: pre-render thumbnails to static WebP per template (build step) and show the live renderer only in the flip dialog. This also makes the thumbnail honest and cacheable. Cuts the page to 31 images.

### 10. Mismatch with the rest of the site (layer: imagery). Effort S
Evidence: /occasions (S6) shows warm, real lifestyle photographs of weddings, family braais, graduation; the template gallery shows grey placeholder blocks and illustrated blobs, with different stock people. The first impression of quality is set on /occasions and then not delivered at /themes.
Fix: reuse the occasion photographs as the hero images inside the corresponding templates' samples (they are already licensed for the site).

## Quick checks against the brief

- Generic placeholder covers: destination covers use art in a blob with the title in the template name; photo covers use stock images. Not placeholder-looking, but formulaic (cause 5).
- Covers that look the same: yes, ten destination covers share one structure; photo covers share one structure (cause 5).
- Mismatched sample photos: yes (cause 2).
- Weak cover typography: small subtitle and year, one serif, bottom placement (cause 5).
- Flat palettes: cream paper everywhere (cause 6).
- Clip art clashing: yes (cause 6).
- Thumbnails not showing real interior: yes for 28 of 31 (cause 1, 7).
- Naming and copy: cause 8.
- Missing categories: cause 4.
- Order and grouping, filters: filters are a category list only; no search, colour, size or style filter (cause 3, 7).
- Flip through: loads the same generated 8-page sample (`buildSampleDesign`), so it repeats the generic interior; copy says "Placeholder pictures" (cause 1, 8).

## Which 3 fixes would most raise perceived quality

1. Fix the sample imagery so every template shows only on-topic photos (cause 2). Effort M. Highest value per hour; a baby book with a baby, a wedding with a couple. Test-guarded.
2. Convert the 8 most visible templates to stored-page interiors with their own pages and words (cause 1) and pre-render static thumbnails from them (cause 9). Effort L but it fixes sameness, speed and honesty together.
3. Cover renderer variants plus type scale (cause 5), with the clip-art discipline from cause 6 (one illustration family per template, none on photos). Effort M. This is what changes the grid's silhouette.

Then add missing categories (cause 4) in the order baby milestones, children's storybook, recipe book, pets, guest book, heritage.
