# Photobubble front-end study: findings

Studied 15 November 2026 on the client PC from photobubble.co.uk's publicly delivered pages,
public JSON endpoints and one anonymous "Start Creating" click per method. No login, no
basket checkout, no payment. Nothing from the site (scripts, images, logos, copy) is copied
into this repo; this document describes behaviour so we can build our own equivalent.

Read alongside [`photobubble-gap-list.md`](photobubble-gap-list.md), which covers routes,
catalogue and the feature gap table. This file goes deeper on how the editor, project,
template and cart pieces actually connect.

## 1. Architecture in one picture

```
Browser
 ├─ WordPress 7.1 + WooCommerce 11.2 theme pages (jQuery 3.7, Woo Blocks / React 18 for cart)
 │    product page ── POST form ──▶ WooCommerce + "mediaclip" WP plugin v1.20.2
 │                                      │  server-side: creates a Mediaclip Hub project
 │                                      ▼
 │    302 ─▶ /designer/?projectId=<uuid>&quantity=1   (bare page, no theme)
 │              └─ loads static.mediacliphub.com/scripts/hub.min.js
 │                   └─ mediaclip.hub.launch({...}) injects an <iframe> with the
 │                      Mediaclip designer app (hosted by Mediaclip, region "eastus")
 │                      iframe ⇄ parent talk via window.postMessage
 │
 ├─ Mediaclip Hub (SaaS, Azure)  api.eastus.mediacliphub.com
 │    projects, photos, rendering ("beautyshot"/thumbnails), designer CDN
 │    calls BACK into the store's REST endpoints: /wp-json/mc/v1/get-price,
 │    add-to-cart, status-update, on-project-delete ...
 │
 └─ Third parties on every page: Stripe, Klaviyo, HubSpot forms, Trustpilot, Doofinder
    search, CookieScript consent, GA/Meta/Bing pixels, Azure App Insights (inside hub.js)
```

Takeaway: Photobubble did not build an editor. The editor, the page/layout data model,
themes, photo storage and print-file rendering all live inside Mediaclip. WordPress only
holds products, prices, cart, orders and the user ↔ project link.

## 2. Product and variation model (WooCommerce)

- Each sellable book is a WooCommerce **variable product**. Variations are the cartesian set
  of global attributes (`pa_*` taxonomies), each with its own price, SKU/EAN and image.
- Example, Softcover Photobook (product 1510): 5 sizes × 2 laminations = 10 variations.
  Sizes are slugs that carry the trim size in mm, e.g. `small-square-197x197`,
  `large-landscape-273x210`, `portraita4-210x273`, `xl-297x297`. Gloss £15.99, matte +£2.
- Themed books (e.g. "Groomsman Hardcover Photobook") are **separate products per theme**,
  all sharing the same attribute set: `Sizes`, `Lamination`, `Thickness`
  (`photobook-thin`, `photobook-thick`, `layflat-20-to-60-pages`), `Format`
  (`hardback`, `layflat`), plus a `Theme` attribute (e.g. `love`) used for filtering.
  The theme product is what tells Mediaclip which template/theme to open with.
- The variation JSON ships inline on the product page in `data-product_variations`, so the
  page can show price and image per choice without a request.
- Public catalogue: `GET /wp-json/wc/store/v1/products` (Store API) returns products with
  attributes, terms and prices in minor units.

**For our build:** a product = base book type; variation = (size, cover, finish, thickness)
with its own price and a print SKU; theme/template is a separate dimension that maps to a
starting layout. Encode trim size in the size key (mm) so the editor can read it directly.

## 3. "Start Creating" → project → designer

Observed sequence (captured with DevTools in a separate browser profile):

1. User picks variation; `variation_id` hidden field is filled. Button "Start Creating".
2. Form `POST`s (multipart) to the product URL with `attribute_pa_*`, `quantity`,
   `add-to-cart`, `product_id`, `variation_id`.
3. Server (Mediaclip WP plugin) creates a project in Mediaclip Hub for the current store
   user and responds `302 Location: /designer/?projectId=<uuid>&quantity=1`.
   It also sets the WooCommerce session cookie (guest cart lives 48 h) and `PHPSESSID`.
