# Messages for the website helper

**Helper status (2026-11-20, 09:22 NST):** idle. Its last task (d1ed0bd8, "Continue the existing roadmap from 58749b2") finished at
07:12 as Done: one small change (`resolveSpine` in `src/lib/book/print-spec.ts` plus one test), nothing visible. It runs on
Last helper log line: `Task d1ed0bd8 finished: completed`.

**Message C is no longer needed.** Another session re-measured the home page at 09:15 on the desktop dev server, three fresh runs
each: layout shift 0.002, 0.002, 0.002 (it was 0.11 earlier); /themes 0.045; /occasions 0.003 to 0.009. All are under the 0.1
limit. The audit-fixes session's home page changes appear to have fixed it. Send A, then B, then D.

## How to use this file

The helper's queue only accepts requests from Rosalia's own ChatGPT (the one connected to the queue). Nobody else, and no
script, should post or approve for her.

1. Open that ChatGPT chat.
2. Paste: `Please submit this request to the Namibian Memory Books helper exactly as written:` and then ONE message below,
   starting with message A (then B, then D; C is skipped).
3. Wait until the helper finishes it (watch the Desktop file "Website changes log.csv"; a line appears when it is done), then
   send the next one. The helper does one task at a time, and several sessions write in the same folder, so do not send
   two at once.

Priority is the desktop website first. Phones are parked. Every message is self-contained.

Facts these messages rely on were seen on 2026-11-20 by running the site (details in `docs/qa-findings.md`). The offline
behaviour in message A was re-checked at 08:02: with the network off, Preview book opens nothing and Add to cart shows no
message and stays on the editor; edits made offline are kept and survive a reload.

---

## Message A: tell the customer when something fails (offline and errors)

```
Work in C:\Users\rosal\OneDrive\Attachments\Documents\Github\namibian-memory-books on the dev branch. Make the website tell the customer clearly when something cannot be done, instead of failing silently. Do not ask questions; make sensible choices and keep going.

PROBLEM (seen by running the site with the network switched off): in the editor, "Preview book" opens nothing and "Add to cart" shows no message and stays on the editor. Edits made offline are kept locally and survive a reload, which is good and must not change.

DO
1. Find how Preview book opens (the flip book in `src/components/book/FlipBook.tsx` is loaded on demand, together with `public/vendor/page-flip.browser.js` via `src/lib/book/page-flip-loader.ts`) and make it show a clear message when it cannot load, for example "The preview could not open. Check your internet connection and try again.", with a Try again button. Keep the existing flat-view fallback if there is one.
2. Make "Add to cart" (and "Save draft" or "Save to account" if they talk to the network) show a clear message through the toast system the site already uses when the request fails or the device is offline, and re-enable the button. Never show a success message when the request failed.
3. Add one small, quiet "You are offline. Your changes are saved on this device." notice in the editor while `navigator.onLine` is false, removed when the connection returns.
4. Check the cart page, order step and photo upload for the same silent-failure problem and fix any you find with the same pattern.

RULES
- Preserve ALL uncommitted work in the tree. Never run git reset, checkout, stash, restore or clean. Do not touch `src/components/book/PlantClipart.tsx`, `public/clipart/`, `public/samples/` or `docs/`.
- Several sessions edit this folder at once: make small, targeted edits; files use CRLF line endings.
- Do not commit, push, deploy, or touch Supabase, `supabase/`, `drizzle/`, billing or the helper queue.
- Run no tests and no linting while building. When everything is built, run `npm run build` once and fix only real build errors.
- Finish with a short report: each of items 1 to 4 as done / partly done / not done, the files changed, and the build result. Do not claim anything was tested.
```

---

## Message B: make every theme look different and finish the sample photos

