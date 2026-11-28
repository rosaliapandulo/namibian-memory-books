# Route walk (design director and QA pass)

Date: 2026-11-28. Site: http://localhost:8080, preview mode on, sign-in off, no prices. Desktop frame 1280x665.
Method: own Chrome tab, JS audit per route (headings, fonts, targets under 44px, text under 12px, em dashes,
broken images, horizontal scroll), screenshots at 0.6, console check, Tab key test on /.
Phone check: a blank-body page on localhost whose body was replaced by 390px iframes of /, /shop, /product, /create,
/cart, /pricing. No horizontal overflow (scrollWidth 375 inside 390 frames). Tablet 820px not walked.
Screenshots saved (Windows temp, folder C:\Users\rosal\AppData\Local\Temp\claude-chrome-screenshots-YP2Rwx\):
- S1 home old hero: screenshot-1795868592124-60.jpg
- S2 shop top: screenshot-1795868811782-63.jpg
- S3 product top: screenshot-1795868811787-64.jpg
- S4 editor Photos panel: screenshot-1795868876217-68.jpg
- S5 editor Layouts: screenshot-1795868876236-71.jpg
- S6 preview with invisible text: screenshot-1795868947718-74.jpg
- S7 order dialog: screenshot-1795868947721-75.jpg
- S8 cart: screenshot-1795868977096-77.jpg
- S9 404: screenshot-1795869097944-80.jpg
- S10 dark home new hero: screenshot-1795869209214-87.jpg
- S11 dark shop: screenshot-1795869209221-91.jpg
- S12 phone iframes (home, shop, product): screenshot-1795869255687-92.jpg

## Mid-change warning
Header, footer and home were edited while I walked. Seen changing:
- Home hero went from Jost uppercase "YOUR PHOTOS, IN A PRINTED BOOK." (S1) to Cormorant sentence case (S10). RW-001 is therefore likely fixed.
- Header: at the start / and /shop had a small header with italic terracotta "Memory Books" and icon-only cart; /product, /create and all other routes had a larger header with "Pricing", "FAQ" and a "Cart" label. Later / matched the larger one. RW-002 likely fixed.
- Dark toggle moved from the header into the footer area (button at page y about 3250).
- A "Popular books" card on / rendered as a blank cream box once, then loaded (lazy image).
Re-check RW-001, RW-002, RW-009 and RW-024 after those agents finish.

## Grades
| Route | Grade | One line |
| --- | --- | --- |
| / | B+ | Strong photography, new serif hero is right; toggle buried, sample book area empty on first paint |
| /shop | B | Clean, dark band header is heavy against ivory; pill chips round |
| /product/travel-photo-book | B- | Good layout; Start creating looks disabled and unexplained, "Soon" sizes faint |
| /occasions | B | Image cards are rich, gradients and rounded corners drift from flat |
| /occasions/wedding | B- | 19 text nodes under 12px, many small targets |
| /themes | C+ | Different chrome (no site header), slow, many 100px-high targets under 44px |
| /create (editor) | C | Cramped by site header, panel bugs, 10px labels, invisible text, 16s load |
| /cart | B | Calm and readable; heading and form good, hidden price handled |
| /books | D | Blank page: no heading, no content |
| /orders | B- | Empty state is one sentence and a link, fine but bare |
| /pricing | C+ | Orange gradient squares break flat rule; no prices, only "ask us for a quote" |
| /how-it-works | B | Good type; two em dashes |
| /delivery | B | Plain, fine |
| /faq | B | Accordion is clean; row rhythm tight |
| /contact | C+ | Personal Gmail only, no form, half-empty page |
| /terms /privacy /returns | B- | "Draft" notice shown to the public; numbered H2s |
| /print | C | Internal tool in public nav space; page titles say "Dune Walk" for a print file |
| /auth | C | Renders "My books" (title and URL mismatch) |
| 404 | B | Good tone; title tag is the home title |
| /phone-upload?s=TESTCODE | C | No validation of the code, brand missing, almost empty |

