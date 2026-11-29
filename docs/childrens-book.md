# Children's book pack (B2)

What a children's book (kind "children") gets on top of the photo book tools. Built on the magazine text frames (`docs/typography.md`). Narration (B3) is separate.

## Text styles
Six styles, as data in `src/lib/typography/kids-styles.ts`, merged into the same lookup as the magazine presets (`getTextStyle`). Sizes are cqw, so they scale with the page.

| Style | Font | Size (cqw) | Notes |
| --- | --- | --- | --- |
| Story text (`kid-story`) | Nunito 600 | 4.6 | left, leading 1.5 |
| Big title (`kid-title`) | Nunito 900 | 11 | centred |
| Rhyme (`kid-rhyme`) | Lexend | 4.8 | centred, leading 1.55 |
| Sound word (`kid-sound`) | Patrick Hand | 9 | capitals, new items turn -6 degrees |
| Small note (`kid-caption`) | Atkinson Hyperlegible | 3.6 | |
| Speech (`kid-bubble`) | Patrick Hand | 4.4 | centred, used in bubbles |

No children's style hyphenates (`hyphenate: false`, even with columns or justified text). Smart quotes are applied when typing in a frame finishes, as for magazine frames.

## Minimum size
`PRINT_CONTRACT.childrenMinTextPt` is 14 pt (the general minimum stays 7 pt). On the narrowest children's page (A5 portrait, 148 mm) that is 3.34 cqw; every style is at or above it (test). Pre-flight: text under 14 pt in a children's book gives the warning `kids-text-too-small` (never blocks). The Children's story book template was changed so its smallest words are 3.6 cqw.

## Text on a colour panel
`frame.panel = { colour, opacity, radius }` (`src/lib/book/text-panel.ts`). Colour is a studio swatch or a safe CSS colour (the book palette is offered first). Opacity is 0.5 to 1. The words are drawn in the clearer of ink and ivory whenever the chosen colour has under 4.5 : 1 contrast on the panel. The panel is drawn by `TextBackdrop.tsx` inside the item layer, so the editor, preview, flip book and print page agree. `normalizeStudio` drops an unreadable panel and keeps the words.

## Bubbles
A text item with `bubble = { shape, tail, fill, outline }` (`src/lib/book/bubble-geometry.ts`): speech, thought cloud or shout burst; tail left or right. The words are a text frame (style Speech, centred, middle). The bubble is an SVG drawn behind the box, 8 percent wider and 10 percent taller than the box, tail below it. Move, resize and turn use the normal item gestures. Limit: the tail hangs below the box, so leave room under it.

## Kids clip art
24 pieces in category "Kids" (`src/lib/book/kids-clipart.ts`, drawn by `KidsClipart.tsx`): sun, moon, star, cloud, rainbow, heart, flower, tree, house, bird, fish, butterfly, cat, dog, bear, elephant, giraffe, zebra, springbok, meerkat, ostrich, baobab, football, balloon. One colour plus an optional second colour (`--clip-accent`), paper-colour details. Each piece is under 400 bytes; the pack is about 8 KB raw.

## Where it is in the editor
Text panel, section "Children" (`KidsSection.tsx`), shown only for children's books: style picker, Add children's text, Add text on a colour panel, Add speech, thought or shout bubble, and panel and bubble controls for the selected item.

## Limits
The kind of book is chosen on the product page (the editor Product panel only shows trims of the current kind). Zebra, springbok and meerkat are the simplest drawings. The panel can sit closer to the page edge than the box rule.