```
Work in C:\Users\rosal\OneDrive\Attachments\Documents\Github\namibian-memory-books on the dev branch. Finish making the theme cards, the theme flip-through and the home sample book look like real printed books. Do not ask questions; make sensible choices and keep going.

BACKGROUND: real sample photographs now exist in `public/samples/` (dunes, deadvlei, etosha-elephants, zebra-waterhole, dune-hikers, wedding-sunset, wedding-field, baby-foot, baby-feet-held, graduation-caps; credits in `public/samples/CREDITS.md`). `src/components/site/StudioTemplatePreview.tsx` chooses four photos per theme (`PHOTOS_BY_SAMPLE`, `LEAD_BY_TEMPLATE`) and `src/components/site/sample-design.ts` builds the sample pages. Six photograph-led templates were added in `src/lib/book/design-templates.ts` (`photoCover`).

REMAINING PROBLEMS
1. Only ten photos exist, so birthday, family, friends and memorial themes reuse travel and graduation pictures (a birthday book shows graduates and a zebra). Do NOT download anything. Instead make the code ready: let each sample category use extra files if they exist, named `public/samples/birthday-party.jpg`, `family-braai.jpg`, `friends.jpg`, `memorial.jpg`, and fall back to today's choices when a file is missing (for example by checking a list of known file names that a client can add; do not make requests for files that are not listed). Then add a clearly marked `public/samples/README.txt` saying which file names are expected, ideal size (about 1400 px wide, free-licence) and that CREDITS.md must be updated for each.
2. "Quiet Ivory" has a blank front cover (minimal style shows no picture). Give it a refined look with a small framed photograph above the title, or switch it to an existing style that shows a photo, keeping its quiet ivory palette.
3. Captions and cover subtitles on theme cards and on the home sample are too small to read. Raise their minimum size so they read at card size without breaking the covers.
4. The home page "Memorial books" tile is a lone seventh tile with a flat product photo. Balance the occasion grid (for example make it span the full row with a wide crop) using only images that already exist in `src/assets/`.
5. The first frame of the home sample book is a cover with a tiny cover thumbnail inside it, which looks cluttered. Make the sample start on an open spread of photographs.

RULES
- Preserve ALL uncommitted work in the tree. Never run git reset, checkout, stash, restore or clean. Do not touch `src/components/book/PlantClipart.tsx`, `public/clipart/` or existing files in `public/samples/`.
- Several sessions edit this folder at once: make small, targeted edits; files use CRLF line endings.
- Do not commit, push, deploy, or touch Supabase, `supabase/`, `drizzle/`, billing or the helper queue.
- Run no tests and no linting while building. When everything is built, run `npm run build` once and fix only real build errors.
- Finish with a short report: each of items 1 to 5 as done / partly done / not done, files changed, build result. Do not claim anything was tested.
```

---

## Skipped: Message C (home page layout shift): re-measured, not needed

Do not send this one. The home page layout shift measured 0.002 on three fresh runs at 09:15 (limit 0.1), so the work is done. The
text below is kept in case the number rises again after later changes; re-measure first.

