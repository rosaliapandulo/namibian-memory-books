# UX walk memory (audit helper)

## 1. Route map (what worked)
Window: resize_window to 1440x900 gives a 1280x609 screenshot frame. Resize to 820x1180 did NOT change the frame (tablet not verifiable this way).
- / (home): scroll 10 ticks at (720,450) per screen. Dark toggle at (1081,60) when signed out/no Sign in, (1012,60) when Sign in shown.
- /shop -> scroll 6 ticks -> click card image (486,390) -> /product/travel-photo-book
- Product: size tile 20x20 (718,360), Matte (782,485), START CREATING (1000,586) -> /themes?occasion=travel (size and finish not in URL)
- /themes: Select (693,357 after 5 ticks) -> dialog "Start a new book?" -> "Start new book" (808,349) -> /create?...&fresh=true, settles on /create after ~8s
- /create: Skip tips (242,559). Rail: Photos (36,270 at scroll top 0 with tips closed), Text (37,358). Header: Preview book (1065,129), Add to cart (1186,129). Escape closes the preview overlay.
- Add to cart opens "Order this book" dialog (size, cover, finish, copies) ending in "Sign in to continue".
- /cart signed out: spinner ~10s then "Cart / Sign in to see this page."
- Info pages that render: /delivery /pricing /faq /contact /occasions /how-it-works. 404 text "This page is missing".
- /my-books, /login, /track all return the 404 page (paths may differ; footer My books and Track an order links were not verified).

## 2. Mistakes and dead ends
- Clicking a card before scrolling did nothing. Fix: scroll, then click.
- Screenshot right after navigation or Start new book times out ("Script injection timed out"). Fix: wait 5-8s then retry.
- Clicking a rail tool in /create scrolls the whole page (focus jumps to the title field); coordinates then miss. Fix: scroll up 15 ticks before each click.
- Clicking the cover title opens "Editing the title" mode, which hides Add text box; use Done first.
- Scroll then screenshot returns stale frames sometimes; footer click coordinates missed twice.
- Dark toggle: click gave hover fill only; page stayed light on /, /faq, /shop (3 tries).
- Hot reload happened while walking: hero headline changed from "YOUR STORY, BOUND." to "YOUR PHOTOS, IN A PRINTED BOOK" (copy agent).

## 3. Coverage (pass1 / pass2 / pass3)
- Home desktop: 1 / 2 / 3
- Shop, product, themes, select cover: 1 / 2 /
- Editor cover, title edit, photos panel, preview, add to cart dialog: 1 / /
- Cart signed out: 1 / 2 /
- Delivery, pricing, faq, contact, occasions, how-it-works, 404: 1 / 2 /
- Dark mode: 1 / 2 / (no visible change)
- Keyboard focus (Tab x3 on home): / 2 /
- Console: 1 (no errors, only vite debug)
- NOT done: tablet frame, order form and validation, empty cart/remove item, autofill with samples, clipart/layouts/themes panels, long title, offline, refresh mid-flow

## 4. Findings so far
See docs/ux-audit.md (UX ids there are authoritative).

## 5. Not yet checked
Order form and its validation (cart is behind sign-in, contrary to the brief), tablet layout, editor Layouts/Themes/Clipart panels, Autofill, long text, offline.

## How the file helped
It stopped repeat mistakes: scroll-before-click, wait-before-screenshot, scroll to top before rail clicks, and the working coordinates above.
