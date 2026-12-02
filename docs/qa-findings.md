# QA findings (running log)

Kept by the overnight QA loop. Newest first. Nothing here is committed. Each entry says what was actually observed and
how; "not verified" means it was reasoned about but not reproduced. Tests are run against `http://localhost:8080` (dev
server) unless it says production build.

## 2026-11-20 (20:10): cart and order flow, full run (desktop, preview mode, Playwright)

Works end to end, no errors:
- Details form: Full name, Phone, Street address, Apartment (optional), Town, Region (dropdown of the regions), Postal code (optional), Notes (optional), payment choice "EFT / bank transfer".
  Submitting it empty shows the browser's own "Please fill out this field." on Full name (works, but generic and unstyled).
- Filled and submitted: goes to /orders and shows "PREVIEW-668307, Placed 20 November 2026, Awaiting payment, 1 x Sossusvlei Dunes, Classic Square, Photo Hardcover, 20 pages, N$ 630, Not yet paid, Total N$ 750".
- Quantity + changes the subtotal (N$ 630 to N$ 1,260, total with delivery N$ 1,380). Save for later moves the book to "Saved for later (1)" with a way back, which restores it with quantity 2. Remove empties the cart.
- Not conclusive: "Edit design" was not found as a link by name, so the return-to-editor step was not tested.
- Minor: the toast "Added to your preview cart (saved in this browser only)" is still on screen when the cart page opens, and the empty-form error is the browser default; both are fine in preview mode.
- Helper still idle since 07:12.

## 2026-11-20 (19:30): two fixes made and re-tested

- FIXED: order dialog main button cut off. In `src/components/book/OrderBookDialog.tsx` the footer with "Save and add to cart" is now sticky at the bottom of the dialog. Re-tested at 900 px
  screen height: the button is fully inside the dialog (y 774 to 814, dialog ends at 855).
- FIXED (part of helper message A): offline messages. In `src/components/book/BookStudio.tsx` a new `needsNetwork()` check shows a toast "You are offline. Ordering (or The preview) needs an internet
  connection. Your changes are saved on this device." when Preview book or Add to cart is pressed while the device is offline. Re-tested with the network off: Add to cart now shows the toast and stays on
  the editor; edits made offline still survive a reload; no errors. Preview was not re-checked on screen (the toast path is the same code).
  Still open from message A: a quiet "You are offline" banner in the editor, the same check for Save to account and photo upload, and what happens when the network drops in the middle of a request (not only before it).
  Message A in `docs/helper-messages.md` can be shortened accordingly.

## 2026-11-20 (11:00): cart and order flow in preview mode (desktop, Playwright)

- Works: Add to cart opens "Order this book" (size, cover, finish, copies); "Save and add to cart" closes it and opens /cart with the book, quantity, price (N$ 630), delivery choice,
  details form, order summary and "Place preview order". No console errors. (My first script clicked the wrong button, which looked like a failure; it was not.)
- Visual flaw: in the order dialog at 900 px screen height the main button "Save and add to cart" is cut off at the bottom edge (box 836 to 876 px inside a dialog that ends near 855),
  so the customer sees half the main button until they scroll inside the dialog. Fix: make the dialog footer with the button sticky, or reduce the dialog height.
- Not tested: "Place preview order" with the details filled in, Save for later, Edit design from the cart, the order after sign-in is on.
- The usage limit was reached at about 11:00; the overnight loop was NOT re-armed after this entry, so it has stopped. Restart with /loop when ready.

## 2026-11-20 (10:45): unit tests, book library (first run since the fixes)

Ran `src/lib/book` and the page text box tests: 230 passed, 3 failed. None of the 3 is in the page limit or Autofill work (those pass), and all three come from other sessions' uncommitted changes:
1. `clipart-search.test.ts` "finds a place by a word in its name or tags" expects only `elephant` and now gets `elephant` plus `open-african-safari`; "limits to a category" gets one more
   piece than expected. Cause: a new imported clip art piece (`open-african-safari`, from the Openclipart import in `public/clipart/`) matches those searches. Fix: update the
   expected lists, or have the tests ignore imported pieces.
