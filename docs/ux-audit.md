# Namibian Memory Books: UX and design audit

Scope: http://localhost:8080 (dev, preview). Method: Chrome walk of home, shop, product, themes, editor, order dialog, cart, info pages, 404, footer. Screenshots are in `C:\Users\rosal\AppData\Local\Temp\claude-chrome-screenshots-YP2Rwx\` (named by number, cited below as `screenshot-<n>`; full name `screenshot-1795863...-<n>.jpg`).

Honest limits of this audit: the walk tool was unreliable (stale frames, screenshot timeouts, clicks that scroll the page), so passes 2 and 3 were partial. Tablet 820x1180 could not be verified (window resize did not change the viewport frame). The order form, validation errors, empty cart and remove-item states were NOT reached because /cart is behind sign-in (see UX-004). Editor Layouts, Themes, Clipart panels and Autofill were not exercised. Anything not listed here is unverified, not clean. Confirmation counts are in the table at section 3; see `docs/ux-walk-memory.md` for the paths used.

## 1. Verdict

The photography and the cover renders are the only luxurious things on the site; everything built around them is a competent template. The warm ivory, espresso and terracotta palette and the Cormorant plus Jost pairing are right, but they are undermined by a stray traffic-light green button that appears on every page, a shouting uppercase Jost hero that contradicts the site's own serif voice, a dark-mode toggle that does nothing, and a Contact page that has no contact details. The editor squeezes a 609px-tall canvas under two layers of site chrome and jumps the page scroll when you touch a tool. The deepest trust failure is flow: the brief says sign-in is off, yet Add to cart ends in "Sign in to continue" and /cart says "Sign in to see this page", so a customer can design a whole book and cannot reach delivery or the order form. A luxury publisher would show less, set it larger, and never leave a dead end.

## 2. Scores (out of 10)

| Area | Score | Why in one line |
| --- | --- | --- |
| First impression | 7 | Strong hero photograph and dark/ivory contrast; headline typeface and green button cheapen it |
| Typography | 6 | Cormorant headings are lovely; hero in bold sans caps, product H1 in Jost, 12-15px FAQ questions |
| Colour | 5 | Palette family right; green off-palette, beige Select buttons weak, dark mode inert |
| Imagery | 8 | Warm, coherent mock-ups; some repeated, covers cropped on theme cards |
| Layout and grid | 6 | Clean 4-up grid and good white space; footer dead left column, editor cramped |
| Navigation and IA | 6 | Short top nav; footer links to pages that 404 or are unreachable; size/finish lost between pages |
| Editor usability | 5 | Rich, but scroll jumping, chrome overhead, title-edit mode traps, empty cover looks unfinished |
| Checkout flow | 2 | Unreachable without sign-in; redundant re-selection in order dialog |
| Trust | 4 | Contact page empty, no prices, no reviews, no real address or phone, no guarantee |
| Accessibility | 6 | Visible focus on nav, real buttons; thin black focus ring not on-brand, no skip link, small type, low-contrast Select |
| Performance feel | 5 | /cart spinner about 10s; /create transition about 8s with stale page painted |
| Copy voice | 7 | Plain, warm, specific ("Printed in Namibia"); some placeholder lines ("will be published here shortly") |

## 3. Findings

Severity: blocker, major, minor, polish. "Seen" = how many of my walk passes reproduced it.

### Blockers

**UX-001 blocker. Order path is a dead end behind sign-in** (seen on all passes)
Page: /create, "Add to cart" opens "Order this book" dialog; CTA "Sign in to continue"; /cart shows spinner then "Cart / Sign in to see this page." Screenshots: screenshot-36, -37, -40.
Wrong: contradicts the brief (sign-in off) and the FAQ ("No. You can design your whole book without signing in... only need an account when you order"). The customer meets the gate after investing effort. Breaks NN/g heuristic 1 (visibility of status), Baymard (force-account checkout is the top abandonment reason).
Fix: if preview mode is meant to skip auth, make the gate bypass work; otherwise reveal the gate earlier, on the product page ("You will sign in when you order") and offer guest checkout by email and phone only, since payment is by EFT anyway.