4. `/designer/` is a minimal HTML page (not the theme) containing a `#designer` div and an
   inline call to `mediaclip.hub.launch({ region, projectId, authorization:{scheme:
   "HubStoreUserToken", token:<JWT>}, container, keepAliveUrl:
   "/wp-json/mc/v1/renew-token/?userId=0", culture:"en-GB", cartQuantity, onError,
   onSaveComplete })`.
5. The token is a short-lived HS512 JWT `{hubUserId, storeId, exp, type}` minted per
   visitor by WordPress. Guests get a Hub user too (`userId=0` on the WP side).
6. **Projects are owned by that Hub user.** Opening a project URL from a different session
   shows "You do not have access to this project" (Hub returns 403). Project URLs are
   therefore safe to show but useless to share.
7. `onSaveComplete` for guests pops a `confirm()` offering login/registration, redirecting to
   `/my-account/?redirect_to=/designer/` so the guest project can be attached to an account.

**For our build:** create the project row server-side when the user starts, then route to
`/editor/<projectId>`. Bind projects to a user id or an anonymous session id, check
ownership on every load, and offer "save to your account" for guests (we already have the
account save step on main).

## 4. Editor host ⇄ designer contract (from the public loader `hub.min.js`)

The loader is a ~830 KB bundle that creates the designer iframe and relays messages.
Messages the iframe sends to the host page (our equivalent should emit the same moments):

| Message | Host does |
|---|---|
| `designerReady` / `loadComplete` | hide "Loading…", show the frame |
| `onSaveComplete` (trigger, data) | store-specific hook (guest login prompt) |
| `onAddToCartComplete` (url, data) | navigate to the basket URL the store returned |
| `renewToken` | call `keepAliveUrl`, push new JWT into the frame |
| `redirect` (url) | navigate |
| `onError` (message, details, silent) | show error panel with a code |
| `browserNotSupported` | show unsupported-browser page |

Other loader features worth copying as ideas: a kill-switch timer that shows "designer
failed to load in time, try again"; localised error strings for ~20 cultures; an
"external photo source" / session photo picker event (used by `/qr-code-uploader/`, phone
to desktop upload); a `custom` message channel for store-specific events.

Hub API calls visible in the loader: `POST /projects`, `POST /projects/{id}/shares`,
project thumbnails (`getProjectThumbnailSrc(projectId)` returns a data URL), and a Render
service `GET /beautyshot?module&productId&themeUrl&backgroundColor&externalProductId&culture&maxWidth&maxHeight`
which produces product mock-up images. So **themes are addressed by a `themeUrl`** and
products by a Mediaclip `productId` mapped from the Woo product (`externalProductId`).

## 5. Store-side REST API (`/wp-json/mc/v1`, public route index)

| Route | Method | Purpose (inferred from name and caller) |
|---|---|---|
| `add-to-cart` | POST | Hub calls the store when the user finishes; store adds line item with projectId |
| `get-price`, `get-products-price` | POST | Hub asks the store for live price (page count can change price) |
| `get-products` | GET | product mapping for Hub (empty for anonymous callers) |
| `product-quantities`, `alternative-products`, `display-settings` | POST | upsell/size-switch support inside the designer |
| `status-update` | POST | order/print status callbacks from Mediaclip |
| `renew-token` | POST | refresh the visitor's Hub JWT |
| `project/{id}` | DELETE | delete saved project (My Account) |
| `project/{id}/title`, `/copy`, `/share` | POST | rename / duplicate / share a saved project |
| `on-project-delete`, `ping` | POST / GET | housekeeping |

My Account calls these with jQuery and an `X-WP-Nonce` header.

**For our build:** the same split works with Supabase: a `projects` table (owner, product
variation, theme, page data JSON, status, thumbnail path), server functions for price,
add-to-cart, rename/copy/delete, and status updates from the print queue.

## 6. Cart and order

- Cart is WooCommerce Blocks (React). Each Mediaclip line item carries
  `extensions.mediaclip.projectId` (and `variableData` when price depends on page count).
- The plugin's cart script swaps the product image for the **live project thumbnail**,
  inserts an **"Edit Project"** link to `/designer/?projectId=…&quantity=<qty>`, and
  **locks quantity** for items whose price depends on project content.
- Store API cart (`/wp-json/wc/store/v1/cart`) also carries Stripe checkout-session state and
  smart-coupon (auto-coupon, giveaway) extensions. Site-wide codes (e.g. a Black Friday
  30% code) and a countdown banner run from WordPress plugins.
