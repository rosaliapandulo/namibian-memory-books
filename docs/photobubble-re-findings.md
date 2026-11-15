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

## 7. What we could not see

- The designer's internal page/layout JSON, template files and theme package format are
  inside Mediaclip's iframe app. The site blocks automated browsers from loading it (the
  designer page is served without scripts to headless Chrome) and we did not work around
  that. A manual look in a normal browser with DevTools would show the iframe's own
  requests if we need that detail; Mediaclip also publishes Hub developer docs.
- Price recalculation by page count, upload limits and image-quality warnings happen in
  the designer and were not observed.

## 8. Method and tools

- Plain HTTPS fetches of public pages and scripts, read offline.
- Chrome DevTools Protocol against a separate, throwaway Chrome profile to record the
  network sequence of one "Start Creating" click (consent: "decline all but necessary").
- Public JSON: WordPress REST route index and WooCommerce Store API.
- Toolkit: REA ("Reverse Engineer Anything") source at commit `cdc4541e` plus the
  Elephant/Goldfish and Goldfish plugins, unpacked on the client PC Desktop; checksums of
  the plugin archives match the toolkit's `SHA256SUMS`.
- Visitor tokens seen in pages were redacted from all notes and are not stored here.
