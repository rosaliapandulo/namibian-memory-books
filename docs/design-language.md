# Namibian Memory Books: design language (proposal)

Status: proposal. Nothing here is applied yet. Scope: tokens, type, components, imagery, accessibility.

## Summary
The current look (ivory paper, espresso ink, terracotta, Cormorant + Jost) is already a good base and is mostly
consistent. The gaps are small: a few hard-coded colours, text under 12px, form fields and buttons under tablet
touch size, low-contrast field borders, and one palette (terracotta) doing every job. This proposal keeps the warm
editorial feel the client chose for the flip book, adds three supporting landscape colours (Atlantic teal, Etosha
dusk, fog) for variety, fixes contrast, and defines one clip-art style so new artwork matches.

## 0. Honest review of today
Consistent: warm ivory/ink/terracotta palette in oklch; Cormorant headings with Jost body; rounded-md cards with
soft warm shadows; the studio (`.studio-*`) reuses the same tokens; flip book and studio feel like one family.
Not consistent:
- Hero headline (home) is Jost uppercase bold, while every other page uses Cormorant display. Two voices.
- `SiteHeader.tsx` line 96 hard-codes a green button (`#2f7d4f`) that exists nowhere else in the palette.
- `text-[10px]`/`text-[11px]` appear in 11 files; the editor rail uses 10px uppercase labels (hard to read, "BACKGR." is truncated).
- Inputs are `h-9` (36px) and `sm` buttons `h-8` (32px): below the 44px tablet target.
- `--input` border (about 1.4:1 on the page) fails the 3:1 rule for form field boundaries; cart fields look nearly invisible.
- Primary terracotta is used for CTA, active tab, badge, ring, links, price and countdown: no hierarchy between them.
- Dark mode exists only for home and sign-in; the studio tokens (`--studio-*`) have no dark values.
- Toast (cart page) sits on top of the header with a stark white card and a black tick; it does not use brand tokens.
- "Price to be confirmed" is set in Cormorant, wraps onto 2 lines in a narrow column; looks like an error.
- Theme cards: "Select" is a low-contrast beige button, the main action of the page.
- Mock-up photos with text laid over them (Skeleton Coast Journal) clash with the flat renderer-made covers.

## 1. Personality and principles
Personality: warm, unhurried, proud of place. A well-made keepsake from a Namibian studio, not a tech product.
Voice: plain, friendly, specific ("Printed in Windhoek"), never salesy or shouting.

1. **The book is the hero.** Chrome is quiet paper and ink; colour and photography belong to the customer's pages.
2. **Land, not decoration.** Every colour and shape comes from a real place (dune, clay, dusk, fog, sea). Fewer, truer.
3. **Calm and clear on slow connections and tablets.** Big targets, two font files, no heavy effects, always say what happens next.

## 2. Colour system
Landscape sources: Sossusvlei dune orange (primary), Deadvlei clay (secondary/surface), dead-tree charcoal (ink),
Etosha dusk sky (accent-2, plum-blue), Skeleton Coast fog (neutral cool), Atlantic teal (accent-1, secondary action).
Rule: 60% paper neutrals, 30% ink, 10% colour. One dune CTA per view. Gold is decoration only, never text.

