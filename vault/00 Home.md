---
type: hub
area: meta
status: hand-written
tags: [area/meta, hub]
path: .
updated: 2026-11-28
---

# Namibian Memory Books: vault home

## What the product is

Namibian Memory Books is a website where people in Namibia design a personalised photo book (also magazines and, later, children's and text books) in a browser editor, pay by manual EFT, and get a printed book delivered. Printing is done by a printer in Namibia. Prices are in Namibian dollars (N$). The site is mobile first and is built to work on slow connections.

Customers can edit without signing in: drafts and photos stay in the browser. They sign in to save to an account, order and see orders. The owner uses an admin page to see orders, set prices, coupons and gift cards, and open the print file for each book.

The technology is TanStack Start (React) built with nitro for Cloudflare Workers, with sign-in and orders in a Lovable-managed Supabase and our own shop data in Cloudflare D1. Details are in [[01 Architecture]].

## How to read this vault

1. Start with the numbered hubs below. They are written by hand and tell the story.
2. Follow the links into the generated notes. Those list the real files, what they export, what imports them and which tests cover them.
3. Use the graph view: the colours show the area (routes, components, lib, server, data, tests, docs, tools).
4. Notes with `generated: true` in their properties are rewritten by the script. Do not edit them. Hand-written notes (the hubs and the README) are never touched by the script.

Regenerate after a code change: `node tools/vault/build-vault.mjs` (see [[07 Runbooks]]).

## The map

| Hub | What it answers |
| --- | --- |
| [[01 Architecture]] | Which layers exist, how it is built and hosted, what must not be edited |
| [[02 Routes map]] | Every page and API route, grouped by job |
| [[03 Editor and book model]] | StudioDesign, pages, slots, items, templates, sample ids |
| [[04 Shop, prices and orders]] | Catalog, prices, coupons, gift cards, orders, emails, phone upload |
| [[05 Design system]] | Dune Paper tokens, fonts and rules |
| [[06 Print and PDF]] | The print file page, assumed spec and the planned print contract |
| [[07 Runbooks]] | Dev server, preview mode, ngrok, backups, audits, regenerating this vault |
| [[08 Decisions log]] | Owner decisions with dates |
| [[09 How to add a feature]] | Step by step, feature folder first |
| [[10 Glossary]] | Words used in the code and the docs |

## Generated indexes

[[Generated index]] lists everything. The main ones: [[Routes index]], [[API routes]], [[Components index]], [[Lib index]], [[Server modules]], [[Data model]], [[Tests map]], [[Docs index]], [[Features]], [[Tools index]], [[Config files]], [[Public folder]], [[Vault stats]].

## Where the status of work lives

- What is built and what is open: [[Doc roadmap]].
- Each feature, with a status and how to check it: [[Features]].
- Rules for working in the repo: [[Doc AGENTS]].

## Feature folders

Every feature has a folder in `docs/features/`; the status table is in [[Features]]. Browser audit helpers are in [[Tools index]].
