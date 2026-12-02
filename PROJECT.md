| Sessions, with links | `docs/sessions.md` (on this PC only, not on GitHub) || Saved | Committed and pushed on 2 December. The owner asks before anything is committed or pushed || GitHub | `dev` and the redesign branch are on GitHub (2 December). `main` was last updated 13 November and is more than 110 commits behind || Saved | Everything is committed on this PC (2 December). Pushing is the owner's step || GitHub | **Not pushed:** `dev` is 4 commits ahead of GitHub (editor checkpoint, source of truth, notes). The redesign branch exists only on this PC. `main` was last updated 13 November and is more than 110 commits behind |# Project source of truth

Last updated: 2 December 2026.

This is the one place that says what the project is, where it stands, what is open and what comes next. Every person, agent and session reads it first. If another note disagrees with this page, this page wins. Older notes keep detail and history; they do not set status or priorities.

Full path (read it from here even when working in another copy):
`C:\Users\rosal\OneDrive\Attachments\Documents\Github\namibian-memory-books\PROJECT.md`

**Keeping it true:** whoever changes a decision, a status or a priority updates this page in the same piece of work, and moves the date above. Write only what has been checked. Unknown things are written as "to be confirmed".

## 1. What we are building

A website where people design printed books online (photo books, magazines, children's picture books, text books), order them, pay by bank transfer and upload proof of payment. The printer is in Namibia. The owner is not technical, so reports use plain words.

- **Name:** the product is Namibian Memory Books today. The owner has chosen **Goodness Bindery** as the launch name; the renaming happens later.
- **Users:** about half on phones and half on computers, often on slow internet.
- **Success means:** more people finish a book and order it.

## 2. Where things stand

| Area | State on 2 December |
|---|---|
| Live website for customers | None. Hosting not chosen |
| Demo | Runs on the owner's PC: http://localhost:8080 and https://peso-backup-tipped.ngrok-free.dev. Sign-in off, no real payments |
| Features | Editor, publications, shop, cart, tracking and admin are built (detail in `docs/features/`) |
| Tests | **Full pass on 1 December: 2,410 tests in 201 files**, on the code saved as checkpoint `bd27c0a`. Site code is unchanged since |
| Real phone test | Not done |
| Seen by eye | Quick toolbar, drag ghost, progress line, frame presets and phone tool sheet have not been looked at |
| GitHub | `dev` has 1 commit not pushed (`bd27c0a`). `main` was last updated 13 November and is more than 110 commits behind |
| Not committed | This page, `docs/redesign/`, `docs/tester-handover.md`, pointer lines in `README.md` and `docs/roadmap-board.md`, regenerated notes in `vault/` |
| New design | **Approved for building on 2 December.** Stage 1 (colours and corners) is committed on the redesign branch: 202 contrast and page style tests pass; full suite not run there. Not in the demo. Known fault: the main home page button barely shows against the dark photo panel |
| Rename | **Parked.** A first pass (name and logo) is committed on the redesign branch: type check clean, 70 affected tests pass, home page seen |

## 3. Priorities

Order proposed 2 December; **awaiting the owner's yes**. Work from the top.

| # | Next step | Who | Blocked by |
|---|---|---|---|
| 1 | Look at the new editor screens, then commit and push | Build session; owner commits | |
| 2 | Build the approved design in the redesign copy, one stage at a time (section 5) | Build session | |
| 3 | Send the printer one list of questions (section 6) | Owner | |
| 4 | Make real orders safe: block orders while prices, bank details or print values are unconfirmed; set up order emails and error alerts | Build session | Business facts |
| 5 | Choose hosting and settle the database question (section 6); set up a private test copy with sign-in; run the signed-in journey for the first time | Owner decides; build session | Owner's database answer |
| 6 | One real order from a phone through to a printed book | Owner and build session | Items 3 to 5 |
| 7 | About five people try it; fix what trips them | Owner | Item 6 |
| 8 | Launch | Owner | Legal pages, prices, bank details, name |

New features wait until item 6 is done. The redesign is built alongside items 3 to 5 and does not reach the demo until the owner says so. **Later:** bringing the new name into the demo (before launch).

## 4. All other open work

### Bugs (small)

From the 29 November bug hunt. Two of its ten open items are fixed since.

| Id | Problem |
|---|---|
| UI-19 | Books cannot be deleted from the My books page |
| UI-20 | Tips cards fill a short screen (1280 x 665) |
| UI-21 | Place order seemed to take 14 s. Not reproduced in preview; the real server path is not timed |
| UI-22 | Tracking page says nothing is due and also asks for proof of payment |
| UI-23 | The finishing service tick box has not been tested |
| UI-24 | The theme chooser has no children's themes |
| UI-25 | Autofill summary may not match the page (unconfirmed) |
| UI-27 | Downloaded print file names are cut off |

### Risks before real customers

From the 28 November audit (`docs/tech-debt-audit.md`). "Checked" means looked at in the code on 2 December; the rest need a second look.

| Risk | Checked |
|---|---|
| The server accepts orders without checking that prices, legal pages and print values are confirmed | Yes, still so |
| Legal pages unreviewed and print values unconfirmed | Yes |
| No order deadlines are entered, although the shop has a Christmas countdown | Deadlines empty: yes |
| No error or downtime reporting for a live site | No |
| Order emails need server secrets that are not set up | No |
| Signed-in saving, ordering and admin never run end to end | No |
| A draft lives in one browser until ordered | No |
| Unusable photos may only be found when ordering | No |
| Shown prices and charged prices must be proven to match | No |

### Waiting on something

| Item | Waiting for |
|---|---|
| Account sign-in, then saving books across devices | Owner's decision and test account |
| Move to Cloudflare (database tables, proof storage, bank details) | Owner's date |
| Clip art audit and redraw (`docs/tester-handover.md`) | Owner's yes in the redesign session, which is asking for it |
| Photobubble clip art for reference | Nothing was downloaded; own or free art was recommended |
| Live text in print files (now page pictures) | Printer answer, then a font library approval |
| Page flip sounds | Owner to download them |
| Read-aloud narration | Test with a real microphone |
| Changing a frame's colour | Not built |
| Opt-in "Extras" (companion and sounds, off by default) | Later |
| Paper textures and art by a designer | Optional |

### Ideas from the proposal, not chosen yet

- **Now (small):** a clear "carry on" for an unfinished book; order status updates (needs email setup).
- **Next:** a gift card page; order again; timelines and chapters; family history pages; a shareable preview.
- **Later:** reminders; referral links; making a book together; AI help with the story.

### Housekeeping

- No automatic checks run when work is pushed, and no browser test covers the whole customer journey.
- Statuses in `docs/features/index.md` and `docs/bug-hunt-2026-11-29.json` are out of date; use this page.
- `README.md` is still the original brief.

## 5. The new design (Goodness Bindery)

**The owner approved the design for building on 2 December.** It replaces the "Dune Paper" look once the owner accepts it into the demo.

### Build stages (order from the brief)

| Stage | What | State |
|---|---|---|
| 1 | Colours, type, corners (board 15) | Done in the redesign copy, awaiting the owner's look |
| 2 | Editor: desktop, tablet, phone (boards 5, 8, 17), upgraded in place | Not started |
| 3 | Customer journey: home, shop, product, cart, sign-in, My books, orders, tracking, information pages (boards 2, 4, 7, 9 to 14), wording from board 19 | Not started |
| 4 | Pass over phone and tablet; handover notes | Not started |

### Where it is

| What | Where | Note |
|---|---|---|
| Proposed design, 19 boards: brand, home, editor (desktop, tablet, phone), sign-in, orders, shop, product, cart, information pages, design system, ideas, words, status | https://claude.ai/artifact/5jHVSHm62QuUKkfFsa3sVG | Private. The published page is the only copy of the boards |
| Logo on objects: covers, packaging, stationery, merchandise | https://claude.ai/artifact/Wnyuj5nLpeRnWaciBGr1mQ | **Anyone with the link can view it** |
| Earlier design options (the current "Dune Paper" look came from these) | https://claude.ai/artifact/2LdR1USPpPHLtpR49MmxAa | History |
| The owner's written brief | `docs/redesign/brief-2026-12-01.md` | Later decisions here override it |
| Logo files and brand notes | `C:\dev\goodness-bindery\docs\brand\README.md` | Traced artwork; redraw before large or embossed print |

**Settled so far**

- Logo: stacked serif wordmark with its swash. No monogram, no book icon.
- Colours: ink `#2E1D10`, paper `#F9F5EE`, card `#FFFDF9`, tan `#D9BA9E` (accent on ink), rust `#A4502F` (keyboard focus only). Black and white first.
- Type: Cormorant Garamond for headings, Jost for text.
- Buttons: Create a book, Start this book, Continue editing, Add to cart, Place order, Track order.
- Words: "draft" until ordered, "saved on this device", "coming soon" only for planned features, "to be confirmed" for unknown facts. British spelling, "N$".
- Upgrade the editor in place. Show suggestions as "coming soon".

**Limits from the brief:** build away from the live site; no Namibian imagery in the brand; no invented reviews or claims; no new Supabase dependency; leave `PlantClipart.tsx` alone; never present a mock-up as built; respect reduced motion.

## 6. Open questions for the owner

- **Priorities:** is the order in section 3 right?
- **Design ideas:** which of the ideas marked "Now" and "Next" come first?
- **Database:** the brief says to continue without Supabase, but accounts, saved books and orders use it today. Which is it?
- **Roles:** the design helper (Codex) reported that you gave it the look and feel, and gave the code to the build sessions. Is that right?
- **Printer:** bleed (3 mm assumed), safe margin (5 mm), resolution (150 and 100 DPI), book sizes, paper, PDF as page pictures or live text, PDF/X, one cover file or several.
- **Business facts:** prices, delivery time, order deadlines, collection point, paper and binding claims, finishing service wording and price, bank details, contact details.
- **Assets:** real photographs for the home page; the "UI/UX redesign" folder named in the brief was not found on this PC.
- **Legal:** who reviews Terms, Privacy and Returns?
- **Product:** should the children's picture book appear in the product lists?
- **Rename, when its time comes:** domain, email address, registration.

## 7. Decision log

| Date | Decision |
|---|---|
| 2 Dec | This page is the single source of truth |
| 2 Dec | The owner approved the proposed design for building |
| 2 Dec | Launch name is Goodness Bindery. The renaming happens later |
| 1 Dec | Logo is concept variant 1 with its swash |
| 1 Dec | New design work is shown as a proposal first; no redesign code until the owner says "build" |
| 1 Dec | Redesign brief given (see section 5) |
| 29 Nov | Phone users matter as much as desktop. No invented claims, reviews or delivery dates. Companion and sounds only as an opt-in extra, later |
| 29 Nov | Not doing: server-made PDFs, a 300 DPI warning, reminder emails before sign-in, a full right-panel rewrite |
| 28 Nov | Printer is in Namibia. Current look "Dune Paper" chosen |

## 8. How work happens

| Step | What happens | It may move on when |
|---|---|---|
| Decide | Owner states the goal; it is written in section 3 or 4 | The owner has said yes |
| Design | New looks are shown as a proposal first | The owner approves the look |
| Build | One owner per file at a time | Type check clean |
| Check | Focused tests, then the full suite; look at it at phone and desktop width | Tests pass and someone has seen it |
| Release | Owner commits and pushes after a backup branch | Pushed |
| Go live | Not set up yet (`docs/environments-and-go-live.md`) | |
| Run | Not set up yet: alerts, backups, support and refunds | |
| Learn | Not set up yet: visitor numbers, customer feedback | |

### Rules for everyone

- The owner commits and pushes. Never rewrite pushed history (Lovable syncs from it). No names of AI coding tools as authors in commits, code or documents.
- Never open or change the owner's saved books: Sossusvlei Dunes, Our wedding, Dune Walk, Our baby. Scratch books start with "ZZ".
- Never invent prices, claims, reviews, dates or contact details.
- Never rename or delete a clip art or frame id: saved books point at them.
- Do not edit `supabase/`, `drizzle/`, `.github/` or `.env` by hand.
- Redesign website code needs the owner's "build".
- This PC has 8 GB of memory: one heavy job at a time, no extra servers, full tests only when memory is free.
- Before editing, check which other sessions are open and say which files you are taking.

### Who can change the website

| Worker | Job |
|---|---|
| Build session | Code, tests, this page |
| Redesign session | Design proposals; runs from the app or a terminal, so use only one copy at a time |
| Tester session | Site map and clip art audit |
| Development helper (`C:\dev\namibian-dev-queue`) | Switched off on 2 December at the owner's request. Only the website and its public link run on this PC |
| Any other session or tool | Agrees its job and files here first |

## 9. Folders on this PC

| Folder | Use |
|---|---|
| `C:\Users\rosal\OneDrive\Attachments\Documents\Github\namibian-memory-books` | **The project.** Branch `dev`; the demo on port 8080 |
| `C:\dev\goodness-bindery` | Redesign copy, branch `redesign/goodness-bindery`. Never on port 8080 |
| `C:\dev\namibian-dev-queue` | The development helper and the keeper that starts the website and public link at sign-in. Helper off since 2 December: to bring it back set `$RunHelper = $true` in `scripts\autostart.ps1` (original saved as `autostart.ps1.bak-2026-12-02`) |
| `C:\Users\rosal\Documents\Github\namibian-memory-books` | Old copy, not under version control. Do not use |
| `C:\dev\_archive` | Old safety and checking copies (`nmb-fresh`, `nmb-safety-copy-2026-11-21`, `nmb-verify`, `nmb-e2e`), moved here on 2 December. Nothing was deleted. Do not edit; delete the folder when sure |

## 10. Where the detail lives

| Topic | File |
|---|---|
| Sessions, with links | `docs/sessions.md` |
| Features, one folder each | `docs/features/` |
| Architecture and rules for tools | `AGENTS.md` |
| Going live | `docs/environments-and-go-live.md` |
| Current look | `docs/design-language.md` |
| Print values | `docs/print-contract.md` |
| Bug detail | `docs/bug-hunt-2026-11-29.md` (dashboard: https://claude.ai/artifact/UFHymXUzHLChX9JsMdC1Lt) |
| Risk detail | `docs/tech-debt-audit.md` |
| Phone editor and safety decisions | `docs/ideas/confidence-and-phone-editor.md` |
| History | `docs/roadmap-board.md`, `roadmap.md`, `vault/`, `git log` |

**Read for this page on 2 December:** the latest messages of the redesign session, the earlier website and audit sessions and the Photobubble research sessions, and the proposal boards for brand, status, ideas and journey. Setup and antivirus sessions were not read. Older sessions' claims were not re-tested.