### 2.1 Light tokens (hex; keep oklch in code if preferred, convert once)
| Token | Hex | Role | Contrast (WCAG AA) |
| --- | --- | --- | --- |
| `--background` | `#FAF5EC` | page (dune-sand paper) | base |
| `--paper` / `--card` / `--popover` | `#FFFCF6` | raised surfaces, book paper | base |
| `--foreground` / `--ink` | `#2B211B` | body text (charcoal) | 14.5:1 on background, pass AAA |
| `--muted` | `#F1E8DA` | quiet fills (Deadvlei clay tint) | base |
| `--muted-foreground` | `#6B5B4E` | secondary text | 6.0:1 on background, 5.4:1 on muted, pass |
| `--secondary` | `#EFE4D3` | secondary button fill | fg on it > 12:1 |
| `--primary` | `#A8482A` | dune orange, CTA, links, active | white text 5.5:1 pass; as text on background 5.3:1 pass |
| `--primary-deep` | `#8A3A20` | hover/pressed | 7.1:1 on background |
| `--primary-foreground` | `#FFF9F0` | text on primary | 5.5:1 |
| `--accent` | `#EAD9C2` | hover fill, selected row | fg on it > 10:1 |
| `--teal` (new) | `#1F6F78` | Atlantic teal: info, links in body copy, secondary emphasis, "Ocean" themes | 5.4:1 on background; white on it 5.8:1 |
| `--dusk` (new) | `#4B4A7A` | Etosha dusk: occasion tags, memorial/wedding accents | about 7:1 on background (verify at build) |
| `--fog` (new) | `#C9D3D1` | Skeleton Coast fog: dividers on dark, cool backgrounds, empty-state art | decorative only |
| `--gold` | `#C58A2B` | ornament, badges fill, rules | 2.8:1: never as text; text on gold-soft uses `#5C3F00` (6.9:1) |
| `--gold-soft` (new) | `#F2D79A` | "Soon", "New" badge fill | with `#5C3F00` text 6.9:1 |
| `--success` | `#3F6B4A` | saved, delivered | 5.7:1 on background |
| `--warning-foreground` | `#5C3F00` on `--gold-soft` | notices | 6.9:1 |
| `--destructive` | `#B3261E` | errors, delete | 6.0:1 on background |
| `--border` | `#E3D6C3` | card and row dividers (decorative) | n/a |
| `--input` | `#8F7F70` | form field and control borders | 3.6:1 on background, meets 1.4.11 |
| `--ring` | `#1F6F78` | focus ring (teal stands out from terracotta buttons) | 5.4:1; use 2px + 2px offset |