2. `design-templates.test.ts` "offers at least 12 distinct designs covering all 8 categories" expects every design to have its own cover colour; there are now 28 designs but only 23
   different cover colours. Cause: the six photograph-led templates added in `src/lib/book/design-templates.ts` reuse colours of existing designs. Fix: give them their own colours, or relax the test
   to count distinct looks instead of distinct colours.
Not changed by me; recorded for whoever owns those files (the audit-fixes and clip art import sessions).

## 2026-11-20 (10:25): Autofill and the 100-page limit

- Found: with a 100-page book and 130 photos, "Re-arrange all photos" grew the book to 104 pages (Autofill adds pages as needed and had no limit).
- FIXED and re-tested: `autofillStudio` in `src/lib/book/studio.ts` now stops adding pages at `AUTOFILL_MAX_PAGES = 100` (same value as `MAX_PAGES`; comment says to keep them in
  step) and returns how many photos were left unplaced; `runAutofill` in `BookStudio.tsx` adds "The book is full at 100 pages, so N photos were not placed." to its
  notice. Same test re-run: the book stays at 100 pages, no errors, the 130 photos stay in the library.
- Not verified: I did not see the new notice text on screen (the screenshot was taken a few seconds later). The existing unit tests for Autofill have not been
  re-run since this change (tests are parked until the end of the build phase); if one of them expects unlimited growth it will say so.

## 2026-11-20 (09:50): fixed and re-tested, plus a correction

- FIXED and re-tested: the editor no longer lets a book grow past 100 interior pages. In `src/components/book/BookStudio.tsx` (imports `MAX_PAGES` from
  `src/lib/catalog.ts`): `addPages` refuses to go past the limit and shows "A book can have up to 100 interior pages.", and both add-pages buttons (the "+"
  at the end of the thumbnails and "Add 2 pages") are disabled at 100 with that text as their tooltip. Re-ran the big-book script: it added 40 spreads, stopped at
  exactly 100 pages, no errors. (Autofill can also add pages; not checked whether it respects the limit.)
- CORRECTION: the earlier note that the "Preview book" button reads "Preview bookPreview" to a screen reader was a false alarm. The button has two spans, one hidden
  on wide screens and one hidden on small screens with display:none, which assistive technology skips; my script read the raw text of both. No change needed.
- Process note: one write to `BookStudio.tsx` failed once with an "unknown error" (file briefly locked, probably OneDrive or another session saving) and worked on retry;
  nothing was lost. Several sessions plus OneDrive are writing in the same folder.

## 2026-11-20 (09:25): production bundle size (read from the existing build output of 07:14, nothing rebuilt)

- 76 JavaScript files, 1,261 KB in total, 383 KB gzipped. Largest: `index` 433 KB (134 KB gzipped), `client` 215 KB (55 KB gz), `StudioBook` 183 KB (43 KB gz),
  `create` 94 KB (24 KB gz). The stylesheet is 126 KB raw. The editor code loads only on the editor pages.
- Reading: a first visit to the home page needs roughly 200 to 250 KB of gzipped script, which is acceptable on a slow connection but not small; the
  `index` chunk (router, UI library, shared code) is the one to watch. Photos on the home page (seven occasion pictures of 100 to 170 KB) are lazy loaded.
- Not measured: real load time of the production build (a separate clean build served on its own port keeps failing because other sessions rebuild
  the same output folder); the numbers above are file sizes only.

## 2026-11-20 (09:15): layout shift re-measured (desktop dev server, 3 fresh runs per page)

- Home page CLS 0.002, 0.002, 0.002 (earlier 0.11, which was measured while several sessions were hot-reloading the server and before the audit-fixes
  changes to the hero and sample book). /themes 0.045 (one card shifting at about 2 s), /occasions 0.003 to 0.009. All under the 0.1 "good" limit.
  So the "layout shift on the home page" item is closed; /themes at 0.045 is fine but could be lower if the theme cards reserved their height.
- Helper still idle, no new task since 07:12.

## 2026-11-20 (08:50): keyboard-only use of the editor (desktop, Playwright)

- Good: 70 Tab presses gave a sensible order (editor bar, tool rail, then the panel), every stop had a visible focus ring, no stop was
  off-screen, Save draft is 4 presses away, Preview 5, Add to cart 6, and a clip art piece could be added with the keyboard alone (Enter on the tool,
  then on the piece).
