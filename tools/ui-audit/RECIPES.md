# UI audit recipes

For people and agents checking the Namibian Memory Books site in a real browser. Site: http://localhost:8080 (plain Node dev server, preview mode on). Files next to this one: `audit-snippet.js`, `routes.json`, `iframe-harness.md`, `status.mjs`, `preview-data.mjs`.

Each recipe says **Tested** (run on 2026-11-28 during this work) or **From notes** (steps taken from earlier walks in docs/route-walk.md and the code; run it once and fix this file if a step is wrong).

Low-resource rules (the PC has 8 GB and runs several agents): one browser tab at a time, closed after each check; never an iframe at 1280; never two heavy pages open; no extra dev servers; do not leave servers running that you started; run unit tests one file at a time, never the whole suite.

## 0. Before you start (2 minutes)

1. `node tools/ui-audit/status.mjs --quick` (add nothing else). Expect 200 on the key routes, port 8080 owned by `node.exe` (not bun), no stray servers, free memory above about 1500 MB. If it is not healthy, read KNOWN PITFALLS first.
2. `tabs_context_mcp` with `createIfEmpty: true`, then `tabs_create_mcp`. Use only the tab id you were given. Other agents' tabs are not yours: never navigate, reuse or close them.
3. Navigate your tab to the page, `computer wait 3` (heavy pages 8 to 16), then run JavaScript.

## 1. Audit one page (Tested)

1. `navigate` url `http://localhost:8080/pricing`, then `computer` action `wait` duration 3.
2. `javascript_tool` with the whole text of `audit-snippet.js`. It defines `window.__nmbRun` and returns a short summary string such as `{"page":"/pricing","h1":1,"below44":28,"below24":2,"smallText":0,"emDashes":0,"contrastFail":0,"hOverflow":false,"noFocusRing":1,"consoleErrors":0,...}`. The tool cuts replies at about 1000 characters, which is why the full result stays in `window.__nmbAuditLast`.
3. For the details of anything that is not zero, read one section: `JSON.stringify(window.__nmbAuditLast.targets)` (also `headings`, `smallText`, `style`, `emDashes`, `images`, `overflow`, `contrast`, `focus`, `landmarks`, `meta`).
4. Moving to another page without a reload keeps `window.__nmbRun` alive. Tested way, no link needed:
   `history.pushState({}, '', '/admin'); window.dispatchEvent(new PopStateEvent('popstate')); await new Promise(r => setTimeout(r, 3500)); window.__nmbRun()`
   A full `navigate` reloads the page and loses the function: paste the snippet again.
5. Judge it: one h1; headings in order; text under 12 px is a finding; touch targets under 44 px are a finding (under 24 is serious); no horizontal overflow; no em dash in text or in the page title; images have alt and width and height; no focus-ring misses (confirm a hit with the keyboard walk, recipe 4).

Known true readings on 2026-11-28 with the first version of the site: `/` below44 29, gradients 1 (hero band), `/pricing` below44 28, `/admin` has 2 banners, 2 navs and 2 mains (nested shells), and its page title contains an em dash. Numbers change as the design changes; use them only as a smell test of the tool.

## 2. Walk home, product, themes, editor, cart, preview order (From notes)

Order matters, each step on its own load, one tab.

1. `/` : audit, click Create a book or Shop. 2. `/shop` then a product, for example `/product/travel-photo-book`: pick a size and finish. 3. `/themes` (heavy): choose a cover design. If it asks "Start new book" the owner's draft exists: choose Cancel, do not replace it, use recipe 8 instead. 4. `/create` (heavy): wait for the rail. 5. Order button in the editor, choose size and finish, "Save and add to cart". 6. `/cart` (the editor can stay on screen 4 to 6 s with the URL already /cart): wait, then place the order. In preview mode nothing is charged; the text "Preview mode: the order is saved in this browser only" shows. 7. `/orders` shows it; `/track?order=<ref>&t=<token>` is the link from the confirmation (recipe 10).

Evidence per step: the audit summary and one screenshot at scale 0.5. If a screenshot times out, use `get_page_text` and try again later.

## 3. Dark mode (Tested for the menu; the class fallback From notes)

The theme is now in the Display menu (button with aria-label "Display and accessibility", top right of the header, 44 by 44 px). It holds Theme (Light, Dark, Same as device), text size, contrast, motion, font, links and hints, and a "Reset my workspace" button. Preferences are one localStorage key, `nmb-prefs-v1` (plus the older `nmb-theme`).

1. Click the button (or focus it and press Enter), choose Dark. Run the audit again: `meta.theme` must say `dark`.
2. Fallback if the menu cannot be driven: `document.documentElement.classList.add('dark')`, audit, then remove it. This does not store anything.
3. Always set the theme back to what you found. The storage is shared by every agent on localhost:8080, so a theme you leave on dark shows up in other agents' screenshots.

## 4. Keyboard walk (Tested on the Display menu)

