# Word import (roadmap C1)

Code: `src/lib/import/docx.ts` (file to paragraphs), `src/lib/import/to-book.ts` (paragraphs to pages), `src/components/book/WordImportPanel.tsx` (the panel, at the end of the Magazine section of the Text panel). Test helper that builds a real .docx in code: `src/lib/import/docx-fixture.ts`.

## What the customer does
Text panel, Magazine section, "Import from Word", pick a .docx (Google Docs: File, Download, Microsoft Word). A summary comes first: words, about how many pages, what is left out, columns (1 or 2) and text size (Body, or Large for children). Add makes the change, Cancel leaves the book alone. One Undo reverses the whole import. Everything is read in the browser; nothing is uploaded.

## What is imported
- Title style: a headline on its own opening page.
- Heading 1 (or the highest heading level in the file): starts a new page with a headline; the words under it flow in a body frame on that page and the pages after it, every frame linked "continues in" to the next. One lone first Heading 1 above smaller headings counts as the title.
- Smaller headings stay in the text as ordinary paragraphs (a frame holds one style).
- Body paragraphs, with real paragraph breaks. Lists become lines starting with a bullet or number. Quotes get curly quote marks. Footnote text becomes numbered lines.
- Empty paragraphs are dropped and repeated spaces collapse.

## What is not imported
- Pictures (a note says so: add them from the Photos panel). Tables become one line per row, cells joined with " | ". Bold, italic and underline are not kept. Headers, footers, comments, text boxes.

## Where it goes
After the last page that holds anything of the customer's (a photo, words or an item). Empty pages after that are reused; more pages are added two at a time, never above the book's most pages (`bookLimits`). If the story does not fit, the part that fits is added and the warning reads: "This story needs about N pages; the book can hold M more. The rest was kept out; you can add pages and import again." Pages with content are never changed. Reused pages get the "Words only" layout; its caption box is shrunk to a dot so the editor shows no "Tap to add your words" over the frames.
The page count comes from the real flow function, the canvas measurer and the book's hyphenation, loaded before the summary is shown, so the summary and the pages agree.

## Limits
- File 5 MB, 60,000 words (plain messages). The zip table of contents is checked first, so a file that unpacks to more than 150 MB is refused. A damaged or non-docx file: "This file could not be read. Save it again as a Word document (.docx)."
- mammoth only reads the file; macros and scripts never run (.docm and .doc are refused by name).
- Frame heights use percent as the flow does today; on a non-square trim the text sits a little short of the frame, never over it.

Styles, the contents page and footnotes (C2) are described in `docs/text-book.md`. Chapter headings now use the Chapter title style and body words the Book text style.

## Add a paragraph style later
1. `STYLE_MAP` in `docx.ts`: a line such as `p[style-name='Epigraph'] => blockquote > p:fresh`.
2. A new kind in `ParaKind` and a case in `htmlToDoc` (`docx.ts`).
3. A preset in `src/lib/typography/styles.ts` and a branch in `toUnits` / `layoutUnit` (`to-book.ts`). Mixed styles inside one chapter need one frame per run of one style, linked like the body frames.