- Minor: the "Preview book" button's accessible name reads "Preview bookPreview" (visible text plus a hidden duplicate with no space), which a
  screen reader says twice. Fix: keep one label.
- Minor: the Front cover / Pages / Back cover switcher comes after the whole tool panel in the Tab order (30 presses), so a keyboard user has to
  tab past every tool to switch from the cover to the pages. Fix: put the switcher before the panel in the DOM order or add a skip link.
- Helper still idle (no task since 07:12); the site answered in 0.07 s; 32 files changed in the tree.

## 2026-11-20 (08:20): big book test (desktop, Playwright)

The add-pages control is the "+" button at the end of the thumbnail strip (label "Add interior page", adds a spread of 2 pages), not "Add a spread".
- Speed with a big book: each click took about 230 to 270 ms from 20 up to 110 interior pages (no slowdown), page memory went from 31 to 49 MB,
  Preview of the 110-page book opened in 2.8 s (heap 37 MB), and a reload brought the whole 110-page book back in 1.7 s. No errors. Healthy.
- Problem: the editor lets the book grow past the limit. The button never disables and the book reached 110 interior pages, but the
  site says everywhere (pricing, FAQ, `MAX_PAGES = 100` in `src/lib/catalog.ts`) that 100 is the most. The customer only finds out at the order
  step (`OrderBookDialog.tsx` says "the most we can print is 100"). Suggested fix: at 100 pages disable "+" and "Add 2 pages" with a short
  explanation, or show a gentle notice when a click would pass 100.
- Also noticed: the thumbnail for the last page was not found by the name "Page 100" (names may be shorter or virtualised); not investigated.

## 2026-11-20 (08:30): Supabase project resumed

- Verified in the Supabase dashboard (Chrome, signed in as rosaliapandulo@gmail.com): role Owner; the other team member darkestwarehouse@gmail.com is a
  Developer. Organization "Namibian Memory Books", Free plan, two projects: `namibian-dev-queue` (helper queue, active) and
  "Namibian Memory Books" (website database, ref fnjtgfynsldrhqmenkld, eu-west-1, was paused).
- Rosalia pressed Resume herself (the click was blocked for me by the safety check). After that the dashboard no longer shows the paused page; its
  status read "Coming up..." then "Checking...", and the public address answers HTTP 401 on /auth/v1/health and /rest/v1/ (normal without a key).
  Not yet seen: a plain "Healthy" status. Free projects pause again after about a week without use.
- Not tested yet: cloud save, sign-in and orders against the live database (needs a test account; sign-in is off in preview mode).

## 2026-11-20 (08:00): helper result, 100-page test, Supabase check

  (new `resolveSpine(design)`, same spine wording and colour logic as the editor) and added one test for it; it found the page text boxes,
  spine and local saving already working and ran no tests or builds.
- 100-page book test: INCONCLUSIVE. The script could not find an "Add a spread" button (0 spreads added, book stayed at 20 pages), so no
  numbers for a full book. What it did show: Preview of a 20-page book opened in 2.7 s, heap 33 MB, and a reload restored the editor in
  1.7 s. To do: find the real control for adding pages (Product panel or Pages panel) and repeat.
