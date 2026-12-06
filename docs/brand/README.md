# Goodness Bindery brand

Decided 1 December 2026.

## Logo

The logo is **variant 1** of the concept board (`design/references/goodness-bindery-logo-concepts.webp`): the stacked serif wordmark, including its swash. The owner chose it as shown. An earlier written brief asked for the flourish to be removed; the later choice of variant 1 replaces that line. The monogram and book icon directions are not used.

The artwork in `public/brand/` was traced from the concept board, which is a raster picture about 400 px wide for this mark. It is sharp at screen sizes. Before large print work, foil blocking or embossing, have a type designer redraw it or supply the original vector file.

| File | Use |
| --- | --- |
| `goodness-bindery-logo-ink.svg` / `.png` | Default, on light paper |
| `goodness-bindery-logo-black.svg` / `.png` | One-colour print |
| `goodness-bindery-logo-white.svg` / `.png` | On dark covers and photographs |
| `goodness-bindery-mark.svg`, `goodness-bindery-mark-512.png`, `apple-touch-icon.png`, `public/favicon.ico` | The capital G, for browser tabs and app icons only |

PNG files have a transparent background, except the square icons.

On the website use `Logo` or `LogoMark` from `src/components/site/Logo.tsx`. They take the surrounding text colour.

- Do not retype the logo in a font, stretch it, outline it or add effects.
- Keep clear space around it of at least the height of the lower-case "o".
- Smallest height on screen: 44 px. Below that use the G mark.

## Colour

Not applied yet: the site still uses the earlier colours. Only the name and logo have changed so far.

| Name | Value | Use |
| --- | --- | --- |
| Bindery ink | `#2E1D10` | Text, logo, primary buttons |
| Paper | `#F9F5EE` | Page background |
| White paper | `#FFFDF9` | Cards and raised surfaces |
| Rust | `#A4502F` | Keyboard focus rings only |
| Tan | `#D9BA9E` | Small accent on ink surfaces |

Tokens live in `src/styles.css`. `src/styles.contrast.test.ts` checks the contrast of the pairs the site uses. Colours inside customers' books do not follow these tokens, so a rebrand never changes a saved book.

## Type

Cormorant Garamond for headings and Jost for text, both self-hosted. The logo is artwork, not either of these fonts.

## Still to make

- A one-line horizontal lockup. The swash joins the "y", so this needs a redrawn "y".
- Spine, packaging and stationery artwork.