## Findings
### Blockers and majors
RW-001 (major, likely fixed) / hero headline: set in Jost uppercase bold, two voices on the site (S1). Fix: Cormorant 600, sentence case, accent word in terracotta (now done in S10; confirm it is the final build).

RW-002 (major, likely fixed) header: two different headers across routes (small + italic terracotta wordmark, icon-only cart on / and /shop; larger + "Cart" label + Pricing + FAQ elsewhere). Fix: one header component, wordmark one colour (ink), no italics.

RW-003 (blocker) /create editor, Add to cart path: the Order dialog "Save and add to cart" works and lands on /cart (S7, S8), but /cart shows the editor for a few seconds first with the URL already /cart (stale frame, about 4 to 6 s). Fix: show a quiet "Adding to your cart" paper overlay with a spinner until the cart view is mounted.

RW-004 (major) /create load: "Loading your draft..." on the site chrome for about 16 s before the editor appears; no progress, footer visible beneath. Fix: full-bleed ivory loading state with one line of Cormorant and a thin progress rule; hide footer while loading.

RW-005 (major) /create: the Themes rail button replaces the editor with the "Choose a cover design" gallery on the same URL; reloading /create then lands on that gallery, and I had to press "Use this design" to get back. No way back to the editor except the card. Fix: Themes opens as a side panel like the other tools, or keep a visible "Back to editor" link at the top.

RW-006 (major) /create Preview: the new text box "Your text" is dark ink on the dark cover, nearly invisible (S6). Fix: new text boxes default to the cover's readable colour (paper on dark, ink on light), min 4.5:1.

RW-007 (major) /create rail: Text tool with title editing gives a blank left panel (everything scrolled away); clicking a rail tool scrolls the whole page (page scroll, not panel scroll). Clipart rail click showed the cover panel (Add free elements, Book cover, Spine), not a clipart library. Fix: lock page scroll when the studio is open (studio fills the viewport under the header), make each rail tool open its own panel.

RW-008 (major) /create viewport: site banner plus header plus editor header plus toolbar take about 220 px of a 665 px window; the book canvas gets about 250 px. Fix: in the editor hide the promo banner and the site header, keep only the studio bar.

RW-009 (major) /books: blank page. Title is "My books", but no H1, no empty state, only the footer. Fix: same as /orders empty state: Cormorant "My books", one line, "Start your book" button. Possibly mid-change (/auth renders the proper My books content).

RW-010 (major) /themes (and "Create a book" button): the click on "Create a book" goes straight to /themes, which has no site header and a left category rail; first paint shows empty cream cards for several seconds. Screenshot timed out once. Fix: skeletons with the correct 4:3 paper ratio, or priority-load the first 6 images; restore the site header or a clear "Back to shop" plus logo.

RW-011 (major) Touch targets: 26 to 46 interactive elements per page are under 44 px (home 30 of 54, /shop 37 of 46, /themes 98 of 100). Most are nav links (36 px high), chips, size tiles (20x20 icon plus label), qty buttons. Fix: min-height 44px with padding on every link and chip; keep the visual size, grow the hit area.

RW-012 (major) Text under 12px: home 15 nodes, /occasions/wedding 19, editor rail 10px uppercase ("BACKGROUND" nearly touches the edges, S4, S5). Fix: 12px sentence-case labels, rail 76px wide.

RW-013 (major) /product: "START CREATING" is rendered at about 40% opacity until a size and finish are chosen (S3); it reads as broken. The helper line "Choose a size and finish to start" is tiny and below. Fix: pre-select the first available size and Matte, or move the helper line above the button in 14px ink.

RW-014 (major) /pricing: size illustrations are orange-to-gold gradient squares with shadow, off the flat Dune Paper direction; there are no prices (expected, no prices set) and the only action is a vague "ask us for a quote". Fix: flat ivory squares with a 1px ink hairline and true aspect ratios; one terracotta "Start a book" link.