- Supabase ownership check: not possible from here. In the controlled Chrome the Supabase dashboard never finishes loading ("Taking longer
  than expected") and the sign-in page needs a password, which must be typed by Rosalia. Evidence from Rosalia's own screenshot of the paused
  project: the page offers "Request upgrade to Pro" and a greyed "Resume project", which Supabase shows to members without owner or billing
  rights. That points to Rosalia NOT being an owner of that project. Needs her to open Organization settings, Team, and read her role.
- Himba and Herero art: none exists in the code or the clip art library (the roadmap lists "Himba/Herero heritage motifs" as waiting for a Namibian
  designer's review). Nothing to show.
- QA loop: re-armed at 07:55 for 08:15 (the previous tick ended without scheduling the next one). Fixed by always arming the next wake-up
  before a tick ends.

## 2026-11-20 (morning): direction change and accessibility scan

Rosalia's instruction: the website on a computer is the main focus; phones are no longer a priority. Phone findings below are kept
for later but marked (phone, parked).

Accessibility scan (axe, WCAG 2 A/AA and 2.2 AA) run on /, /themes, /occasions, /pricing, /faq, /cart, /terms, /contact and the editor
- Desktop (1440 px): all nine pages clean, no violations.
- (phone, parked) Editor at 390 px: 3 buttons with no accessible name (critical; in the editor header row, probably the icon-only
  Undo/Redo/Designs/My books buttons that only get a label on wide screens) and one touch target under 24 px ("Edit subtitle" on the cover).

## 2026-11-20 (morning): offline editing test (desktop, Playwright, network switched off after the editor loaded)

- Good: text typed into a page text box while offline was saved and was still there after going online and reloading. No errors.
- Problem, not fixed: with the network off, "Preview book" opens nothing (no dialog, no message) and "Add to cart" does nothing
  visible (no message, stays on the editor). Both fail silently. A customer on a flaky connection would think the button is broken.
  Likely cause for Preview: the page-turn engine and the flip book code load on demand and the request fails; for Add to cart the order
  call fails. Not traced further. Suggested fix: show a plain message ("You seem to be offline. Your book is saved on this computer.
  Try again when you are connected.") and keep the button usable. Handed to the helper-message list.

## 2026-11-20 (midday): "too primitive" feedback, print-worthy templates

Rosalia said the designs looked too primitive and asked for something people would want to print. She approved downloading
about 12 free-licence photos. Done and looked at in the browser:
- Ten Unsplash-licence photos saved in `public/samples/` with `CREDITS.md` (the two Unsplash+ results, a family braai and a
  friends photo, were skipped because they are paid). Unsplash blocks scripted page requests (a "checking your browser"
  page), so the photo pages were read in Chrome and only the image files were fetched from the image server.
- `StudioTemplatePreview.tsx`: `sampleImages` now returns real photos chosen per theme instead of tinted drawings.
- Six new photograph-led templates in `design-templates.ts` (wired into the occasions in `themes.ts`).
- Title-over-photo overlaps fixed on five templates (placement moved to the foot).
- `FlipBook.tsx`: host sized 2:1 on larger screens (removed the blank gap) and clipped sideways so the first turn no longer
  slides over the text beside it.
- Also fixed a type error another session left in `BookStudio.tsx` (`dataset["editor"]`), which would have stopped the build.

Seen, not fixed
- Only ten photos: birthday, friends, family and memorial themes reuse travel and graduation pictures (a birthday book shows
  graduates and a zebra). Needs real birthday, family braai, friends and memorial photographs (free ones for those subjects
  were all Unsplash+ or not found).
- Quiet Ivory still has a blank cover (minimal style has no picture).
- The home "Memorial books" tile is still a lone seventh tile with a flat product photo.
- Captions and cover subtitles on theme cards are very small.
- The editor does not warn when the draft photos are far larger than the printed size (not tested beyond 12 megapixels).
- tsc briefly failed twice because other sessions were mid-edit; always re-run after they settle.

## 2026-11-20 (morning): round 2, after the PC restart

Context: the PC was switched off overnight. After the restart the autostart script brought the website, ngrok and the helper
back by itself. At 07:10 the helper claimed a NEW task (id d1ed0bd8, "Continue the existing roadmap from 58749b2, build now,
test later") and is editing the same folder, alongside the audit-fixes session and two other sessions that are adding clip art
files (public/clipart/, docs/clipart-sources.md, work/). So the tree now has several writers; keep edits small.

Verified by running it (Playwright against the dev server)
- FIXED and re-checked: phone theme picker. At 390 px the theme cards were wider than the screen (card right edge at 533 px),
  so the "Flip through" and "Select" buttons were cut off and the main action of the picker was unreachable on phones. Cause:
  the card grid had one implicit column that grew to its widest content. Fix in `src/routes/themes.tsx`: `grid-cols-1` on the
  card list and `minmax(0, ...)` columns inside each card. After the fix nothing is wider than the screen and both buttons show.
  (The same overflow was in the committed version, not introduced by the audit-fixes session.)
- Audit item 1 (phone editor header) checked: Save draft, Preview and Add to cart are all inside the 390 px screen and 44 px tall.
- Audit item 2 (clip art picker) checked: thumbnails are now 76 px wide (were about 16 px).
- Photo upload stress: 30 photos of about 10 MB each (12 megapixels, 300 MB in total) were taken into the editor in about 2 seconds,
  stored in about 20 MB (photos are shrunk on import), the page heap stayed around 37 MB, the longest freeze of the main thread was
  0.76 s, a reload kept all 30 photos, no errors. This is healthy. Not tested: HEIC photos, 100+ photos, a low-memory phone.
- No console or page errors on the pages checked.

Seen, not yet fixed
- Theme cards and the home sample now differ by colour but all still use the same hills-and-mountains composition. Better, not
  yet convincing. Needs real themed content (see audit item 3).
- The home sample book was caught mid page-turn in a screenshot: the flipping page looks flat and skewed for a moment (normal for the
  engine) but the first frame a visitor sees is a cover with a tiny cover thumbnail, which reads as clutter. Not verified further.
- Dev server instability under load (see the earlier entry) is still unexplained; with three or four writers hot-reloading it, pages
  took 3 to 10 seconds. A real production run needs a clean build served on its own port (the first attempt returned HTTP 500 after
  another session rebuilt the output underneath it).

Not done yet (next ticks): offline editing test (the first two attempts timed out on a slow dev server), accessibility scan,
paused-database behaviour (cloud save, orders), 100-page book rendering, layout shift on the home page (0.11), production-build
size and speed, HEIC and oversized photo handling, keyboard-only use of the editor.

## 2026-11-20: design audit (home, themes, editor; desktop 1440 and phone 390)

Seen by looking at screenshots; fixes handed to the `audit-fixes` background session.

Critical for customers
1. Phone editor: the orange "Add to cart" button is cut off at the right edge; four stacked bands above the book.
2. Clip art picker thumbnails are 14-16 px inside 70-100 px buttons, mostly one colour; labels bigger than the art.
3. Every theme shows the same beige-hills interior pages (theme cards and the home sample).
4. Home "Flip through a sample" shows blank beige pages and leaves a large empty gap beside its text.

Images
5. Same four or five photos repeat across category tiles, Best sellers and occasion tiles.
6. Occasion grid is 3 + 3 + 1; the lone "Memorial books" tile is a flat studio shot.
7. Hero copy, buttons and a live countdown sit over the faces; photo looks AI-generated.
8. Photos are bigger than shown (hero 1600 px shown at 276-390; occasion 1000 px shown at 366). All lazy-loaded. Minor.
9. No alt text on 18 home images and 35 theme preview images.

Polish
10. Phone promo bar wraps to three lines and splits the "Test prices, not final" chip.
11. Cover text on theme cards about 7 px; cream-on-cream "Golden Vows".
12. Editor desk is mostly empty (book about 370 px in a huge area); "BACKGR." abbreviation.
13. "Decoration" button text touches its border; two Preview buttons; no left margin on the phone 3D book.

## 2026-11-20: infrastructure checks, round 1 (dev server, Playwright)

Observed
- No broken images, no console errors or page errors on /, /themes, /occasions, /pricing, /faq, /cart, /books.
- Dev server loads about 180-220 requests and 14-15 MB of JavaScript per page. This is the unbundled dev build, so it says
  nothing about production; production size must be measured from the built output (next round).
- /cart took 45 s and /books 80 s to load (LCP 55 s) and /terms timed out at 60 s during the run; afterwards /contact,
  /does-not-exist and every phone-throttled route returned HTTP 500, and the dev server log showed
  `h3 swallowed SSR error ... HTTPError` from `src/server.ts` (`normalizeCatastrophicSsrResponse`). A short time later the
  same routes answered 200 again, but `/` and `/themes` timed out at 30 s in a plain `curl` once. Probable cause: the dev
  server was overloaded by many parallel heavy loads while another session was editing files and hot reloading. Not
  reproduced in production. Needs a repeat against the production build.
- Home page: layout shift (CLS) 0.11 on desktop, above the 0.1 "good" limit. Likely the flip book section and images
  without reserved size. Not yet traced.
- Unknown routes answer 404 (good) but only after 1.4 s.

To do next: production-build measurements; photo upload stress (many 12-megapixel photos); offline editing; paused
database behaviour; accessibility scan.