**UX-002 blocker. Contact page has no contact details** (seen twice)
Page: /contact, body "Our contact details will be published here shortly." Screenshot: screenshot-43.
Wrong: a made-to-order keepsake with bank-transfer payment and no phone, email, WhatsApp or address destroys trust (Baymard: contact info must be findable). FAQ and footer both point here.
Fix: put a real WhatsApp number, email and Windhoek collection address on the page and in the footer; until then remove the "Contact us" footer link and the FAQ "Get in touch" link rather than shipping a placeholder.

### Majors

**UX-003 major. Dark-mode toggle does nothing** (seen 3 times: /, /faq, /shop)
Page: header moon icon (right of nav). Screenshots: screenshot-47, -51.
Wrong: control gives hover feedback but no theme change; breaks heuristic 1 and the design-language claim that dark mode exists. Honest alternative the doc itself admits: dark exists only for home and sign-in, and even there I saw no change.
Fix: either ship tokens for all pages (design-language section 2.2) or remove the toggle. A dead control is worse than none.

**UX-004 major. Off-palette green primary header button** (seen on all pages)
Page: header "Create a book". Every screenshot with header. design-language.md section 0 flags `#2f7d4f` as a stray colour and section 8 item 3 prescribes the fix; it is still live.
Wrong: breaks the 60/30/10 rule and "one dune CTA per view"; on the home hero it fights the terracotta "Shop photo books" button, so two primaries compete. Green says "go / success", not "heirloom".
Fix: make it a quiet ink-outline or espresso-filled button with ivory text, and keep terracotta for the one primary per view.

**UX-005 major. Hero headline breaks the site's own typographic voice** (seen on all passes; copy changed mid-walk to "YOUR PHOTOS, IN A PRINTED BOOK")
Page: home, h1. Screenshots: screenshot-47 (new copy), first home capture (old).
Wrong: Jost bold uppercase at display size, with wrapping into four lines, in a site whose every other H1 is Cormorant sentence case (design-language section 0 and 3, "sentence case, not all caps"). Reads as a travel-agent poster, not a book publisher. New copy is longer and wraps "IN A / PRINTED / BOOK" so the viewport shows only half the sentence above the fold.
Fix: Cormorant 600 at clamp(2.5rem, 6vw, 4.5rem), sentence case, terracotta italic on one word; keep to two lines.

**UX-006 major. Editor eats the screen and jumps scroll** (seen on all passes)
Page: /create. Layers: black promo banner (about 28px), site nav (65px), studio header (73px), spec line (34px), leaving about 400px of 609px for tools plus canvas. Clicking a rail tool or the cover title scrolls the document so the toolbar disappears and the next click misses. Screenshots: screenshot-28, -31.
Wrong: breaks Apple HIG (content first), editor canvas should be a fixed-height app shell. Panel and canvas scroll with the page; the footer sits under the filmstrip.
Fix: on /create hide the promo banner and site nav (keep a single back arrow and logo), make the studio a 100dvh grid with independent scroll regions, and stop focusing the title field on tool change.

**UX-007 major. Empty cover looks unfinished; preview contradicts editor** (seen twice)
Page: /create cover vs "Preview book". Editor shows pale beige cover with a faint "Add photo" icon and a dark title plate; Preview shows a solid near-black cover. Screenshots: screenshot-28, -35.
Wrong: WYSIWYG violated (heuristic 4 consistency); an empty state with a 24px grey icon is not an invitation. Studio docs promise "previews match edits".
Fix: render placeholders identically in both; make the empty state a real prompt: large photo well with "Choose a cover photo" button and a sample-photo link (Autofill exists, so surface "Try with sample photos").

**UX-008 major. Choices are forgotten between product and themes** (seen twice)
Page: product "Start creating" goes to /themes?occasion=travel. Size, finish and quantity vanish from the URL; the order dialog then asks size, cover, finish again. Screenshots: screenshot-20 (selection), -36 (re-ask).
Wrong: heuristic 6 recognition over recall; Baymard: carry selections forward.
Fix: carry size and finish in the URL and in the studio state, show them as a quiet line on the themes page ("Travel Photo Book, 20 x 20, matte"), and make the order dialog a confirmation, not a questionnaire.

**UX-009 major. Slow transitions with stale content** (seen on all passes)
Page: Select theme to /create about 8s while the themes page stays painted under a /create URL; /cart spinner about 10s. Screenshot: screenshot-27 vs -28.
Wrong: Core Web Vitals feel (INP) and heuristic 1. Dev server may exaggerate this; verify on a production build.
Fix: show the studio skeleton instantly, with a progress line ("Opening your book") and a defined timeout; for cart, render the sign-in message immediately rather than a spinner.

