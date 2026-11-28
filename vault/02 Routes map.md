---
type: hub
area: routes
status: hand-written
tags: [area/routes, hub]
path: src/routes/
updated: 2026-11-28
---

# 02 Routes map

Back to [[00 Home]]. The full table with purposes and test counts is [[Routes index]]; API routes are in [[API routes]].

## Storefront (anyone)

| URL | Note | Job |
| --- | --- | --- |
| `/` | [[Route index]] | Home: hero, occasions, sample flip book |
| `/shop` | [[Route shop]] | Product grid |
| `/product/:slug` | [[Route product slug]] | Pick size, finish and copies, then start a book |
| `/occasions` and `/occasions/:slug` | [[Route occasions index]], [[Route occasions slug]] | Occasion landing pages with cover galleries |
| `/themes` | [[Route themes]] | Full-screen theme picker |
| `/pricing` | [[Route pricing]] | Sizes and prices (blank until prices are set) |
| `/how-it-works`, `/faq`, `/contact`, `/delivery` | [[Route how-it-works]], [[Route faq]], [[Route contact]], [[Route delivery]] | Content pages |
| `/sample-book` | [[Route sample-book]] | Review page for the sample books |
| `/terms`, `/privacy`, `/returns` | [[Route terms]], [[Route privacy]], [[Route returns]] | Draft legal pages, flagged until the business has read them |

## Making a book

| URL | Note | Job |
| --- | --- | --- |
| `/create` | [[Route create]] | The full-screen editor ([[03 Editor and book model]]). `?shell=classic` keeps the old layout |
| `/phone-upload` | [[Route phone-upload]] | The page a phone opens from the QR code to send photos |

## Account (signed in, or preview mode)

`/auth` [[Route auth]], `/reset-password` [[Route reset-password]], `/books` [[Route books]], `/cart` [[Route cart]], `/orders` [[Route orders]].

## Admin

`/admin` [[Route admin]] (overview, orders, prices, coupons and gift cards, launch checklist, diagnose) and `/print` [[Route print]] (the print file, see [[06 Print and PDF]]).

## Layout and shell

[[Route root]] is the app shell: it wraps every page and must keep its outlet. The route tree file is generated and never edited by hand.

## API routes

| Group | Paths | Notes |
| --- | --- | --- |
| Shop prices | `GET, PUT /api/shop/prices` | public read, admin write |
| Coupons | `/api/shop/coupons`, `POST /api/shop/coupons/check` | check is public with a rate limit |
| Gift cards | `/api/shop/gift-cards`, `POST /api/shop/gift-cards/check` | same |
| Phone upload | `/api/phone-upload/sessions`, `/:code/photos`, `/:code/photos/:id` | a secret code is the only credential |

See [[04 Shop, prices and orders]] and [[Server modules]].

## Rules that apply to routes

- New pages are files in `src/routes/` (TanStack Start conventions, in `src/routes/README.md`). Never create `src/pages/`.
- `cart.tsx` and `admin.tsx` hold the money path. Change them with care and through their feature folders ([[09 How to add a feature]]).
- Pages set their own title in `head`; the print file page is marked `noindex`.
