# Admin console

## Name and one-line job
Admin console: the page where the owner sees what needs doing, manages orders, sets prices, coupons and gift cards, and checks launch readiness.

## Status
shipped. Sections: Overview, Orders, Prices, Coupons and gift cards, Launch checklist, Diagnose.

## Owner decision
Not recorded as a dated decision. Built as the administration dashboard asked for in `README.md` and the Photobubble parity work (`roadmap.md`). The 28 Nov 2026 decision to lock the admin to the owner's own computer is tracked in admin-lock-to-local-pc.

## Who uses it and where
Administrators only, on `/admin`. A signed-in account needs the admin role (checked through the `has_role` database function). In preview mode (sign-in off) the preview visitor is admin only on the computer that runs the site.

## How it works
The shell has a section menu. Overview shows "What needs you today" (orders waiting). Orders lists every order with a status filter and a drawer to read the order, change status and payment status, send the status email and open the print file for each item. Prices edits the price document (sizes, covers, delivery, bulk tiers, gift card amounts) with a draft and a clear "Saved for everyone" or "Saved in this browser only" indicator. Coupons and gift cards creates and edits codes. Launch checklist reads the same switches the shop uses. Diagnose shows who the account is, which pages it can open and why, the storage state and the settings. A guard warns before leaving a form with unsaved changes.

## Key files
- `src/routes/admin.tsx`: the page and the section switch.
- `src/components/admin/AdminShell.tsx`: section menu.
- `src/components/admin/OverviewPanel.tsx`: what needs attention.
- `src/components/admin/OrdersPanel.tsx`: order list and filter.
- `src/components/admin/OrderDrawer.tsx`: one order, status change, email, print file links.
- `src/components/admin/PriceSettingsPanel.tsx`: prices.
- `src/components/admin/CouponsPanel.tsx`: coupons and gift cards.
- `src/components/admin/LaunchPanel.tsx`: launch checklist view.
- `src/components/admin/DiagnosePanel.tsx`: access and setup view.
- `src/components/admin/admin-ui.tsx`: shared admin pieces.
- `src/lib/admin/orders-view.ts`: filtering and counts for the order list.
- `src/lib/admin/price-draft.ts`: draft handling for the price form.
- `src/lib/admin/coupon-check.ts`: coupon form checks.
- `src/lib/admin/unsaved-guard.ts`: warns about unsaved changes.
- `src/lib/pricing/price-store.ts` and `server-price-adapter.ts`: the price store and its load status (loading, ready, failed).
- `src/lib/access.ts`: the table of which route needs which role, and the plain reasons.
- `src/lib/auth.tsx`: sign-in state, `useIsAdmin`, `useHostIsLocal`.

## Data and API
Reads and updates `orders` and `order_items` in Supabase (admin policies). Prices, coupons and gift cards go through the shop server routes (see pricing-model-and-shop-server). Calls `notifyOrderStatus`.

## Design rules that apply
`docs/design-language.md` section 5 (buttons 44 px, badges with words) and section 7 (accessibility and touch).

## Tests
- `src/components/admin/OrdersPanel.test.tsx`
- `src/components/admin/PriceSettingsPanel.test.tsx`
- `src/components/admin/PriceSettingsPanel.loading.test.tsx` (direct load, slow load, failed load)
- `src/components/admin/CouponsPanel.test.tsx`
- `src/components/admin/DiagnosePanel.test.tsx`
- `src/lib/admin/orders-view.test.ts`
- `src/lib/admin/price-draft.test.ts`
- `src/lib/admin/coupon-check.test.ts`
- `src/lib/admin/unsaved-guard.test.tsx`
- `src/lib/access.test.ts`

## How to verify
1. On the owner's own computer open `/admin`. Must be visible: the section menu and "What needs you today".
2. Open Prices, enter a price for one size and save. Must be visible: "Saved for everyone" (or "Saved in this browser only for now" when the server cannot be reached), and a "From N$" line on the shop after a reload.
3. Open Orders, open an order and change its status. Must be visible: the new status and an email result message.
4. Open Diagnose. Must be visible: the page access table with a reason for each page.
5. Open `/admin` from the public ngrok link. Must be visible: no admin content (see admin-lock-to-local-pc).
6. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Overview, Launch and Diagnose panels are loaded on demand. The order list reads at most 200 orders.

## Known limits
- No pagination or search: after 200 orders the oldest are not listed (tech-debt item TD-032).
- The admin sign-in path (non-preview) has no automated end to end test since it needs a real Supabase.
- Admin can set any status regardless of payment status.
- The Prices form only opens once the saved prices have been read. While they load it shows "Loading saved prices" with a disabled Save; if the first read fails it shows a retry message and no Save. A server refuses an empty price document over saved prices (409) unless the request carries `allowEmpty: true`, which only "Clear all prices" and `tools/ui-audit/preview-data.mjs clean-all` send.
- If this browser already holds an older copy of the prices, the form opens with that copy and is replaced by the server's prices a moment later, but only for boxes not yet edited. Saving in that short window can still publish the older numbers; wait for the page to settle after a hard load.

## Open questions
- None recorded.

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
- 2026-11-28: fixed opening `/admin#prices` directly showing an empty, "unsaved" form before the saved prices loaded (Save could then wipe them). The form now waits for the load, retries on failure, resyncs untouched boxes, and the server refuses accidental empty saves.