1. `javascript_tool`: `document.querySelector('a[href]').focus()` to start at the top, or focus a specific control.
2. `computer` `key` Tab, one at a time; after each, read `document.activeElement.outerHTML.slice(0,100)` and take a screenshot only where the ring looks doubtful. Count how many Tabs it takes to reach the main content (a skip link "Skip to content" should be first).
3. Check: every control shows a visible ring; order follows the page; no trap; Escape closes dialogs and returns focus to the button that opened them.

### 4a. Display menu keyboard walk (Tested)

1. `document.querySelector('[aria-label="Display and accessibility"]').focus()`, then `key` Return. The menu opens and focus lands on the checked Theme radio.
2. Tab order seen: Light, Dark, Same as device (radio group, arrow keys move inside it), then the three text sizes (A, A+, A++), then the switches (contrast, motion, font, links, hints), then "Reset my workspace".
3. `key` Escape closes it and focus returns to the "Display and accessibility" button. Verified.
4. Do not press "Reset my workspace" unless you mean to: it clears the preferences for every agent in this browser.

## 5. Admin walk in preview mode (Tested for the audit; clicks From notes)

Preview mode must be on (see pitfalls). The preview visitor is admin and opens `/admin` with a "Preview mode" pill. The admin API only answers from the host PC, so the script and the browser work, but curl from another computer gets 403.

1. `navigate /admin`, wait 3, audit. Sections switch by hash: `#overview`, `#orders`, `#prices`, `#coupons`, `#launch`, `#suggestions`, `#diagnose`. Use `location.hash = '#prices'` and audit each.
2. Diagnose lists who can open each route (matches `ROUTE_ACCESS` in `src/lib/access.ts`).
3. Prices: leaving it with unsaved changes shows a "Stay on Prices / Continue anyway" dialog. Only change prices through `preview-data.mjs` so cleanup is one command.
4. Suggestions shows what visitors sent through the Suggest dialog (recipe 11).

## 6. Editor Simple mode (From notes)

`/create`, heavy. Set `window.__nmbFocus = false` before the audit.
1. Rail in Simple mode: Photos, Text, Layouts, Cover, and a More group; the last rail button reads "Show all tools" (simple on) or "Show fewer tools". The choice is stored in localStorage `nmb-editor-simple-mode` ("0" means all tools).
2. Click "Show all tools", check Clipart, Border, Background, Themes, Product appear on the rail; click back. Remove the key afterwards if you set it: `localStorage.removeItem('nmb-editor-simple-mode')`.
3. `/create?shell=classic` opens the older layout for comparison.
4. Use a scratch book (recipe 8). Screenshot the rail at scale 0.5.

## 7. Spread view (From notes)

In the editor the page area shows two facing pages (pages 1+2, 3+4, and so on, with the fold between). The Layouts panel has a section "Photo across both pages" with three "Ready layouts" and, when a picture is selected, "Spread photo controls" including "Fill both pages".
1. Scratch book, add a few photos, go to Layouts, press "Photo across both pages", pick a ready layout.
2. Check: the picture continues over the fold, pages carry `aria-label="Page N"`, the selected page has `aria-current`, the Add spread control adds two pages.
3. Audit with focus off; screenshot the spread at scale 0.6.

## 8. Scratch book and the pre-flight block (From notes)