RW-015 (major) Legal pages: each shows "Draft: this page describes how the shop works today and is waiting for the business to review it." publicly; numbered H2s ("1. Who we are") in display serif. Fix: remove the draft banner before launch or move to a small muted note; drop numbers or use Jost eyebrow numerals.

### Minor
RW-016 (minor) Dark mode toggle moved from the header to the footer; discoverability is poor, and the first click on the old header button earlier changed nothing for another walker (could not reproduce: it works, class "dark" on html, persists across routes). Fix: put an 44px icon button in the header or a "Theme" row in the footer with a visible label.

RW-017 (minor) Dark mode coverage: / and /shop (S10, S11) are good (charcoal #1E1815, terracotta lifted). Editor, cart and dialogs not verified in dark.

RW-018 (minor) Radius: home, occasions and shop cards use about 12 px corners (9 elements over 8 px on / and 7 on /occasions); the brief is 4 px. Fix: cards and image tiles 4 px, buttons 4 px, chips can stay pill only for filters.

RW-019 (minor) Chips and buttons: "SHOP PHOTO BOOKS" old CTA and "START A BLANK BOOK" dashed outline pill (S1) looked unfinished; the new hero uses a filled terracotta button plus text link (good). Keep one filled CTA per view.

RW-020 (minor) Promo banner: "PREVIEW MODE: SIGN-IN OFF" gold chip in the banner is a dev label visible to everyone; and it shrank to "DESIGN ONLINE FOR FREE · PRINTED IN NAMIBIA" (dropped "DELIVERED NATIONWIDE") on later builds. Fix: hide the preview chip outside a dev flag; banner is a slogan strip, consider removing it entirely for a quieter top.

RW-021 (minor) /occasions: H1 "Choose an occasion" then five H2 cards, 28 targets under 44 px; 7 elements over 8 px radius. Fine hierarchy; add 4 px radius and larger link area on "Browse cover designs".

RW-022 (minor) /occasions/wedding: two H1 elements ("Weddings and anniversaries" and "Choose a cover design") and duplicated H2 text for each card ("Golden Hour" twice); 19 text nodes below 12 px. Fix: one H1, card titles once.

RW-023 (minor) Order dialog (S7): sizes list lets "Grand Square" stay selectable with no price note; finish (Gloss) is hidden below the fold of the dialog; the sticky button overlays it. Fix: show all choices without scrolling at 665 px (two columns) or a progress line.

RW-024 (minor) Cart: cart badge shows a number in terracotta circle plus the word "Cart"; with a draft only (not added) it should read 0 or hide. The count stayed 1 across all routes after my add (expected). Cart page is good: Cormorant H1, calm fields. Field border contrast looks about 3:1 now (improved).

RW-025 (minor) /cart "Place preview order" and Card payment disabled: copy is plain and honest. "Preview mode: the order is saved in this browser only" is correct for a preview and should be hidden at launch.

RW-026 (minor) /how-it-works: two em dashes in body copy ("privately — only you and our print team"). Fix: use a comma or full stop. Home and others had zero.

RW-027 (minor) /contact: only a personal Gmail and phone, no form, no hours or address; big empty ivory band under the cards (S: scrollH 1019). Fix: add a short form, or at least "We reply within..." only if true; keep copy factual, no invented claims.

RW-028 (minor) /print: internal print sheet is reachable; the H1 is the book title "Dune Walk"; page title "Print file". "42 empty photo spaces will print as plain paper" good. Fix: noindex, link only from the editor; keep out of navigation.

RW-029 (minor) /auth: preview mode shows "My books" content under title "My books"; no sign-in form is shown (sign-in off, as briefed). Fine for now; flag that the sign-in design could not be evaluated.

RW-030 (minor) /phone-upload?s=TESTCODE: shows "Choose photos" button for any code, no sign that the code is invalid; no brand context beyond header; lots of empty ivory. Fix: validate the code, show "Sending to: Dune Walk" with a success state; hide the site nav on this phone-only page.

RW-031 (polish) 404: good voice ("This page is missing"), terracotta button; title tag equals the home title. Fix: "Page not found — Namibian Memory Books" without an em dash, e.g. "Page not found | Namibian Memory Books"; add three helpful links.

RW-032 (polish) Product page: "SOON" badges on 29.7 x 21 and 21 x 29.7 are tiny and faint (S3); selected size tile has a heavier border but no check. Fix: 12px gold-soft badge with ink text; selected tile gets ink border 2px plus a tick.

RW-033 (polish) Home "Flip through a sample book." section: the left column text sits next to a large blank area on first paint (sample book loads late). Fix: placeholder book shape at the final size.

RW-034 (polish) Footer: Occasions list is 7 links at 44 px+ line height; fine, but the footer is heavy at about 360 px. Shorten to 5 occasions + 3 legal.

RW-035 (polish) Focus: Tab order on / is sane (Skip to content, logo, Shop, Occasions, ..., Cart). Focus ring is a teal 2px outline (good); Occasions link showed an ink 2px outline instead of teal, and the Cart button shows a teal box-shadow ring with a rounded corner larger than 4 px. Fix: one rule, 2px teal, 2px offset, 4px radius for every control.

RW-036 (polish) Images: no broken images on any route (0 across all). Alt text not audited in detail.

RW-037 (polish) Console: no errors on / during my pass (tracking began after load, so load-time errors not captured). Earlier walker saw only vite debug lines.

RW-038 (polish) Typography: headings on content routes use Cormorant; section titles on / and /shop were Jost uppercase in the earlier build (H2 "Photo books", "By occasion", "Calendars", "Prints & boxes" in Jost); later build uses Cormorant for "Popular books" (good). Prices must stay in Jost: no prices set, so not testable.

## Dark mode result
Toggle: button aria-label "Switch to dark theme"; click adds class "dark" on html, body goes rgb(250,245,236) to rgb(30,24,21), persists to /shop. Works on / and /shop (S10, S11). Not tested on /create or /cart.

## Keyboard Tab order on /
Skip to content, logo link, Shop, Occasions, Pricing, How it works, FAQ, Create a book, Cart, account. Focus ring visible (teal 2px outline) on logo and skip link; ink outline on Occasions; box-shadow ring on Cart. No traps.

## Ten findings that most hurt perceived quality
1. RW-004 and RW-003: the 16 s "Loading your draft..." plus the stale editor frame before /cart.
2. RW-008: the editor is squeezed under banner, header and toolbar; the book is tiny.
3. RW-006: new text invisible on dark covers (preview and canvas).
4. RW-005 and RW-007: Themes tool leaves the editor; Clipart shows the wrong panel; page scrolls on rail click.
5. RW-009: /books is a blank page.
6. RW-010: /themes empty cream cards and a missing site header.
7. RW-013: Start creating looks disabled.
8. RW-011: touch targets under 44 px nearly everywhere.
9. RW-012: 10px uppercase rail labels and many sub-12px nodes.
10. RW-014 and RW-018: gradient size squares on /pricing and 12 px rounded cards against flat, 4 px Dune Paper.

## Routes not fully reached or verified
- Tablet 820 px: not walked (window cannot be resized; only 390 iframes done for six routes).
- Mobile /create editor: the iframe stayed on "Loading your draft..." in the 20 s I allowed, so phone editor layout is unverified. Mobile /cart stayed on a spinner in the same window.
- Sign-in form: /auth shows My books in preview mode, so the real sign-in design could not be seen.
- /cart with several items, remove item, form validation errors (submit not tested to avoid creating an order).
- Dark mode on /create, /cart, dialogs.
- Editor Photos upload, Autofill, Layouts apply and Clipart library (the Clipart rail button showed the cover panel; library not reached).
- /product Add to cart on the product page: the page only has Start creating (to /themes), the order dialog is in the editor; I used the editor path.
- Note: another agent had tabs 1687836171, 1687836181 and 1687836189 open on /admin and /; I left them untouched and closed only my own tab.
