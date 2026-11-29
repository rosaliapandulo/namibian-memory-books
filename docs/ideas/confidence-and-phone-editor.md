# Confidence and phone editor

Decided 29 Nov 2026 with the owner, after reviewing five consultant documents.

## Problem statement
How might we help more customers finish and order a book, by making the editor feel safe to use on both phones and computers, without adding weight or making claims we cannot back up?

## Owner's answers
- Users: about half phones, half computers.
- Success: more people finish and order.
- Pet and sounds: wanted, but off by default, loaded only when the user switches on an "Extras" setting that tells them the cost (data, battery). Built later.
- Landing page claims: nothing confirmed. Use only true wording. No testimonials, tax claims or delivery dates until real facts are given.

## Recommended direction (B): confidence first, then the phone editor
1. Safety net
   - Ctrl+Z, Ctrl+Y, Delete and arrow-key nudge, ignored while typing in a text box.
   - Confirms on Delete in Reorganize and on Reset my workspace.
   - A plain "Saved on this device" message. Keep the Save button until saving to an account exists.
2. Short road to the order button
   - Measure where the 14 s at Place order and the 10 s at Make print files go, on the real server setup as well as the dev PC.
   - Fix the slowest step and show a clear progress message while it runs.
   - Make the checks list say what is ready, what needs a look and how many steps are left, matching the real pre-flight.
3. Phone editor
   - Check what already exists at 390 px first.
   - Tool panel as a bottom sheet, 44 px move and resize handles, two-finger zoom. One-finger moves stay as they are.

Later: purpose-driven frames (saved books migrated), then the opt-in Extras switch for the pet and sounds.

## Key assumptions to validate
- [ ] People leave because they fear mistakes: after the safety net, do more books reach "ready to order"?
- [ ] The 14 s wait is mostly the dev PC: time both steps on the real setup.
- [ ] Half of customers edit on phones: count editor visits by screen width, no personal data.
- [ ] Two-finger zoom does not clash with moving a photo: try it on a real phone.

## MVP scope
In: shortcuts, confirms, clear saving wording, timing of the order steps with one fix and a progress message, phone bottom sheet, 44 px handles, pinch zoom.
Out: everything below.

## Not doing (and why)
- Server PDF with Puppeteer or @react-pdf/renderer: heavy for the 8 GB PC, does not run on Cloudflare, and draws pages a second way so the PDF stops matching the editor.
- 300 DPI warning: the print contract says 150 and 100 DPI (unconfirmed with the printer). Use the existing quality badge and pre-flight.
- Delivery dates, testimonials, "no import taxes", "fast courier": unconfirmed, would be invented.
- Howler.js: page-sound.ts already exists.
- Pet, XP and focus timer in the default site: later, off by default, loaded only on request.
- Abandonment emails: need sign-in, which is not live.
- HTML5 drag-and-drop: does not work on touch. Desktop-only extra at most.
- Full right-hand panel rewrite: clashes with phone bottom sheets. Keep the contextual panel.
- Removing the Save button now: wait for account saving.
- New colour-picking library: smart crop exists.
- Four parallel streams: the PC allows two helpers at once.

## Open questions
- What do the printer's bleed, margin and size answers change about frames and layouts?
- What exactly does the Extras switch say about data and battery, and where does it sit in the Display menu?
- Which real facts (delivery time and so on) can the owner give?