Never touch the owner's draft. Drafts live in IndexedDB (src/lib/book/local-draft.ts) and are shared by every agent on this origin.
1. On `/themes` or the product page choose Start new book when asked, or use "Start new book" in the editor. Work only in that book. When done, put it away (delete or leave the owner's book as the active one); say in your report what you created.
2. Open the order dialog (order button). The pre-flight block (PreflightBlock) shows "checks before ordering" that warn but never stop the order; a block-level problem needs one tick before the order can continue. Check: warnings are readable, the tick is a real checkbox with a label of at least 44 px height, and the audit summary of the dialog is clean (run the audit while the dialog is open; dialogs count as floating, so shadows there are ignored).
3. Cancel the dialog unless the test is the order itself (recipe 2).

## 9. A template gallery card (From notes)

`/themes` or `/occasions/wedding` (heavy). Wait for images. Pick one card: check the h-level, the card as one link or button, alt text of the cover image, the hover and focus state, and the touch size (cards are big; the small ones are chips and the category rail). `JSON.stringify(window.__nmbAuditLast.images)` for missing alt and size. Screenshots can time out here: wait 10 s, retry, else `get_page_text`.

## 10. /track page (Tested without an order)

1. `navigate /track` with no parameters: h1 "We could not find this order", contact details, link "Go to My orders". Title "Track your order | Namibian Memory Books", robots noindex.
2. With an order from recipe 2: `/track?order=<PREVIEW-... ref>&t=<token>` (the confirmation shows the link). In preview mode a ref starting with `PREVIEW-` is read from the browser copy. The page shows a headline, timeline and the proof-of-payment dropzone ("send your proof of payment"). Do not upload real documents; a small test image is enough and counts as received only in this browser.
3. Audit it; check that the dropzone is keyboard reachable.

## 11. Suggest dialog (From notes)

Pages with a "Suggest something we are missing" button (contact, FAQ). Click it, check: dialog title, focus moves in, Escape closes and returns focus, a submit with test text lands in `/admin#suggestions`. Remove your test suggestion afterwards if the panel allows, else mention it in the report.

## 12. Performance check (From notes)

After the page settled:
```js
const r = performance.getEntriesByType('resource').map(e => ({ n: e.name.split('/').pop().split('?')[0].slice(0, 40), kb: Math.round((e.encodedBodySize || e.transferSize) / 1024), ms: Math.round(e.duration), t: e.initiatorType })).sort((a, b) => b.kb - a.kb).slice(0, 8);
const nav = performance.getEntriesByType('navigation')[0];
JSON.stringify({ domContentLoaded: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), biggest: r })
```
Dev-server numbers are inflated (unbundled modules, hot reload). Use them to compare before and after a change on the same machine, and to spot images over 200 KB (the audit summary field `img200KB` counts them). Self-hosted fonts should appear as small woff2 files; no requests to other hosts.

## 13. Verify a new feature (the evidence to collect)

1. `nmb_feature_folder` (MCP) or create `docs/features/<name>/` with `README.md` and an `evidence/` folder.
2. For each touched route: audit summary light and dark, desktop (1280), and phone 390 through the iframe harness (tablet 820 if layout changes). Save the summary JSON text in `evidence/`.
3. Screenshots at `scale` 0.5 to 0.6; `save_to_disk` true only for the key shots you will attach. `get_page_text` is the fallback when screenshots time out (it also proves text and order).
4. States: empty, with data (`preview-data.mjs seed-prices`), error, loading. Keyboard walk (recipe 4). Console: `read_console_messages` after the flow.
5. Clean up: `node tools/ui-audit/preview-data.mjs clean-all`, then delete IndexedDB `nmb-settings` and reload (order matters, see pitfalls), restore theme and prefs, put the scratch book away, close your tab.
6. Report what you could not check and why.

## KNOWN PITFALLS

| Symptom | Cause | Fix |
| --- | --- | --- |
| Screenshot or javascript call times out ("renderer may be frozen") | Another agent is saving files, so Vite reloads the page; or the machine is out of memory; or too many tabs/iframes. On 2026-11-28 several tabs froze on /shop and the whole PC ran out of memory | Wait 10 s and retry once; use `get_page_text`; run `status.mjs` (free memory, CPU); close your tab and open a new one; never keep more than one tab |
| A tab will not close or stays "frozen" | Renderer busy | Close it again later; leave the other agents' tabs alone; report it |
| Tabs and the tab group disappear | Chrome closed the group | `tabs_context_mcp` with `createIfEmpty: true`, then `tabs_create_mcp` |
| You see another agent's tab ids | Shared tab group | Never reuse them. Create your own and close it at the end |
| Cannot test 390 or 820 widths | The window cannot be resized | Iframe harness (`iframe-harness.md`), one frame at a time. Two heavy iframes freeze the renderer. Never an iframe at 1280 |
| Prices, drafts, theme, preview cart differ from what you expect | The browser storage is shared by all agents on localhost:8080 | Work in a scratch book (Start new book), put it away, never alter the owner's drafts. Record the theme and prefs you found and restore them |
| Prices still show after clean-all | In preview mode the browser pushes its own IndexedDB copy back to the server | Run clean-all, then `indexedDB.deleteDatabase('nmb-settings')` and reload, check `/api/shop/prices` and the page for "quote"; if prices came back repeat both. Seen on 2026-11-28 |
| Admin or API answers 403 | Admin is locked to the host PC; or preview mode is off | Run the script and the browser on the host. Preview mode needs `VITE_DISABLE_AUTH=true` in `.env.local` and a restart of only the 8080 server |
| Every page returns 500 | A route imports a module that does not exist (a file another agent is still writing) | Read the error body: `status.mjs` prints "Failed to resolve import ..." Wait for the other agent, or ask. Restart only the 8080 node server if needed: `node node_modules\vite\bin\vite.js dev --port 8080 --strictPort` from the repo root. Never bun. Never stop a process you did not start |
| Port 8080 is owned by bun, or extra servers on 8081 to 8130 | An autostart watcher or an agent started bun/other dev servers | `status.mjs` flags it. Do not leave the autostart watcher running to spawn bun servers; tell the owner. Do not start other dev servers |
| The public link (ngrok) is down | The tunnel dropped or the agent stopped | `status.mjs` prints the tunnel list from `http://127.0.0.1:4040/api/tunnels`. Expected: one https URL pointing to `http://127.0.0.1:8080` (the owner's setup: `ngrok http 8080` with the EU region). If the API does not answer, ngrok is not running: ask the owner, who holds the token. Do not paste tokens anywhere |
| A download does not start | Browsers ignore downloads from synthetic clicks | Ask the owner to click. The same for Pixabay and similar sites that need a real click or a human check. Do not try to evade a block or captcha |
| The audit snippet says `focus` hits | Programmatic focus does not always show `:focus-visible` | Confirm by Tab key (recipe 4) before logging a finding |
| A clean-up leaves a gift card row | The API cannot delete gift cards | `clean-all` switches `AUDIT*` cards off; the rows stay in `.data/shop/shop.json`. Deleting that file resets all shop data: only the owner decides that |