### Minor

**UX-010 minor. Theme "Select" button is the weakest control on the page** (all passes)
Page: /themes card actions. Beige fill on ivory, 14px text, while "Flip through" has a white fill and border so it looks more important. Screenshot: screenshot-23. design-language section 0 already lists this.
Fix: Select in terracotta (one primary per card), Flip through as text link.

**UX-011 minor. Theme covers cropped and text plates look pasted on** (twice)
Page: /themes. Covers cut at the top edge of the card (Dune Walk, Etosha Wild); the dark title plate with white serif on photographs is a stock-template look. Screenshot: screenshot-23.
Fix: show the full cover with 24px air above, and move titles into a thin band or letter-spaced caps over a gradient, as magazine covers do.

**UX-012 minor. Product page H1 is Jost, not Cormorant; spec line is tiny grey** (twice)
Page: /product/travel-photo-book. Screenshot: screenshot-18. Breaks design-language H1 (Cormorant 500 2.25rem). "Softcover · 20 pages included" is 13px muted under a hairline.
Fix: Cormorant H1; price/spec block in Jost 14-16px with real hierarchy.

**UX-013 minor. Unavailable sizes shown as disabled tiles with micro "SOON" badges** (twice)
Page: product size selector. Faded 29.7x21 and 21x29.7 tiles at about 10px label. Screenshot: screenshot-18.
Wrong: cluttered choice, tiny text below the 12px floor, no explanation. Fix: hide them or put one line "More sizes coming" beneath available ones.

**UX-014 minor. "Start creating" disabled-looking until size and finish chosen, with no reason beside it** (twice)
Page: product page; button pale terracotta (looks disabled) and the hint "Choose a size and finish to start." appears below, off the first screen. Screenshot: screenshot-18, -19.
Fix: keep button full strength, default the size and finish (20 x 20 matte), or put the hint above the button.

**UX-015 minor. Home flip-book sample autoplays a tour and has tiny controls** (twice)
Page: home "Flip through a sample". Autoplay, "Zoom" greyed, 14px pill buttons; text "Tour playing. Touch the book, press an arrow key or Pause tour to take over." Screenshots: screenshot-2, -3. WCAG 2.2.2 pause control exists (good) but stacking six controls under a blurred shadow is fussy.
Fix: start paused on the cover with one "Open the book" invitation; autoplay only on scroll into view and respect reduced motion.

**UX-016 minor. Footer: dead left column, no brand proof, dark block heavy under a translucent sticky header** (twice)
Page: footer. Screenshots: screenshot-8, -56. Left column has one sentence and 300px of void; sticky ivory header turns muddy-beige over the dark footer (screenshot-56). Missing: social, WhatsApp, payment-method note, newsletter.
Fix: use the left column for address, hours and WhatsApp; make sticky header opaque.

**UX-017 minor. FAQ questions set small in Cormorant** (twice)
Page: /faq. Question text about 15px Cormorant, which has a small x-height; below comfortable reading. Screenshots: screenshot-42, -54.
Fix: 18-20px, or switch questions to Jost 500 16px; use plus/minus instead of chevrons and keep one answer open at a time.

**UX-018 minor. Footer links to pages not found** (seen once, unverified paths)
Page: footer "My books", "Track an order". Guessed paths /my-books, /login, /track returned the 404; a footer click on "My books" went to the home page. I could not establish the real routes, so treat this as "check", not proven.
Fix: verify every footer link resolves; show unavailable-state pages (AGENTS.md says they exist) with a clear message.

**UX-019 minor. Editor rail labels tiny uppercase and truncated** (all passes)
Page: /create left rail "BACKGROUND", "BORDERS". Screenshot: screenshot-28. About 10px, cut at the rail edge. design-language 8.4 prescribes 12px sentence case.
Fix: 12px sentence case; rail 76px.

**UX-020 minor. First-run tour box covers the tools it describes** (once)
Page: /create tip 1 of 4 "Your tools" overlays the rail. Screenshot: screenshot-28.
Fix: anchor the tooltip beside the rail with an arrow and dim the rest.

### Polish