- Checkout: Stripe (cards, wallets), Clearpay, PayPal; gift cards via a plugin.

**For our build:** cart line = (variation, projectId, quantity, price snapshot); show the
project thumbnail; "Edit design" returns to the editor with the quantity; disable quantity
edits when price depends on pages; re-price on return from the editor.

## 7. Editor internals, as far as the public scripts show them (REA pass)

Second pass, 15 November 2026: REA 6.9.0 (`analyze-javascript-application`, static
only; nothing was executed) over four publicly served files, plus reading their string
tables. The files: `static.mediacliphub.com/scripts/hub.min.js` (830 KB, launcher build
`baab8690…`) and the Mediaclip WP plugin 1.20.2 scripts `mc-script.js` and
`mc-project-thumbnail.js`, plus Photobubble's own `pb-collection-picker` 1.28.3
`picker.js`. The designer app inside the iframe was **not** fetched (see 8).

### 7.1 How the iframe is actually started

`/designer/` never points at a fixed designer URL. The loader:

1. Pre-connects to four services: Hub API, designer CDN, "ECB" and the Photos service.
   Their hosts are built from `region` + environment (`api`, `ecb`, `photos`, `render`
   prefixes), so a store only passes `region: "eastus"`.
2. `POST {hub}/launchsettings?runId=…` with a body of
   `{ projectId | (storeOrderId + storeOrderLineNumber), storeId, runId, libraryBranches,
   flags, culture, runContext, cartQuantity, device, skipUserAgentCheck,
   automaticallyPlaceSessionPhotos, region }`.
3. The response carries a `launchUrl`. The loader creates `iframe#designerFrame` at that
   URL and starts a second kill-switch timer ("designer failed to start").
   A developer override exists: `sessionStorage.__mc_designer_url` and
   `__mc_library_branches` swap the designer build and the template library branch.

Two launch modes exist: **edit a project** (`projectId`) and **open an ordered line**
(`storeOrderId` + `storeOrderLineNumber`, for viewing or reprinting what was ordered).
`DeletedProject` / `MissingProject` come back as typed errors.

### 7.2 Full Hub API client in the loader

| Service | Call | What it tells us |
|---|---|---|
| Hub | `POST /auth/jwt`, `POST /auth/jwt/renew` | visitor token mint and renew |
| Hub | `POST /projects`, `GET /projects/{id}?includeContent=` | **the project has a separate "content" payload** (the page document), loaded only on request |
| Hub | `GET /projects/{id}[/versions/{v}]/thumb/url?expirationInHours=` | **projects are versioned**; thumbnails per version via expiring signed URLs |
| Hub | `POST /projects/{id}/clones`, `PUT /projects/{id}/title`, `DELETE /projects/{id}` | duplicate, rename, delete |
| Hub | `POST /projects/{id}/shares` `{sharingMode, expirationInSeconds, properties}` | share links with a mode and expiry; some projects reject sharing (`ProjectUnsharable`) |
| Hub | `GET /me/projects?page=`, `GET /stores/{store}/users/{user}/projects?page=` | paged "my projects" list |
| Hub | `GET /projects/{store}/expiring-projects/…` | unsaved/guest projects expire |
| Hub | `POST/GET /stores/{store}/orders[/{order}/lines[/{n}]]` | order and order-line records sit in Mediaclip too (for print) |
| Hub | `POST /stores/{store}/beautyshots` | mock-up renders |
| Hub | `POST/GET /external-upload-sessions` (`code`, `runId`) | phone-to-desktop upload: a session plus a short code |
| ECB | `GET api/tools/available-packages`, `available-products?data-libraryPackage=`, `available-themes?productId=` | **templates live in "library packages"; a package holds products; each product has themes** |
| ECB | `GET /lib/packages/{owner}/{package}/products/{id}/beautyshots` | per-product preview images from the package |
| ECB | `POST /addtocart?module=&data-projectId=&data-storeId=` | finish → cart (ECB then calls the store's `mc/v1/add-to-cart`) |
| ECB | `POST /change-project?data-projectId=&module=` | switch an open project to another product/size (the size switcher) |
| Photos | `POST /me/sources/uploads/photos?originalFilename=&async=` then `GET /photos/{id}/pendingStatus?attempt=` | uploads are **asynchronous**: upload, then poll until processed |
| Photos | `POST /me/sources/url-uploads/photos`, `POST /sources/google-photos-picker/sessions` | import from URL and from Google Photos picker |
| Photos | `GET …/sources/uploads/photos/albums/recent-uploads?projectId=` | "recent uploads" album per project |

`module` is the product family the designer opens in (photobook vs. prints etc.).

### 7.3 Messages between designer and host (complete list)

`ready`, `loadComplete`, `renewToken`, `reload`, `reinitialize`, `redirect`,
`onSaveComplete`, `onAddToCartComplete`, `onNavigationBack`, `onError`,
`browserNotSupported`, `sessionPhotoPickerRequested`,
`externalPhotoPickerSelectionCompleted`. New compared with section 4: `reload` /
`reinitialize` (the designer can ask the host to restart it, for example after a product
change), `onNavigationBack` (the in-editor back button hands control to the store) and the
two photo-picker messages (the host can supply photos from its own picker).

### 7.4 Store plugin scripts

- **My projects** (`mc-script.js`): delete, copy and rename call `mc/v1/project/{id}`,
  `/copy` and `/title` with `X-WP-Nonce`. Sharing goes through AddToAny: a click calls
  `mc/v1/project/{id}/share` with a share mode, and the public link is
  `<projectPage>?projectId=<shareId>&share=<mode>`. So the shared link uses a separate share
  id, not the owner's project id. (Small bug: the delete button removes the row before
  the confirm dialog, so cancelling still hides it until reload.)
