---
type: hub
area: config
status: hand-written
tags: [area/config, hub, design]
path: src/styles.css
updated: 2026-11-28
---

# 05 Design system

Back to [[00 Home]]. Full text: [docs/design-language.md](../docs/design-language.md) ([[Doc design-language]]) and the chosen direction in [[Doc design-proposal]]. The live tokens are listed in [[Src styles]].

## Dune Paper

The chosen direction (see [[08 Decisions log]]). The site should feel like the end papers of a well-made photo book: warm ivory paper, deep brown ink, one terracotta accent used sparingly, and the customer's photographs doing the talking. A book house, not a gift shop.

- 60 percent paper, 30 percent ink, 10 percent terracotta. One terracotta button per view.
- Headlines in an elegant serif, in sentence case. Thin lines instead of boxes. Flat by default; one soft shadow only for things that float.
- Nothing moves unless the customer touches it. Reduced motion is respected everywhere.
- The book is the hero: chrome is quiet, colour and photography belong to the customer's pages. Book pages stay paper-coloured in dark mode.
- Plain, friendly copy. No em dashes in site text.

## Tokens (add, never rename)

| Token | Light | Use |
| --- | --- | --- |
| `--background` | `#FAF5EC` | page |
| `--card`, `--popover`, `--paper` | `#FFFCF6` | raised surfaces |
| `--foreground`, `--ink` | `#2B211B` | text |
| `--muted-foreground` | `#6B5B4E` | secondary text |
| `--primary` | `#A8482A` | the single accent (dune orange) |
| `--primary-deep` | `#8A3A20` | hover |
| `--ring`, `--teal` | `#1F6F78` | focus ring only |
| `--border` | `#E3D6C3` | hairlines |
| `--input` | `#8F7F70` | field and control edges (3:1 or more) |
| `--success`, `--destructive` | `#3F6B4A`, `#B3261E` | saved, errors |
| `--gold-soft` with text `#5C3F00` | `#F2D79A` | "New" and "Soon" badges only |

Dark values and the full table are in [[Doc design-proposal]]. A test reads the tokens from `src/styles.css` and asserts the contrast ratios (`src/styles.contrast.test.ts`), so token edits are checked.

## Fonts

- Cormorant Garamond for headings, Jost for body and numbers. Two font files budget: one variable roman each, latin subset, self-hosted. No italic file; emphasis by colour.
- Dancing Script and Caveat load only inside the editor, on demand. Fallbacks are Georgia and system-ui.
- Prices and numbers in Jost with tabular figures, never in Cormorant.
- The owner approved the font list ([[08 Decisions log]]). Editor fonts are listed in [[Lib book fonts]].

## Rules

- Spacing on a 4px base; sections 96px apart on desktop, 64px on phones. Content width 1200px; reading width about 65 characters.
- Cards and photos use a 4px radius; buttons and inputs 0.5rem; dialogs 12px. No big rounded cards.
- Touch targets 44px on coarse pointers; text never below 12px (UI floor 14px for body helpers).
- Images get reserved width and height and lazy loading; see [[Lib site-images]] (`SiteImage` carries `src`, `srcSet`, `width`, `height`, `position`).
- Colour comes from places: dune, clay, dusk, fog, sea. Gold is decoration, never text.
- Book template palettes are printed colours (book content), not UI tokens.
- One clip art style per set so new pieces match: two-tone originals, colour stickers, watercolour and line art. See the clip art registries in [[Lib book studio]].

Related: [[Doc route-walk]], [[Doc ux-audit]], [[Doc ux-fix-plan]].