### 2.2 Dark tokens (warm charcoal, never pure black)
| Token | Hex | Contrast |
| --- | --- | --- |
| `--background` | `#1E1815` | base |
| `--paper` / `--card` / `--popover` | `#2A221D` | base |
| `--foreground` | `#F3EBDD` | 14.8:1 |
| `--muted` / `--secondary` | `#352C26` | |
| `--muted-foreground` | `#BBAE9F` | 8.1:1 on background, 7.2:1 on card |
| `--primary` | `#E58A62` | 6.8:1 on background; text on it `#1E1815` (6.8:1) |
| `--primary-deep` (hover) | `#F0A07C` | lighter on dark |
| `--teal` | `#5FB6BE` | 7.5:1 |
| `--dusk` | `#A9A7E0` | check at build, expect above 7:1 |
| `--fog` | `#C9D3D1` | 11.5:1 |
| `--gold-soft` | `#4A3A1A` with text `#F2D79A` | check at build |
| `--border` | `#3D332C` | decorative |
| `--input` | `#8A7B6D` | 4.3:1 on background |
| `--ring` | `#5FB6BE` | 7.5:1 |
| `--destructive` | `#F08A80` | check at build, expect above 6:1 |
Studio in dark: `--studio-canvas #26201C`, `--studio-paper` stays light (book pages are paper in every theme; never
darken the customer's page).

### 2.3 Mapping onto existing shadcn variables
No renames needed. Only values change; new tokens are added next to them in `src/styles.css`.
| shadcn variable | Takes |
| --- | --- |
| `--background`, `--foreground`, `--card(-foreground)`, `--popover(-foreground)` | as above |
| `--primary(-foreground)`, `--primary-deep` | dune orange |
| `--secondary`, `--muted`, `--accent` (+ `-foreground`) | clay tints |
| `--destructive`, `--success`, `--warning` | semantic set above |
| `--border`, `--input`, `--ring` | border (decorative), field border (3:1), teal ring |
| `--sidebar*` | same as card/background; `--sidebar-primary` = primary |
| `--chart-1..5` | dune `#A8482A`, gold `#C58A2B`, teal `#1F6F78`, dusk `#4B4A7A`, fog `#8FA3A0` |
| `--gold`, `--ink`, `--paper` (existing custom) | keep |
| `--studio-*` | `--studio-terracotta`=primary, `--studio-sage` stays, add `--studio-teal #1F6F78`, `--studio-dusk #4B4A7A`, `--studio-fog #C9D3D1` as cover colours |
Add to `@theme inline`: `--color-teal`, `--color-dusk`, `--color-fog`, `--color-gold-soft`.

## 3. Typography
Keep Cormorant Garamond (display) + Jost (UI/body). Both free on Google Fonts. Budget: 2 families, 3 files.
- Load only: Cormorant Garamond 500 and 600 (latin subset), Jost variable 400-600 (one file). Drop 300 weight, Cormorant 400/italics unless used, and `display=swap` stays.
- Dancing Script and Caveat are for customers' page text in the editor only: load them lazily when the editor opens, not on every page (`__root.tsx` line 102). Stack fallbacks: `Georgia, serif` for display; `system-ui` for sans.
- Optional: self-host the two woff2 files from `public/fonts` to remove two DNS lookups (preconnect already exists).

| Style | Size / line height | Weight | Use |
| --- | --- | --- | --- |
| Display | clamp(2.5rem, 6vw, 4.5rem) / 1.05 | Cormorant 600 | hero, one per page; sentence case, not all caps |
| H1 | 2.25rem / 1.15 | Cormorant 500 | page titles |
| H2 | 1.75rem / 1.2 | Cormorant 500 | sections |
| H3 | 1.25rem / 1.3 | Jost 500 | card and panel titles |
| Body | 1rem (16px) / 1.6 | Jost 400 | all reading text; never below 16px on inputs |
| Small | 0.875rem / 1.5 | Jost 400 | helper text, meta (minimum UI size 14px) |
| Eyebrow | 0.75rem / 1.4, tracking 0.14em, uppercase | Jost 500 | one per section at most; 12px is the floor |
Rules: sentence case for buttons and nav; uppercase only for eyebrows. Never set prices or numbers in Cormorant
(old-style figures read oddly): use Jost with `tabular-nums`. Measure 60-70 characters. Left-align body text.

## 4. Spacing, radius, elevation, motion
- Spacing: 4px base; scale 4, 8, 12, 16, 24, 32, 48, 72. Page gutter 20px mobile / 32px desktop (existing). Sections 72px apart, cards padded 24px, panels 16px.
- Radius: `--radius: 0.5rem` stays. Buttons and inputs 8px; cards 12px; dialogs 16px; chips and badges full; photos and book pages 2-3px (paper is nearly square).
- Elevation (3 levels only): flat (border only), `--shadow-soft` (cards, popovers), `--shadow-lift` (hover, dialogs). `--shadow-book` only on book objects. No shadow on both a card and its border.
- Motion: 150ms for hover/colour, 250ms for panels, 700ms only for page turns and the hero rise-in. Easing `cubic-bezier(0.2, 0.7, 0.2, 1)`. Animate transform and opacity only.
- Reduced motion: add one global rule outside the studio: `@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}`. The flip book already shortens turns and skips the tour; keep that.
- Hover-only content (Quick view on product cards) must also appear on focus and be always visible on touch.

## 5. Component rules
- **Buttons**: heights 44px default, 48px large (checkout, Add to cart), 36px only for dense desktop toolbars; icon buttons 44px with a 24px glyph. Primary = dune fill, one per view. Secondary = clay fill (`--secondary`) with ink text and a visible 1px `--input` border. Ghost for toolbars. Destructive = outline red, filled only in the confirm dialog. Labels are verbs ("Add to cart"). Disabled: 50% opacity plus the reason in text.
- **Cards**: `--card` on `--background`, 1px `--border`, radius 12px, `--shadow-soft` only if the card is clickable. Photo first, then eyebrow (occasion), title (Jost 500), meta. Whole card is one link.
- **Inputs**: 44px high, 16px text (stops iOS zoom), 1px `--input` border, label above (never placeholder-only), error text under it in `--destructive` with an icon, helper text in `--muted-foreground`. Focus: teal ring 2px. Required fields marked in the label.
- **Badges**: full radius, 12px text, 500 weight. "Soon"/"New": `--gold-soft` + `#5C3F00`. Status: success/destructive tinted fill with dark text, always with a word, never colour alone. Occasion tags: dusk or teal outline.
- **Price tags**: Jost 500, `tabular-nums`, "N$ 450" with a thin space; "From N$ 450" in small muted text before the number. Prices may be hidden by the admin: render nothing, or a single muted line "Price shown at checkout" in Jost 14px; never empty brackets, never "Price to be confirmed" repeated on every line (show it once in the summary). Use a plain `Skeleton`-free layout so the card height does not jump.
- **Toasts** (sonner): `--card` background, 1px `--border`, `--shadow-lift`, 16px text, left icon coloured by meaning (success, error, info), placed bottom-center on tablet/phone (clear of the header and thumbs), 5s auto-dismiss, errors persist until closed. Keep text to one sentence plus an optional action ("Undo", "View cart"). Announce with `role=status`; errors `role=alert`.
- **Editor panels**: left rail 76px with 24px icon above a 12px sentence-case label (no truncation: "Background", "Borders"); active tool = primary fill, others ink on card. Properties panel 300-320px, `--card`, section titles H3 14px, groups separated by 24px and a hairline. One panel per tool; header shows the tool name; sticky "Done" on tablet. Canvas `--studio-canvas`; selection outline 2px primary; handles 32px visible, 44px hit area; alignment guides in teal (distinct from selection). Undo/redo always visible.
- **Empty states**: one two-tone illustration in the clip-art style (about 120px), a Cormorant H3 line ("No photos yet"), one sentence of why, one primary action. No sad tone. Example: "Your book is empty. Add photos and we will lay them out for you." [Add photos].
- **Dialogs and sheets**: 16px radius, max 560px; on phone become bottom sheets with a 44px close button; focus moves in and returns to the trigger.

## 6. Imagery and clip art
Photography: warm, natural light, real Namibian people and places (as in the home mock-ups). Treat photos with a
2-4% warm overlay in the hero only; never filter customers' photos.

Clip-art style (matches `src/components/book/*Clipart.tsx` and the "Line Art" style):
- Two-tone: one **ink** colour for outline and one **accent** colour for fills; optional third tint of the accent at 30% for shading. No gradients, no shadows, no photoreal textures, no outline colours other than ink.
- Line weight: 2px at 64px canvas (about 3% of width), uniform, round caps and joins. Detail lines 1.5px minimum.
- Shapes: simplified, slightly imperfect hand-drawn feel; flat fills may be offset 1-2px from the outline (print-register look). Corners softened.
- Canvas: square 512 x 512, subject filling 80%, transparent background, 24px safe margin.
- Subjects: camel thorn and dead trees, dunes, oryx, springbok, elephant, giraffe, meerkat, quiver tree, welwitschia, Himba-inspired patterns (respectful, abstract), lighthouse and seals (coast), baobab-style trees, camp fire, 4x4, stars (Southern Cross), hearts and frames per occasion.
- Colour application: the customer recolours via the 5 palette swatches. Default pair = ink `#2B211B` + dune `#A8482A`. Approved accents: dune `#A8482A`, teal `#1F6F78`, dusk `#4B4A7A`, gold `#C58A2B`, sage `#7F9386`, rose `#E3B5AD`. Delivered as SVG with `fill="currentColor"` for the accent and a fixed or CSS-variable ink, so recolouring works. If the generator returns raster, vectorise it to a limited 2-colour SVG before adding.

### Ready-to-paste image-generation prompt
```
Flat two-colour vector clip art of [SUBJECT, e.g. "a lone camel thorn tree on a dune"], Namibian keepsake style.
Uniform 3% line weight with round caps, hand-drawn but clean outline in warm charcoal (#2B211B), solid flat fill in
Sossusvlei dune orange (#A8482A) with an optional lighter tint of the same orange for shading. Slight misregistration
between fill and outline. Simple shapes, no gradients, no shadows, no texture, no text, no background (transparent or
pure white), centered, square 1:1 composition, subject fills 80% of the frame, generous margins. Looks like a
children's-book linocut meets modern line art. Consistent with a set of matching icons.
```
For a second colour variant replace the orange with teal `#1F6F78`, dusk `#4B4A7A` or gold `#C58A2B`. Ask for sets
("6 matching icons on one sheet") to keep one hand.

### Style checklist (accept or reject each image)
- Exactly two flat colours plus at most one tint of the accent; no gradients, glow, shadow or texture.
- Uniform outline weight, rounded ends, no hairlines that vanish at 64px.
- Transparent or pure white background, no frame, no text or watermark.
- Subject centered, 80% fill, readable at 64px and at 20mm print size.
- Matches existing set (same weight, same level of detail, similar charm).
- Accurate: right animal or plant for the region; any cultural pattern is abstract and respectful.
- Prints in one colour or two spot colours without losing meaning; vector file or clean PNG at least 1024px.

## 7. Accessibility and touch
- Text contrast 4.5:1 (3:1 for 18px+ or 14px bold, and for UI borders, icons, focus rings). All tokens above are checked; re-check the three marked "at build".
- Touch targets 44 x 44px minimum with 8px between targets (editor handles, rail, thumbnails, page arrows, quantity buttons). Hit area may exceed the visible shape.
- Never use colour alone: selected, error and status always add icon or text.
- Focus: visible teal 2px ring on every control, never `outline:none` without a replacement. Skip link on every page. Logical tab order in the studio (rail, panel, canvas).
- Tablet: support portrait and landscape; the properties panel becomes a bottom sheet under 900px (already so); keep primary actions in the lower half of the screen. No hover-only features; long-press is never the only way. Pinch/zoom must not be blocked; keep gestures on the canvas only, so scrolling elsewhere works.
- Inputs 16px text; labels linked; autocomplete attributes on address fields; Namibian regions in a real `select`.
- Motion: respect reduced motion (section 4); no auto-playing loops longer than 5s without a pause control (the home sample book already stops on touch).
- Images: meaningful alt text for products and sample books; clip art in the editor has names ("Oryx") and `aria-label` on buttons.
- Language and copy: plain English, short sentences, grade 6-8 reading level; dates and currency in Namibian format (N$).

## 8. Ten easy fixes, in priority order
1. **Field borders**: `--input` in `src/styles.css` line 116 to about `#8F7F70` (3:1) so cart/checkout fields are visible. Check `src/components/ui/input.tsx`, `textarea.tsx`, `select.tsx` look right.
2. **Input and button heights**: `src/components/ui/input.tsx` `h-9` to `h-11`; `button.tsx` default `h-10` to `h-11`, `sm` `h-8` to `h-9` (11 on touch via `[@media(pointer:coarse)]:h-11`), `icon` to `h-11 w-11`.
3. **Remove the stray green**: `src/components/site/SiteHeader.tsx` line 96 hard-coded `#2f7d4f` button to the default primary variant (or `bg-teal`).
4. **Minimum font size**: replace `text-[10px]`/`text-[11px]` (11 files, e.g. `ShopBits.tsx`, `.studio-rail-btn` at `styles.css` line 293) with `text-xs` (12px) and the rail label with 12px sentence case so "Background" is not cut off.
5. **Hero typeface**: `src/routes/index.tsx` hero headline to `font-display`, sentence case ("Your story, bound."), keep the terracotta accent word; matches the rest of the site and the flip-book look.
6. **Focus ring in teal**: set `--ring` to teal in both themes (and `--sidebar-ring`); add the teal alignment guide colour in `.studio-guide` (`styles.css` line 478) so it differs from the primary selection outline.
7. **Global reduced motion**: add the rule from section 4 to `src/styles.css` (currently only `.studio *` is covered); also covers `animate-rise` and card hover scale.
8. **Fonts**: in `src/routes/__root.tsx` line 102 drop Jost 300, Cormorant 400 and italics if unused, and move Dancing Script and Caveat to an editor-only stylesheet loaded when `/create` mounts.
9. **Price text**: in the cart summary render "Price to be confirmed" once in Jost with `whitespace-nowrap` text-sm muted, not in the serif display font; for hidden prices show nothing on product cards (already null in `ShopBits.tsx`). Do not edit `cart.tsx` for this until the pricing agent has finished: give the instruction to them.
10. **Toast**: `src/components/ui/sonner.tsx` add `toastOptions` with `--card` background, `--border`, `--shadow-lift`, 16px text; move `position` in `__root.tsx` line 148 to `bottom-center` on small screens so it never covers the header.
Also worth doing soon: Select button on theme cards to the primary or secondary variant with a visible border; add dark tokens for `--studio-*`.

## 9. What not to change
- Do not change the palette family (terracotta, ivory, espresso) or the Cormorant + Jost pairing: the client chose the warm editorial look.
- Do not touch the flip-book page-turn engine, its sound and vibration defaults, or the list view fallback.
- Do not alter the book renderer, layout registry, cover styles (`.studio-style-*`), print sheets (`.print-sheet`, trim guides) or the `--studio-*` cover colours: printed output and saved drafts depend on them. Book pages stay paper-coloured in dark mode.
- Do not restyle customer-visible content colours (cover swatches, clip-art recolour palette) other than adding colours.
- Do not rename existing CSS variables or Tailwind tokens (components use them everywhere); add, do not rename.
- Do not make the whole site dark by default; keep dark mode as the existing toggle, extended to the studio later.
- Do not touch `src/routes/admin.tsx`, `src/routes/cart.tsx` and pricing code in this pass, and do not edit generated files (`routeTree.gen.ts`) or Lovable-managed database files.

## Fonts

All fonts are self-hosted (public/fonts, rules in src/styles.css, registry in src/lib/book/fonts.ts). Only Cormorant Garamond (headings, 300 to 700 plus italic) and Jost (body, 100 to 900) load on every page, as two preloaded variable files of about 64 KB in total. Dancing Script and Caveat (script and playful captions) and the nine other families load only when text on the page uses them. Weights are real now, so bold text is no longer faked. Full notes, the family list and how to add a font: docs/fonts.md.