- **Variation gate:** "Start Creating" stays disabled until a full variation is chosen,
  except for prints (`isMediaclipPrint`), which can start without one. A
  minimum-print-count alert modal exists.
- **Cart** (`mc-project-thumbnail.js`): works for both the classic and the block cart (and
  mini cart). It watches the cart with a MutationObserver, reads
  `extensions.mediaclip.projectId` from the `wc/store/cart` data store, swaps in the
  project thumbnail, adds "Edit Project" with the current quantity, and locks quantity
  when `variableData` is set (as in 6).
- **Design picker** (`picker.js`, Photobubble's own): a scrollable, searchable grid of
  designs (themes) on the product page and in quick view. Switching design carries the
  chosen `attribute_*` options over in the query string, so size and finish persist. It
  also adds a cover preview inside quick view and "What's the difference?" help links per
  attribute.

### 7.5 Live-page check (REA run live)

The same afternoon, REA ran as an analysis tool (`analyze_web_bundle`) against the
public Softcover Photobook product page. The page was open in a throwaway Chrome profile,
with no clicks, no consent given and no login. Results:

- The page loads **113 scripts** (two webpack runtimes among them). REA parsed 111; two
  large bundles ran past its 30-second per-script limit and stay unknown.
- The `hub.min.js` the live page runs has the same SHA-256 (`bcfe993b…`) as the copy
  analyzed above, so sections 7.1 to 7.3 describe the build in production today.
- The cart scripts use WooCommerce Store API headers `Nonce`, `Nonce-Timestamp` and
  `Cart-Hash`, plus the `woocommerce_cart_hash` / `woocommerce_items_in_cart` cookies.
  That's the standard Woo Blocks cart handshake, with no custom layer on top.
- REA's automatic endpoint detection found no new endpoints beyond those in 7.2. Its 22
  "endpoint candidates" were all header, cookie and localisation keys.

### 7.6 What this means for our build

- Store the **page document separately** from project metadata (Supabase: `projects` row +
  `project_versions` with the document JSON). Load the document only in the editor, and
  keep versions so an ordered version can be reopened read-only.
- Model templates as **package → product → theme**, matching our catalogue/variation
  split, and support **change product** inside the editor without losing pages.
- Make photo upload **async with a processing status**, and add a "recent uploads" album
  per project. A phone upload by short code is a cheap later add.
- Share links: issue a separate share id with a mode (view / edit-copy) and an expiry.
- Expire anonymous projects after a set time unless saved to an account.

## 8. What we still could not see

- The designer app itself (from the `launchUrl`), and with it the exact page/layout JSON
  schema and the theme package file format. Getting it needs a live `launchsettings` call
  with a visitor token, i.e. driving the real designer, which the site blocks for
  automated browsers. We did not work around that. Mediaclip's Hub developer docs are the
  legitimate next source for the document format.
- Price recalculation by page count, upload limits and image-quality warnings happen in
  the designer and were not observed.
- The two scripts REA could not finish on the live page (7.5). The Ghidra and jadx
  engines were not installed: they target native programs and Android apps, and add
  nothing for a JavaScript-only front end.

## 9. Method and tools

- Plain HTTPS fetches of public pages and scripts, read offline.
- Chrome DevTools Protocol against a separate, throwaway Chrome profile to record the
  network sequence of one "Start Creating" click (consent: "decline all but necessary").
- Public JSON: WordPress REST route index and WooCommerce Store API.
- Toolkit: REA ("Reverse Engineer Anything") source at commit `cdc4541e` plus the
  Elephant/Goldfish and Goldfish plugins, unpacked on the client PC Desktop; checksums of
  the plugin archives match the toolkit's `SHA256SUMS`.
- Visitor tokens seen in pages were redacted from all notes and are not stored here.
- Section 7: REA 6.9.0 from npm (integrity hash checked), run with a portable Node
  24.22.3 (nodejs.org zip, SHA256 checked) so the PC's own Node was left alone. Static
  analysis only; the four scripts were fetched once over HTTPS and kept outside the repo.

## 10. Re-run of the two timed-out bundles (16 November 2026)

Same rules as before: a throwaway browser profile, the public Softcover Photobook page, no clicks, no
consent, no login. The per-script limit was raised from 30 s to 150 s (600 s in total).

- 112 scripts captured, 111 parsed. The one that timed out before and finished this time is the standard
  WordPress UI component library (`components.min.js`, 837 KB) that the cart and checkout blocks use. It holds no
  site-specific features.
- The one that still times out is plain React 18.3.1 as shipped with WordPress (`react-dom.min.js`, 132 KB). It is a
  vendor library, so this unknown is closed as "not worth analysing".
- Routes seen on the page are all stock WooCommerce Store API ones: cart (add, remove, update, coupons, shipping rate,
  customer, extensions), checkout, batch, and a "saved for later" list for the cart. No new custom endpoints.
- Conclusion: the product-page front end is fully mapped. Everything specific to the site lives in the hosted designer.
- Idea for us: a "save for later" shelf in the cart is a small, cheap feature.

## 11. Public information about the designer vendor (ideas only)

The vendor's developer documentation is not public, so the document and theme format is still unknown and we will not
pull it from the live designer. What the public pages say, in short:

- Themes and layouts are meant to re-flow to any product size or orientation. For us: keep layout geometry in
  percentages and treat page shape as an aspect ratio, not as separate layouts.
- Themes are authored by designers, kept in a media library and assigned to products by a CMS. For us: keep themes as
  data (the template registry), and add a small admin screen later.
- Two-page spread layouts exist, especially for lay-flat books. For us: a future layout type that crosses the spine.
- Store plugins link a project to a cart line item. This matches our projects, cart items and order items.

## 12. Patterns in comparable photo-book editors (public help pages and reviews)

These are general practice, not observed with the analysis tool.

- Clip art and stickers: a categorised library (occasion, season, shapes, frames) with search; vector art that can be
  recoloured (one or two colour slots), resized, rotated and layered; some pieces act as frames or masks for photos.
  We now have categories, search, flip and opacity. Next: a colour slot per layer, frame and mask stickers, seasonal packs.
- Autofill and suggested layouts: one editor asks whether to add to new pages (keeping existing work) or to re-create
  the whole book; another lets you choose the page count and preferred layouts and filters used and unused photos.
  Removing a photo from a page returns it to the tray, not out of the project. Ideas: two autofill modes ("fill empty
  spots and add pages", which we have, and "rebuild the whole book"); a layout-style choice before running (big photos,
  collage, mixed); never re-use photos unless asked.
- Page counts: books have a minimum and a maximum, and pages are added in spreads (two at a time). A book under the
  minimum either cannot be ordered or is printed with blank pages and a warning. Ideas: keep the 20-page minimum and
  blank-page warning, add and remove pages in pairs so spreads stay intact, and show the page count and price change in
  the order step.

## 13. Still open

- How the hosted designer prices by page count, its upload limits and its image-quality warnings. This needs a person
  to click through it once in a normal browser with the network tab open, then share what they saw.
- No tools needed or installed for any of the above. Desktop and Android decompilers do not apply to a JavaScript front end.
