# Design proposal and two-week build sequence

Status: PROPOSED. Nothing here is applied. Method: read the five source documents only; no source edited, no browser. "By hand" means calculated by me, not run through a tool. Rules honoured throughout: flip-book engine, page renderer, print sheets, cart.tsx/admin.tsx, supabase/ and drizzle/ untouched; two font files; no tool names in code or docs.

## 1. Feasibility check of the fix plan (batches A to G)

Overall verdict: the plan is careful and mostly sound, but it is optimistic in four places. (1) Its "4 to 5 developer days" leaves out browser checks, the owner round trips and the production-build checks it asks for itself; I put it at 8 to 10 working days, which is the whole two weeks. (2) It says batches share no files, which is false (SiteFooter, `__root.tsx`, the order-choice contract). (3) Its editor-shell fix would clip the page on phones. (4) Several of its tests prove nothing (class-name checks, a mocked scrollY). It also omits three things the design language and the approved ideas require: 44px touch sizes, the font budget, and the 12px text floor.

### Cross-cutting problems

- **File ownership is not clean.** `SiteFooter.tsx` is edited by UX-002 (batch D), UX-016, 018, 025 (batch E). `__root.tsx`: section 1 gives A a one-line change, then UX-006 says leave it unchanged, while UX-021's skip link needs `id="main"` there. If A drops the change, nobody owns it. Fix: one owner for `__root.tsx` and `SiteFooter.tsx`: batch E.
- **Shared contract between B and C.** C writes size/finish into the URL; B reads `PRODUCT_CHOICE_KEY`. Nobody defines which wins, or what happens when a stored id no longer exists. Decide: URL wins, then storage, then defaults; an unknown id falls back to the default, never to blank.
- **A touches `create.tsx`, which is also where TD-004 and TD-006 live.** UX-009's skeleton ("while `!loaded`") sits on the exact flag TD-004 says is set wrongly on load failure. Do TD-004 first or the skeleton will hide the bug.
- **Tests are weak.** About half the tests assert Tailwind class names (brittle, prove nothing about looks). jsdom has no layout, so "scrollY stays 0" (UX-006) and the crop/overflow checks are vacuous. The only high-value automated test is missing: a contrast test that reads the tokens from `styles.css` and asserts the ratios (the plan's contrast figures are hand calculations). Add that. Keep browser checks, but at three widths (390, 820, 1280) and on a production build, not the dev server.
- **Dev-server timings are not evidence.** UX-009 itself says so; schedule one production-build check before any speed work.

### Batch by batch

**A. Order path and editor shell (plan: L; realistic 2 to 3 days). Highest risk.**
- Plan is wrong on mobile: it wraps the studio in `fixed inset-0 overflow-hidden` and says phones "still scroll as a document". Inside a fixed overflow-hidden box there is no document scroll; below 900px the stacked rail/panel/canvas would be clipped. The wrapper must be `overflow-y-auto` below `lg` and `overflow-hidden` at `lg+`, with `100dvh` not `100vh`, and the keyboard on iOS checked.
- Accessibility regression: the site header and footer stay mounted under the overlay, so Tab reaches hidden links and screen readers read them. Needs the chrome hidden or `inert` while the studio is open (cleanest: studio sets one attribute on `<html>`, the chrome is marked by batch E, one CSS rule in G hides it). This is a three-batch dependency the plan does not mention.
- UX-007: an overlay card above the canvas can swallow clicks on the cover's own photo and title targets. The roadmap records an earlier bug of exactly this kind (thumbnail artwork intercepting clicks). Place the invitation beside the canvas or make the overlay pointer-events none except its buttons.
- UX-009: the skeleton and the 3-second "sign in" fallback are fine, but only after TD-004.
- Tests: the BookStudio tests are the right place; the scroll test is meaningless. Replace with: studio root has `data-studio`, chrome is `inert`, `autoFocus` absent from CoachMarks.
- Rule conflicts: none (BookStudio.tsx and create.tsx are not renderer files). Do not "fix" renderer parity; the plan correctly declines. Tell the owner the empty-cover colour difference between editor and Preview stays.

**B. Order dialog (plan: M; realistic M, 1 day). Risk: money-path front door.**
- Collapsing size/cover/finish behind "Change options" is good, but a choice stored a week ago may be stale; a customer could order a size they forgot. Show the summary with the price and a visible "Change" link, and open the options when any stored value is missing or invalid.
- The summary must cope with hidden prices (no price shown today for most visitors, see TD-001).
- Hidden dependency: C's URL params (above). Existing external e2e scripts click the radios; they live outside the repo and will break (TD-015).
- Tests are adequate if they add: invalid stored id opens the options; double click still calls `addToCart` once (the `submitting` guard).

**C. Product and themes (plan: M; realistic M). Low risk.**
- UX-014 (default 20 x 20 matte) is a product decision disguised as a fix: a customer who never looks at finish now orders matte. Acceptable, but owner should say yes.
- UX-013 (hide unlisted sizes) depends on `STUDIO_ORDER_SIZES` staying accurate; also filter the specification list (the plan notes it).
- UX-011: confirm `StudioTemplatePreview.tsx` is a wrapper and not renderer code before touching it; stop if it is.
- Missing: product and card photos have no reserved width/height (approved idea 9). Add it here, it prevents layout jump on slow links.
- Tests: class assertions are low value; keep the behavioural ones (Start creating enabled, themes shows "20 x 20").

**D. Content pages (plan: M; realistic S plus waiting). Blocked on owner.**
- Cannot finish until contact details arrive. The code part (hide Contact links when `CONTACT.configured` is false) is half a day. Footer conflict with E, see above.
- UX-024's "one CTA per page" test is fine.

**E. Site chrome (plan: M; realistic M). Low risk.**
- UX-003 is unverified in the plan ("could not locate a defect"). Build the test first; if the toggle works, the finding was a walk artefact. Do not spend a day extending dark mode for a toggle the owner may want removed (see decision 4).
- UX-004 and UX-016 are trivial. UX-021 needs the `__root.tsx` line (owner: E).
- Must also add the chrome marker for A.

**F. Home (plan: M; realistic S to M). One real error.**
- The plan accepts a terracotta headline accent over the dark overlay at "about 3.3:1". By hand it is about 2.7:1 (`#A8482A` on `#2B211B`: luminances 0.1315 and 0.0168), and a photo gradient can be worse. It fails even the large-text 3:1. Use the dark-theme orange `#E58A62` (about 6:1 on that ink, by hand) for the accent word.
- The plan makes the accent word italic. A real italic is a third font file. With a two-file budget, no italic: colour only.
- The hero is the largest contentful paint: preload the display font and keep the headline a real text node.
- UX-015 and UX-023 are one-line changes; fine. TD-026 is fixed by UX-023, merge them.

**G. Tokens and primitives (plan: M; realistic M, but widest reach).**
- Right to run first. But: the token values are hand calculations, so ship the automated contrast test with it. `--input` going to 3.6:1 darkens every field including `cart.tsx` and `admin.tsx` (inherited, allowed, visual review only; the cart's "nearly invisible" fields get better).
- Missing from the plan, required by design-language: input/button height 44px. Apply it only on coarse pointers (`[@media(pointer:coarse)]:h-11`) so desktop admin tables and studio panels do not change density. Also the 12px floor sweep (11 files use `text-[10px]/[11px]`), self-hosted fonts, the toast restyle (sonner is in the file list but no finding drives it).
- The global reduced-motion rule is safe for the flip-book (its turns are driven by script, and it already shortens for reduced motion) but must be tried with a reduced-motion browser setting once.

## 2. One merged build sequence (ten working days)

Duplicates merged: UX-023 = TD-026 (countdown) = idea 5 ("arrives by"); UX-001 residual + idea 7 (guest order) + TD-020; UX-007/026 + idea 6 (proof preview) + TD-012 (photo checks at add time); UX-006/019/020 + idea 1 (simple mode) + idea 11 (touch size); idea 9 + idea 12 + TD-031 + design-language item 8 (images and fonts); UX-009 + idea 10 + TD-004/006/025 (saving and loading).

Not in these two weeks and why: TD-001 (prices on a server; blocked on the hosting decision and a Lovable schema change), TD-002/008 (need Lovable), the signed-in staging run TD-020, TD-018 (printer spec), guest checkout, order tracking, share-with-family, "we design it for you", offline editor, data-saver, editorial pages. Each depends on a decision or a person outside the code.

| # | Days | Work (merged ids) | What the owner sees afterwards |
| --- | --- | --- | --- |
| 1 | 1 | Safety net: TD-004 (no autosave after failed load; refuse empty-over-full; Retry message), TD-009 (log email failures, add a timeout), TD-007 text (email stops pointing at a missing upload page), TD-011 (confirm and fix lost error messages), TD-010 minimal (structured server log of order and email failures), TD-014 CI if Lovable allows `.github/` | Nothing new on screen except an honest email sentence and "We could not open your saved book. Try again" instead of an empty editor. Reassurance, not looks. |
| 2 | 1 to 2 | Foundations (G + fonts): tokens, teal focus ring, field borders, reduced motion, 44px on touch, 12px floor, two self-hosted font files, script fonts only in the editor, contrast test | Same look, but form fields are visible, the keyboard focus ring is clear, buttons are finger-sized on tablets, and the first screen loads faster. |
| 3 | 3 to 4 | Front door (E + F): opaque header, quiet header button (green gone), skip link, hero in the serif voice with no countdown, "arrives by" line (empty until dates exist), footer, sample book starts on the cover, reserved image space | The new home page and header: the first thing the owner can show a customer. |
| 4 | 5 | Choice path (C + B): size and finish carried product to themes to order dialog, defaults, one terracotta Select per card, product page type, order dialog as a short confirmation | Pick a book once and never be asked again; the order panel is one summary and one button. |
| 5 | 6 to 8 | Studio (A + idea 1 + TD-006 step + TD-012 at add time): full-screen editor, Simple mode on by default, cover invitation, readable rail labels, tour beside the tools, "Opening your book", persistent storage request and a "kept on this device" banner, bad-photo badges when added | A calm full-screen editor with photos, text and layouts first and "More" for clip art, borders and backgrounds. |
| 6 | 9 | Content and gates (D + TD-030): contact details in, pricing and delivery closing calls, footer contact, server refusal of orders until launch flags are true | Contact page is real; the shop cannot take an order it cannot honour. Needs the owner's data by day 8. |
| 7 | 10 | Verification and sign-off: production build, three widths, throttled slow connection, keyboard walk, reduced motion, contrast test green, doc updates, owner review page | A reviewed, checked build, ready for the owner to approve. |

Then week 3 onward: server prices (TD-001) once hosting is decided, proof-of-payment upload (TD-007 full), atomic order (TD-002), staging end-to-end run (TD-020), guest order and tracking.

## 3. Design direction

### 3.1 Name and idea: "Dune Paper" (A, recommended)

In plain words: the website should feel like the end papers of a well-made photo book. Warm ivory paper, deep brown ink, one terracotta accent used sparingly, and the customer's photographs doing the talking. Headlines are set in an elegant serif, in ordinary sentence case. Everything else is quiet: thin lines instead of boxes, no shadows unless something floats, generous space. Nothing moves unless the customer touches it. It is a book house, not a gift shop.

A luxury editor would say: one accent, not three; photography leads; type carries the brand; space is the luxury; remove anything that is only decoration. This proposal therefore demotes the design-language's teal, dusk and fog colours: teal is kept only for the keyboard focus ring and information, dusk and fog are not built. Gold appears only as a badge fill.

### 3.2 Colour tokens (final values; add, never rename)

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--background` | `#FAF5EC` | `#1E1815` | page |
| `--card`, `--popover`, `--paper` | `#FFFCF6` | `#2A221D` | raised surface |
| `--foreground`, `--ink` | `#2B211B` | `#F3EBDD` | text |
| `--muted-foreground` | `#6B5B4E` | `#BBAE9F` | secondary text |
| `--muted`, `--secondary` | `#F1E8DA`, `#EFE4D3` | `#352C26` | quiet fills |
| `--accent` (hover fill) | `#EAD9C2` | `#3D332C` | hover, selected row |
| `--primary` | `#A8482A` | `#E58A62` | the single accent |
| `--primary-deep` | `#8A3A20` | `#F0A07C` | hover |
| `--primary-foreground` | `#FFF9F0` | `#1E1815` | text on accent |
| `--accent-on-ink` (new) | `#E58A62` | `#E58A62` | accent word on dark photo overlays |
| `--ring`, `--teal` | `#1F6F78` | `#5FB6BE` | focus only |
| `--border` | `#E3D6C3` | `#3D332C` | hairlines (decorative) |
| `--input` | `#8F7F70` | `#8A7B6D` | field and control edges (3:1 or more) |
| `--success` | `#3F6B4A` | `#8FC79B` | saved, delivered (dark value to check at build) |
| `--destructive` | `#B3261E` | `#F08A80` | errors (dark value to check at build) |
| `--gold-soft` | `#F2D79A` on text `#5C3F00` | `#4A3A1A` on `#F2D79A` | "New", "Soon" badges only |

Ratios by hand: ink on page 14.5; muted text 6.0; primary on page 5.3 and white-ish on primary 5.5; ring 5.4; `--input` 3.57 on page, 3.77 on card; accent-on-ink about 6 on `#2B211B`. The three dark values marked "check" are verified by the contrast test in step 2, not by me.

Rule: 60 paper, 30 ink, 10 terracotta. One terracotta button per view. Book pages stay paper-coloured in dark mode.

### 3.3 Type: two font files

- Cormorant Garamond, one variable roman file (weights 500 to 600), latin subset, self-hosted woff2. No italic file: emphasis by colour, never faux italic.
- Jost, one variable file (400 to 500), latin subset, self-hosted woff2.
- Dancing Script and Caveat load only inside the editor, on demand. Fallbacks: `Georgia, serif` and `system-ui, sans-serif`. Preload the Cormorant file (it paints the hero).
- Prices and numbers in Jost, `tabular-nums`, never in Cormorant.

| Style | Size / line | Face and weight | Use |
| --- | --- | --- | --- |
| Display | clamp(2.5rem, 6vw, 4.5rem) / 1.05, tracking -0.01em | Cormorant 500 | hero only, one per page |
| H1 | 2.25rem / 1.15 | Cormorant 500 | page titles |
| H2 | 1.75rem / 1.2 | Cormorant 500 | sections |
| Card title | 1.375rem / 1.25 | Cormorant 500 | product and occasion names |
| H3 | 1.125rem / 1.3 | Jost 500 | panels, dialogs |
| Body | 1rem / 1.6, measure 65 characters | Jost 400 | reading, inputs (16px) |
| Small | 0.875rem / 1.5 | Jost 400 | helper, meta (UI floor 14px) |
| Eyebrow | 0.75rem / 1.4, tracking 0.14em, uppercase | Jost 500 | one per section at most |

Sentence case everywhere except eyebrows. Buttons are verbs in sentence case.

### 3.4 Space, radius, shadow, motion

- Spacing: 4px base; 4, 8, 12, 16, 24, 32, 48, 72, 96. Sections 96px apart on desktop, 64px on phones. Gutter 20px phone, 32px desktop. Content width 1200px; reading width 65 characters.
- Radius: keep `--radius` 0.5rem for buttons and inputs; cards and photos 4px (editorial, nearly square); dialogs 12px; badges full. No `rounded-2xl` on cards.
- Shadow: flat by default. One soft shadow for floating things (menus, toasts, dialogs). No shadow on a card that already has a border. Book objects keep their own shadow.
- Motion: 150ms colour changes, 250ms panels, nothing decorative. No autoplay, no parallax. Reduced motion respected globally.

### 3.5 Header (opaque, 72px; promo bar only when there is a real message)

```
+--------------------------------------------------------------------------+
| Namibian Memory Books      Shop  Themes  How it works  Pricing  FAQ      |
| (Cormorant 22, wordmark)   (Jost 15, ink, no uppercase)  [Create a book] |
|                                                              (outline)  Cart(1)|
+--------------------------------------------------------------------------+
  1px --border under it. Background solid --background, no blur.
```
- Active link: 1px terracotta underline offset 6px. Focus: 2px teal ring.
- "Create a book" is an ink outline button; the hero owns the one terracotta button.
- Phone: wordmark left, Cart and a menu button right (44px each); menu is a full-width sheet.
- Dark toggle: leaves the header and sits in the footer (decision 4).

### 3.6 Home hero

```
+--------------------------------------------------------------------------+
| [ full-bleed photograph, max 640px tall, 80dvh on phones ]               |
|                                                                          |
|   PRINTED IN NAMIBIA                         (eyebrow, ivory 75%)        |
|   Your photos, in a                          (Display, ivory)            |
|   printed book.                              ("printed book" in          |
|                                               --accent-on-ink)           |
|   Photo books made in Windhoek, from 20 pages.   (Body, ivory)           |
|   [ Shop photo books ]   Flip through a sample ->                        |
|        (terracotta)           (text link, underline on hover)            |
+--------------------------------------------------------------------------+
   Bottom-left text on a 0 to 60% dark gradient, left aligned.
   One quiet line below: "Order by <date> for delivery before <date>"
   (rendered only when ORDER_DEADLINES has data). No countdown.
```
After the hero: occasion tiles (four across, 4:5 photos, serif caption under each, no box), then the sample book opening on its cover, then three steps in a row, then a closing call. Maximum one image per idea; no icons in circles.

### 3.7 Product card

```
+-----------------+
| [photo 4:5]     |   photo on --paper, 4px radius, no border, no shadow
|                 |   width and height reserved (no layout jump)
+-----------------+
 TRAVEL                      eyebrow 12px muted
 Skeleton Coast Journal      Cormorant 22, ink; underline on hover/focus
 From N$ 450                 Jost 14 muted; the line is omitted if no price
```
The whole card is one link. Nothing appears only on hover. Image `loading="lazy"`, smaller sizes for phones.

### 3.8 Editor shell (full screen, Simple mode on)

```
+--------------------------------------------------------------------------+
| <- Back   Namibian Memory Books | My Skeleton Coast Book | Saved here   |
|                                          [Preview]  [Add to cart]        |
+------+---------------------+---------------------------------------------+
| Photos| Properties (300px) |            canvas on --studio-canvas        |
| Text  | for the chosen tool|        +-------------+-------------+        |
| Layouts|                   |        |  left page  |  right page |        |
| Cover |                    |        +-------------+-------------+        |
| More v|  (clip art, borders|                                             |
|  76px |   backgrounds,     |    Undo  Redo            Page 3 of 20       |
|       |   themes)          |                                             |
+------+---------------------+---------------------------------------------+
| filmstrip of pages, 96px, scrolls sideways                               |
+--------------------------------------------------------------------------+
```
- Top bar 56px; rail labels 12px sentence case; active tool terracotta fill.
- "Saved here" is the honest status; a one-line banner says "Kept on this device only. Save to your account to keep it safe" until saved.
- Empty cover: a calm well with "Choose a cover photo" and a "Try with sample photos" link.
- Below 900px: rail becomes a bottom bar, properties a bottom sheet with "Done", the whole shell scrolls inside its box.
- The tour tip sits to the right of the rail, never over it.

### 3.9 Cart and checkout (cart.tsx is off limits today; this is the target once the owner lifts it, after TD-001)

```
 1 Your books ----- 2 Delivery ----- 3 Confirm        (text steps, thin line)

 Left (60%)                                  Right (40%), sticky summary
 +------------------------------------+     +-----------------------------+
 | [cover]  Skeleton Coast Journal    |     | Order summary               |
 |          20 x 20 cm, matte, 1 copy |     | 1 book          N$ 450      |
 |          Change  Remove  Save later|     | Delivery        N$ 60       |
 +------------------------------------+     | Total           N$ 510      |
 Delivery: name, phone, address, region     | [ Place order ]  (48px)     |
 (labels above, 44px fields, errors inline) | Pay by EFT. Bank details    |
                                            | arrive on the next screen.  |
                                            +-----------------------------+
```
- Confirmation page: "Thank you. Order NMB-0042", the bank details, "Upload your proof of payment" (TD-007), the "arrives by" date, a line offering an account (idea 7).
- Errors appear inline under the field with an icon and `role="alert"`, plus one summary at the top; no toast-only errors.
- Phone: summary collapses above the button; one column.

### 3.10 Empty and error states (one pattern)

A 96px two-tone clip-art piece in ink and terracotta (use an existing clip art, no new commissioning), a Cormorant line, one sentence, one button. Never apologetic or alarming.

```
        [clip art]
   Your cart is empty
   Start a book and it will wait for you here.
        [ Shop photo books ]
```
| State | Line | Action |
| --- | --- | --- |
| Empty cart | Your cart is empty | Shop photo books |
| No photos | Your book is empty. Add photos and we will lay them out for you. | Add photos |
| Empty cover | Choose a cover photo | Choose a photo; sample photos link |
| My books, none | You have no saved books yet | Start a book |
| Not signed in | Sign in to see this page | Sign in |
| Draft could not open | We could not open your saved book. Your photos are safe. | Try again |
| Offline | You are offline. Your changes are kept on this device. | (banner, no action) |
| Order failed | We could not place your order. Nothing was charged. <reason> | Try again; WhatsApp link |
| Photo problem | This photo cannot be printed (too large or damaged) | Remove (badge on the photo) |
| Price hidden | one muted line: Price shown at checkout | none |
| 404 | We could not find that page | Go home |

### 3.11 Alternatives

**A. Dune Paper (refined editorial) - recommended.** Everything above.
- For: matches the palette, the Cormorant and Jost choice and the flip-book look the client already approved; cheapest (tokens and class changes, no new files); best on slow connections (fewer images, fewer fonts); photographs look better against quiet chrome.
- Against: less "fun" for baby and birthday books; relies on strong photography, so weak mock-ups show.

**B. Sundowner (warmer, more playful).** Terracotta and gold both active; tinted section backgrounds (clay, soft gold); 16px radius; clip art stickers on cards; a script face for one accent word per page; rounder buttons; friendly microcopy.
- For: warmer for gifts, babies and birthdays; clip art library becomes a visible brand asset.
- Against: a third font file (script) breaks the two-file budget; more colour means more contrast checks and a weaker "luxury" signal; more clutter on small screens; harder to keep consistent with the customer's own pages.

### 3.12 What I would not do

- No carousel hero, countdown, "only 3 left" badge or discount pop-up. Pressure is the opposite of luxury.
- No second or third accent colour in the interface. No gradients, glass, blur or glow on chrome.
- No uppercase buttons or headlines; no faux italics; no script font outside the editor.
- No newsletter modal, chat bubble, or auto-playing anything.
- No invented reviews, quotes or customer counts; real ones only, with consent.
- No new component library, animation library, or page transitions.
- No dark mode as the default; no restyle of the covers, the flip-book, the print sheets or the customer's pages.
- No new clip art commission until the owner picks the direction.

## 4. Decisions only the owner can make

Answer yes or no; the default is what I would do if you say yes to everything.

1. **Direction.** Approve "Dune Paper" (A) rather than "Sundowner" (B)? Default: yes, A.
2. **Contact details.** Provide a WhatsApp number, email and hours (address optional) by day 8. Default: WhatsApp and email now; until then the Contact links are hidden, not left as a placeholder.
3. **Remove the green header button** and make it an outline button? Default: yes (it was never an approved brand colour; please confirm).
4. **Dark mode.** Keep it, but follow the visitor's device setting and move the toggle to the footer? Default: yes. Alternative: remove dark mode completely.
5. **Remove the Christmas countdown** and show a plain "order by" line only when real last-order dates exist? Default: yes. Needs the real dates from you or the printer.
6. **Prices.** Show "From N$" only once prices are held on the server (TD-001); until then show no price text at all rather than placeholders? Default: yes. Decide where prices live (see 9).
7. **Hide sizes that cannot be ordered** (the two A4 sizes) with one "More sizes coming" line? Default: yes.
8. **Default the product choice** to 20 x 20 cm, matte, so Start creating is always ready? Default: yes.
9. **Hosting.** Stay on the current Lovable-published site until launch and move to Cloudflare later, keeping orders and prices in one database? Default: yes; the code stays portable, and this decision is needed before the price work (TD-001) can start.
10. **Full-screen editor with Simple mode on by default**, clip art, borders and backgrounds under "More"? Default: yes.
11. **Accept** that the empty-cover colour in Preview differs from the editor until the renderer may be changed? Default: yes, accept.
12. **Sample book on the home page starts closed** and does not turn pages by itself? Default: yes.
13. **Permission to change cart.tsx** (checkout look and inline errors) after the price decision, when no other agent is working in it? Default: yes, later, not in these two weeks.
14. **CI.** Allow an automated check (lint, types, tests, build) on every change, if Lovable accepts a `.github` folder? Default: yes; I will ask Lovable first.
15. **Error alerts.** Who gets an email when an order or its email fails to send? Default: you, using logs the host already keeps; no paid service.
16. **Customer proof.** Do you have real customer photos and a quote, with their written consent? Default: no; the home page runs without them.
17. **Sign-in and guest order.** Keep "design freely, sign in to order" for launch, and add guest order after launch? Default: yes. Also add the preview-mode setting to the setup notes so a fresh install is not blocked.
18. **Payment proof.** Build the upload on My orders in week 3, and meanwhile change the email to say "send your proof by WhatsApp"? Default: yes.
19. **Order gate.** Refuse real orders until prices, bank details, print spec and legal review are all marked done? Default: yes (TD-030).

## 5. Top risks

1. **Editor shell (step 5).** Touches the screen every book test and every customer uses; clipped phone layout, hidden-but-focusable site chrome, and overlay click-stealing are all plausible. Mitigation: do TD-004 first, build behind the Simple-mode wrapper, test at 390, 820 and 1280 on a production build, keep the old shell one commit away.
2. **Money path and unfinished back end.** The dialog restructure (step 4) sits in front of placeOrder, and prices, coupons, double-submit and the email path (TD-001, 002, 009) are unresolved. Pretty front end plus placeholder totals is worse than ugly with correct totals. Mitigation: keep `submit()` untouched, gate orders (TD-030), never show a price that is not server-backed.
3. **Token and font change blast radius (step 2).** Field borders, ring and 44px heights change cart, admin and studio panels that are not editable here; dark values are unverified; self-hosted fonts can break first paint if preload or fallback is wrong. Mitigation: coarse-pointer-only heights, an automated contrast test, a visual pass over cart, admin and studio before moving on.

Smaller: owner data (contact, dates) arriving late blocks step 6; the hero accent contrast error in the plan must not be copied; hand-calculated ratios are not proofs until the test runs.