**UX-021 polish. Keyboard focus ring is a thin black rectangle, no skip link** (once)
Page: header, after three Tab presses focus lands on "Occasions" (so no skip link before nav). Screenshot: screenshot-53. design-language wants a 2px teal ring and a skip link on every page.
**UX-022 polish. Sample Home copy and cards: "Quick view" is hover-only on cards** (once, home text). Violates the doc's own touch rule; show on focus and always on touch.
**UX-023 polish. Countdown block ("Countdown to Christmas 26 days") sits between hero and sample book** with no price anchor; it is pressure marketing in a luxury context. Fix: replace with a calm "Order by 10 December for Christmas delivery" line in the delivery band.
**UX-024 polish. Pages /delivery and /pricing end without a call to action in the same tone** (twice). /pricing has "Start your book" twice and says "Ask us for a quote" while Contact is empty (ties to UX-002).
**UX-025 polish. Footer microcopy "Prices will be shown in Namibian dollars (N$)"** is future tense and visible to every visitor; remove until prices are live.
**UX-026 polish. Order dialog text is dense and not grouped** (once). Four radio blocks with 12px helper copy and copy counter inside a scroll area with a sticky sign-in message; add a summary header.

## 4. Where the site breaks docs/design-language.md

- Section 0 flagged items still live: green button (UX-004), hero typeface (UX-005), beige Select (UX-010), tiny rail labels (UX-019).
- Section 3: H1 must be Cormorant (UX-012); minimum 12px (UX-013, UX-019); sentence case (UX-005).
- Section 5 Buttons: one dune primary per view (home shows green plus terracotta).
- Section 8 item 6: focus ring should be teal; it is thin black (UX-021).
- Section 2.2/4: dark mode toggle present but inert (UX-003).

## 5. Five changes that would most raise perceived luxury

1. Replace the hero headline with Cormorant sentence case, two lines, and let the photograph breathe; remove the countdown strip from the first scroll (UX-005, UX-023).
2. Remove the green button; use one quiet header action and a single terracotta primary per view (UX-004).
3. Make the editor a full-screen studio with no site chrome, a calm empty cover that invites a photo, and identical preview (UX-006, UX-007).
4. Replace "coming soon" placeholders (contact, prices, sizes, footer microcopy) with real, confident content or silence (UX-002, UX-013, UX-025).
5. Add editorial proof: a pull quote from a real customer, a caption under each mock-up photo ("Skeleton Coast Journal, 30 x 30 matte"), and a drop-cap opening on How it works, set on a 12-column grid with a 65-character measure.

## 6. What already works and must not be broken

- Palette (ivory, espresso, terracotta) and the Cormorant plus Jost pairing.
- The mock-up photography, warm and specific to Namibia; occasion tiles with overlaid serif titles read well.
- Copy tone: "Printed in Namibia, delivered nationwide", "Pay by EFT", the FAQ answer that you can design without an account.
- Themes picker with Flip through, and the "Start a new book?" dialog that keeps the old draft ("Keep working on it" / "Start new book"). Excellent safeguard.
- Honest storage note: "Saved in this browser, not online. Clearing browser data removes your draft."
- Preview labelled "Design preview, not a print-ready proof" (honest expectations).
- 404 page: clear message, one button, site chrome kept.
- Sticky header, readable nav, breadcrumb on product page.
- No console errors in the walk (only Vite debug lines).

## 7. Questions only the owner can answer

1. Should customers be able to order without an account? The FAQ says yes; the app says no.
2. What are the real contact channels (WhatsApp number, email, Windhoek address, hours)?
3. When will prices be shown, and should "from N$" appear on product cards before sign-in?
4. Is dark mode a promise for launch, or can the toggle be removed?
5. Are the 29.7 x 21 and 21 x 29.7 sizes actually coming, and when?
6. Is the green on the header button a deliberate brand colour from the client?
7. Do you have real customer photographs and quotes for social proof, with consent?
8. Do "My books" and "Track an order" exist yet, and what should they say when empty?
9. Should the Christmas countdown stay (it is seasonal pressure)?

## Confirmed on all passes vs seen once

- Confirmed on all three walks or repeated sightings: UX-001, UX-003 (three sites), UX-004, UX-005, UX-006, UX-009, UX-010, UX-019.
- Seen twice: UX-002, UX-007, UX-008, UX-011 to UX-017, UX-024.
- Seen once (treat as lead, not proof): UX-018, UX-020, UX-021, UX-022, UX-023, UX-025, UX-026.
- Not reproduced and therefore dropped: any claim about tablet layout, order-form validation, cart empty/remove states.
