# Text book: styles, contents page, footnotes (roadmap C2)

Code: `src/lib/typography/book-styles.ts` (styles), `src/lib/import/contents.ts` (contents page), `src/lib/import/footnotes.ts` (notes), `src/lib/import/to-book.ts` (places notes while importing), `src/components/book/BookTextBlock.tsx` (the "Book" block of the Text panel, under Import from Word).

## Paragraph styles
Ten styles, as data, in the same registry as the magazine and children's styles (`getTextStyle` finds them): Book title, Chapter title, Section heading, Subheading, Book text (justified, hyphenated), Block quote, List item, Footnote text, Book running head, Book page number. Fonts are Lora, Source Serif 4 and EB Garamond. Sizes are in cqw (percent of the page width) and a test keeps every size at or above the print minimum (7 pt) on the narrowest trim (A5, 148 mm).
Word import maps: Title to Book title, the chapter heading to Chapter title, body paragraphs to Book text. The map for every kind is `STYLE_FOR_KIND`.
Limits:
- A frame holds one style, so a heading of a lower level inside a chapter stays in the chapter's body words. The Section heading, Subheading, Block quote and List item styles are there to set by hand on their own frame.
- A first-line indent is not supported by the line engine yet. Paragraphs are separated by a small gap instead.

## Contents page
Text panel, Book block: "Add a contents page". The entries are the frames in the Chapter title, Section heading (and the older Headline) styles, in page order, with the page each is on. The Book title frame is not listed. One page is put after the title page (or before the first chapter when there is no title page): an empty last page is taken so the page count stays; otherwise two pages are added when the book has room, else a plain message says the book is full. Each entry is one line: the title, dots drawn to the right edge, the page number (the dots are counted with the real font so the number sits within one dot of the edge). Section headings are listed in the same column as chapters (a frame cannot indent a line). More headings than fit one page: the first ones are shown and a note says so.
The numbers are NOT updated by themselves. "Update contents" works them out again from the pages as they are now and changes only the two frames the contents page made (their ids start with "contents-"); no other page is touched. Each press is one undo step.

## Footnotes
Word gives a reference as "text[1]" and the note as a line "[1] the note". On import:
- A line counts as a note only when its number is also used in the words before it.
- Choice in the import summary (only when the file has notes): **At the foot of the page** (default) or **At the end of the book** (a final "Notes" chapter).
- Foot of the page: the real flow finds the page of each number, room is kept at the foot of that page, the words flow again, and this repeats until the pages stop moving (a reference that is pushed to the next page takes its note with it). A thin rule and the notes (Footnote text style) are drawn at the foot of the text area.
- A number is drawn small and raised. It is stored as the digits between two U+2060 (word joiner) characters, which have no width, so the flow measures it like letters. `FlowedFrame` draws what sits between two joiners as a raised number; editor, flip book and print all use `FlowedFrame`, so they agree. (Unicode superscript digits were not used: the web fonts carry only the first four.)
Limits:
- A page gives at most half its text height to notes. A note taller than half a page is placed whole on the next page; if the reference is on the last page of the chapter, one page is added for it. The summary and the message after adding say which notes were moved.
- The notes are placed when you import. If you edit the words later, or move a reference, the notes do not move with it. Import again, or move the note frame by hand.
- While you edit a frame's text, the raised number is shown as plain digits stuck to the word.
- One note is one paragraph; a note with several paragraphs is cut at the first.

## Page shapes
Frame heights are percent of the page height but the flow counts in cqw (percent of the page width). `buildBookFlow` and the import now scale a frame's height by height over width, so text fits the frame on A5 portrait and landscape too (before, on a landscape page the last lines were cut by the frame).

## Tests
`src/lib/typography/book-styles.test.ts`, `src/lib/import/footnotes.test.ts`, `src/lib/import/contents.test.ts`, `src/lib/import/to-book.test.ts` (notes and non-square pages).
