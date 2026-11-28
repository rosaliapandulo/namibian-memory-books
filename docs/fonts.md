# Fonts

All fonts are free under the SIL Open Font License 1.1 and are served from this site (no Google Fonts link, no third-party request). Files, versions and sha256 checksums: `public/fonts/README.md`. Licence text per family: `public/fonts/<family>/LICENSE.txt`.

## How loading works

- `src/styles.css` holds one `@font-face` per file, with `font-display: swap`, a real weight range and the standard `unicode-range` for the latin and latin-ext subsets.
- A browser downloads a font file only when a glyph on the page needs it. So a page that never uses Lora never fetches Lora.
- `src/routes/__root.tsx` preloads two files that every page uses: Cormorant Garamond latin (headings) and Jost latin (body). Together 64,216 bytes.
- Measured in Chrome on the dev server: `/` and `/cart` fetched exactly those two files and nothing else (`/pricing` too). Before the change the home page also needed those same two files (Google served the same variable files) plus a stylesheet request and two third-party connections; the byte count is about the same, the gain is no third-party dependency, an earlier start (preload) and real bold weights.
- The font variables in `styles.css` (`--font-display`, `--font-sans`, `--font-script`, `--font-playful`) are unchanged, so the caption options serif, sans, script and playful look the same.

## The families (13)

| Family | Kind | Best for | Weights | Italic | Size KB | Eager |
| --- | --- | --- | --- | --- | --- | --- |
| Cormorant Garamond | display | book, magazine | 300-700 | yes | 142 | yes |
| Jost | text | book, magazine | 100-900 | no | 43 | yes |
| Dancing Script | hand | book, children | 400-700 | no | 64 | no |
| Caveat | hand | book, children | 400-700 | no | 102 | no |
| Playfair Display | display | magazine, book | 400-900 | no | 58 | no |
| Lora | text | book, magazine | 400-700 | yes | 117 | no |
| Source Serif 4 | text | book, magazine | 200-900 | no | 91 | no |
| EB Garamond | text | book | 400-800 | yes | 288 | no |
| Oswald | condensed | magazine | 200-700 | no | 51 | no |
| Lexend | children | children, book | 100-900 | no | 72 | no |
| Atkinson Hyperlegible | children | children, book | 400, 700 | no | 52 | no |
| Nunito | children | children | 200-1000 | no | 73 | no |
| Patrick Hand | hand | children | 400 | no | 43 | no |

Sizes are all files of a family together (latin and latin-ext). A page normally downloads only the latin file (about half or less).

## Suggested sets per publication (`fontsForPublication`)

| Kind | Headline | Body | Caption | Accent |
| --- | --- | --- | --- | --- |
| book | Cormorant Garamond | Lora | Jost | Dancing Script |
| magazine | Oswald | Source Serif 4 | Jost | Playfair Display |
| children | Nunito | Lexend | Atkinson Hyperlegible | Patrick Hand |

There is no editor UI for choosing these yet. The caption font type in the editor (`CaptionFont`) is still the closed set of four; widening it is a separate change that touches the editor.

## Afrikaans, German and other languages

Checked by reading the cmap of every file: all 13 families have ê ë ï ô û á é è à â î ç ö ü ä ß and capitals in the latin file. latin-ext adds the rest of Latin Extended-A and B, so Oshiwambo and Otjiherero letters õ and ũ are covered, and ĩ in every family except Atkinson Hyperlegible. The letter ẽ (U+1EBD, Vietnamese subset) is not included in any family: it would need the vietnamese subset files. Each registry entry records this in `latinExtNote`.

## Print and the flip book

Print and the flip book use the same page stylesheet and same-origin font files, so they get the same fonts. The browser print dialog embeds the fonts it used. Not verified here: a produced PDF (this is the server PDF item in docs/publication-gaps.md). Waiting for `document.fonts.ready` before printing is still open and needs a change in `print.tsx`, which was out of scope.

## Adding a font

1. Put the woff2 files (latin and latin-ext) and `LICENSE.txt` in `public/fonts/<id>/`.
2. Add the `@font-face` rules to `src/styles.css`.
3. Add a row to `public/fonts/README.md` with the sha256.
4. Add the entry to `FONT_LIBRARY` in `src/lib/book/fonts.ts`.

`src/lib/book/fonts.test.ts` fails if any step is missing.