```
Work in C:\Users\rosal\OneDrive\Attachments\Documents\Github\namibian-memory-books on the dev branch. Reduce layout shift on the home page (route `/`, `src/routes/index.tsx` and `src/components/site/`). Do not ask questions; make sensible choices and keep going.

PROBLEM (measured on the desktop dev server): Cumulative Layout Shift on the home page is 0.11, above the 0.1 "good" limit. Likely causes, to be confirmed in the code: the flip-book section (`SampleBook.tsx`, which loads `FlipBook` on demand inside `LazyMount` with `minHeight={360}` while the finished book is taller), images in the category tiles, best sellers and occasion tiles that do not reserve their space, the hero image and countdown, and web fonts swapping in.

DO
1. Give every image on the home page a reserved size: add `width` and `height` or `aspect-ratio` so the box exists before the picture loads (the tiles are 4:5 and 1:1 style crops of `src/assets/*.jpg`).
2. Make the `LazyMount` placeholder in `SampleBook.tsx` the same height as the finished book (the flip book is now sized 2:1 on larger screens, so its height is half its width) so nothing below it moves when it appears. Keep the existing behaviour on phones.
3. Check the hero (`src/routes/index.tsx`): reserve space for the countdown digits (fixed width, tabular numbers) and make sure the hero image area has a fixed aspect.
4. Check how fonts load (`src/routes/__root.tsx`, `src/styles.css`): use `font-display: swap` with a metric-matched fallback, or preload the main font files, so text does not reflow when the fonts arrive.
5. Apply the same reserved-space rule to the `/occasions` and `/themes` pages if you see the same pattern.

RULES
- Preserve ALL uncommitted work in the tree. Never run git reset, checkout, stash, restore or clean. Do not touch `src/components/book/PlantClipart.tsx`, `public/clipart/`, `public/samples/` or `docs/`.
- Several sessions edit this folder at once: make small, targeted edits; files use CRLF line endings.
- Do not commit, push, deploy, or touch Supabase, `supabase/`, `drizzle/`, billing or the helper queue.
- Run no tests and no linting while building. When everything is built, run `npm run build` once and fix only real build errors.
- Finish with a short report: each of items 1 to 5 as done / partly done / not done, files changed, build result. Do not claim the layout shift was measured; a QA session will re-measure it.
```

---

## Message D: the remaining items from the QA log

```
Work in C:\Users\rosal\OneDrive\Attachments\Documents\Github\namibian-memory-books on the dev branch. Fix these remaining findings from docs/qa-findings.md (read it first; do not edit that file). Do not ask questions; make sensible choices and keep going. Desktop website first.

DO, in this order
1. Home hero (`src/routes/index.tsx`): confirm the copy, buttons and countdown no longer sit over the people's faces on a 1440 px wide screen; if any text still overlaps a face, move it or strengthen the left gradient.
2. Hero and occasion pictures are larger than they are shown (hero 1600 px wide shown at about 300 to 400 px; occasion pictures 1000 px shown at 366 px). Serve smaller files for small slots: add `srcset` and `sizes`, generating 400 px and 800 px copies of the pictures in `src/assets/` (keep the originals; name the copies with a `-400` / `-800` suffix; use a build-time approach already in the project if there is one, otherwise create the copies with a small Node script that uses only what is already in `node_modules`, and write the script to `scripts/make-image-sizes.mjs`).
3. The editor desk is mostly empty: the open book is about 370 px wide in a large cream area on desktop. Let the book use more of the available width on desktop (up to about 640 px for a single cover, up to about 900 px for a spread) while keeping the tool panels and thumbnails usable. Do not change phone behaviour.
4. The tool rail label "BACKGR." is cut off; show the full word "Background" or "Backdrop" if it fits, using a smaller rail label size rather than an abbreviation.
5. Check that every page title, cover and sample photograph has meaningful `alt` text; add what is missing (decorative pictures get `alt=""`).

RULES
- Preserve ALL uncommitted work in the tree. Never run git reset, checkout, stash, restore or clean. Do not touch `src/components/book/PlantClipart.tsx`, `public/clipart/`, `public/samples/` or `docs/`.
- Several sessions edit this folder at once: make small, targeted edits; files use CRLF line endings.
- Do not commit, push, deploy, or touch Supabase, `supabase/`, `drizzle/`, billing or the helper queue.
- Run no tests and no linting while building. When everything is built, run `npm run build` once and fix only real build errors.
- Finish with a short report: each of items 1 to 5 as done / partly done / not done, files changed, build result. Do not claim anything was tested.
```

---

## Not suitable for the helper (needs Rosalia or a QA pass)

- Real photographs for birthday, family braai, friends and memorial (free ones found were paid or missing). Rosalia can drop files into `public/samples/` once message B is done.
- Supabase project resumed on 2026-11-20 by Rosalia (owner); signed-in testing still needs a test account.
- Printer specification, prices, bank details, legal text and email account: business inputs, listed in `roadmap.md`.
- Production-build speed and size, the accessibility scan, 100-page book rendering and keyboard-only use: the QA session will do these and add them to `docs/qa-findings.md`.
