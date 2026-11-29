---
type: index
area: api
status: generated
tags: [area/api, index]
path: src/routes/api/
updated: 2026-11-29
generated: true
---

# API routes

Server handlers under `src/routes/api/`. Each route file is thin: it loads the handler module and the runtime store lazily.

| Method | Path | Handler | Store and runtime | Note |
| --- | --- | --- | --- | --- |
| POST, GET | `/api/order-proofs` | `handleUploadProof`, `handleListProofs` | [[Lib order-proofs runtime server]] | [[API order-proofs]] |
| PATCH | `/api/order-proofs/:id` | `handleSetProofStatus` | [[Lib order-proofs runtime server]] | [[API order-proofs id]] |
| GET | `/api/order-proofs/:id/file` | `handleProofFile` | [[Lib order-proofs runtime server]] | [[API order-proofs id file]] |
| POST, GET | `/api/phone-upload/:code/photos` | `handleUploadPhoto`, `handleListPhotos` | [[Lib phone-upload runtime server]] | [[API phone-upload code photos]] |
| GET | `/api/phone-upload/:code/photos/:id` | `handleGetPhoto` | [[Lib phone-upload runtime server]] | [[API phone-upload code photos id]] |
| POST | `/api/phone-upload/sessions` | `handleCreateSession` | [[Lib phone-upload runtime server]] | [[API phone-upload sessions]] |
| GET, PUT, DELETE | `/api/shop/coupons` | `handleCoupons` | [[Lib shop runtime server]] | [[API shop coupons index]] |
| POST | `/api/shop/coupons/check` | `handleCouponCheck` | [[Lib shop runtime server]] | [[API shop coupons check]] |
| GET, POST, PATCH | `/api/shop/gift-cards` | `handleGiftCards` | [[Lib shop runtime server]] | [[API shop gift-cards index]] |
| POST | `/api/shop/gift-cards/check` | `handleGiftCardCheck` | [[Lib shop runtime server]] | [[API shop gift-cards check]] |
| GET, PUT | `/api/shop/prices` | `handleGetPrices`, `handlePutPrices` | [[Lib shop runtime server]] | [[API shop prices]] |
| GET, POST, PATCH | `/api/suggestions` | `handleSuggestions` | [[Lib suggestions runtime server]] | [[API suggestions]] |

See [[04 Shop, prices and orders]] and [[Server modules]]. Back to [[Generated index]].
