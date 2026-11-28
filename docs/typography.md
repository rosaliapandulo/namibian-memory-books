# Typography: text frames, magazine styles, hyphenation (A5 and A6)

Code: `src/lib/typography/*`. Panel: `src/components/book/MagazineSection.tsx` (Text panel, section "Magazine"). Renderer: `src/components/book/FlowedFrame.tsx`.

## The frame model
A magazine text frame is an ordinary text item (`CoverItem`, kind "text") with one extra field, `frame`:

    frame: { preset, columns: 1 | 2 | 3, gap, next?, justify? }

It lives where any item lives: on a page (`page.items`), on a cover (`front.items`, `back.items`) or across the fold (`page.spread.items`, x and w run 0 to 200, see `docs/spread-model.md`). It moves, resizes, layers and saves like any other item. Old books have no `frame` field and are unchanged. Vertical alignment reuses the item's `valign`. The book language is `design.language` ("en", "af" or "de"; missing means English).

## Flow
- `flow.ts` (`flowStory`): pure. Input: the story text, a list of frame sizes (cqw, the percent of the page width), a font and a `measure(text, font)` function. Output: the lines of every frame, per column, the story text of each frame, and the overflow. The measurer is injected, so the tests use fixed letter widths and no DOM.
- A story starts in a frame that no other frame feeds and carries on through the frames linked by `frame.next` (the "Story continues in" list). Only the first frame's own words are used; the others show the rest. A link may point to a frame on the same page, the other page of the pair, or the spread frame of that pair (`linkTargets`). Loops and links to frames that no longer exist are cut (`chainsOf`).
- Columns fill left to right, then the next frame. Every newline starts a paragraph. A word wider than its column is cut by letters so no text is lost.
- Overflow: the last frame of a chain reports the words that did not fit. The editor draws a red "Text does not fit" badge on that frame and a note in the panel. Flip book and print never draw the badge.
- `book-flow.ts` (`buildBookFlow`): finds every frame in the book (covers included) and flows each story. `useBookFlow` and `getBookFlow` (`src/components/book/useBookFlow.ts`) share one answer per book, so the editor, the thumbnails, the flip book, the Reorganize view and the print sheets show the same lines.
- The browser measurer (`canvas-measure.ts`) measures with a canvas at a fixed reference size, so the result does not depend on screen size, zoom or print scale. It waits for the real font: a story flowed in a fallback font is flowed again when the font arrives (found and fixed in the browser check: /print had flowed with the fallback font). Without a canvas (tests) a plain estimate is used.
- The renderer draws each line as its own row that never wraps (justified lines stretch to the column edge, the last line of a paragraph does not). That is what makes the views identical: the browser is never asked to decide where a line breaks. Sizes are relative to the frame, so a frame drawn smaller (a thumbnail) or inside the print sheet keeps its shape.
- Pretext (`@chenglou/pretext`) was read and not used: it measures with a canvas too, and the renderer already draws explicit lines, so it would add a dependency for the same answer. It is the way to go if a later phase needs scripts that break differently (right to left, Asian text).

## Styles (`styles.ts`)
Ten presets as data: masthead, cover line, kicker, headline, standfirst, body, pull quote, caption, running head, folio. Each has a registry font (`src/lib/book/fonts.ts`, checked by a test), a size in cqw, weight, italic, capitals, tracking, leading, alignment and paragraph gap. A test keeps every size at or above the print contract minimum (`PRINT_CONTRACT.minTextPt`, 7 pt) on the smallest trim, including the planned 15 x 15 cm. Body text is 1.9 cqw: about 10.8 pt on the 20 cm book. The item may override size, weight, italic, tracking and leading; changing the style resets those.
The existing preflight (`src/lib/print/issues.ts`) still checks a frame's size and the safe margin. It no longer measures one box against the whole story for frames (the overflow badge does that job).

## Hyphenation and quote marks (A6)
- `hyphenate.ts`: hyphenopoly, loaded on demand (`import()`), one small file per language (en-gb 33 KB, af 52 KB, de 86 KB), fetched only when a justified or columned frame is in the book. Until it arrives, or if it fails, text is not hyphenated and nothing breaks. Words get soft hyphens; the flow engine breaks only there and ends the line with "-". At least 3 letters stay on each side; words under 6 letters are left alone.
- Not off the main thread: the work is one small WebAssembly call per word, cached, so a worker would cost more than it saves.
- The frame also carries `lang` and `hyphens: auto` for text that is copied out or re-flowed by the browser.
- Text language: Magazine section, "Text language" (English, Afrikaans, German). It sets the hyphenation language and the quote marks.
- `smart.ts`: curly quotes (German style for German), en dash for a spaced hyphen and number ranges, em dash for "--" between words, ellipsis. Applied only when the customer finishes typing in a magazine frame (leaves the field). Captions and text already stored are never changed.

## Limits
- No widow and orphan control yet (a single last line can sit at the top of the next frame or column).
- Hyphenation uses the book language for all text in it.
- No drop cap in frames, no runaround (text wrapping round a photo), no contents page, no per-paragraph styles: a frame has one style.
- One chain per story; a frame cannot be fed by two frames. Links stay inside a pair of facing pages (or one cover). Long chains across many pages are phase C.
- The panel has width and height sliders; the corner handle is the same as for other text boxes.
- The flow needs the real font. On a slow connection the first view may re-flow once when the font arrives.
- Preflight does not warn about overflow; only the editor does.
- Not checked in a browser: a frame across the fold (tested in code only), the cover masthead, German and Afrikaans (tested in code).

## For the next phases
Children's book (B2): reuse `TEXT_STYLES` (add presets with the kids fonts from the registry), `FlowedFrame` for text on a colour panel, `smartTypography`, and `hyphenate` (off for large early-reader text). Text book (C): `flowStory` is page-agnostic; C needs a chain builder that adds pages as the story grows, paragraph styles and a contents generator.
