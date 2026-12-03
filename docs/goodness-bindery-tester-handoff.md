# Goodness Bindery: independent acceptance check

Use branch `test/goodness-bindery-integration`. For the storefront and local editor, use the [restricted design preview](goodness-bindery-preview.md). For checks needing the full Windows development preview, use http://127.0.0.1:8091/ on that PC only. This handoff does not authorize publication, payments, changes to live data, or network uploads. Use a fresh browser profile and the photographs in `public/samples`, not a real customer's book.

## 1. See the product

- Open the homepage. At a wide desktop size, the book is the visual focus, with size/binding and next actions beside it. At a small phone width, supporting content stacks below it and the page does not scroll sideways.
- Open the sample from the hero. Turn both ways, including from a cover into a spread. The whole turning leaf and soft shadow should remain visible, not be cut at the inset stage. Page turn sound starts off and the tour is opt-in.
- Open a product detail and **Anniversaries & couples → Soft rose anniversary book → Flip through**. Turn from the front cover, across a spread, and back the other way. Check that the page edge is not cut off mid-turn, that the arrows sit beside the book on desktop, and that reading position and **Reading tools** stay in the footer. Repeat at a narrow phone width; neither the page nor the dialog should scroll sideways.

## 2. Make the first spread

- Start a test book. Choose a cover photo and use **Edit first spread**. Check that the editor lands on pages 1–2.
- Drop 2–4 sample photos onto an empty first spread or use **Choose 2 to 4 photos**. Check both **Balanced** and **Hero & details** with the actual pictures present. Closing the chooser must not change the design.
- Apply one layout. Check all chosen images appear, as cropped for their frames. Select a placed image, then check **Crop** and **Replace photo**. Select text and check its type controls. Click blank workspace outside the page to clear selection, not the inside of an empty page.
- Undo the applied layout without making an intervening edit. The spread returns to its prior state and the imported originals remain in Your photographs. Confirm suggestions do not replace an already edited spread.

## 3. Arrange and read

- Collapse the page thumbnails. The direct page jump and edit controls remain available. Show the thumbnails again.
- In **Reorganize**, move page 1 after page 3 by its grip; a single insert marker shows where it will land. Confirm one Undo returns the order. Check the click and keyboard alternatives and try touch reorder on a phone if available.
- In **Preview**, switch from **Book preview** to **Print proof**. The proof should remove the room, show optional trim/safe-area guides, and list known photo or layout warnings without changing the book. Missing original-size data should not produce a false pass. This is a design check, not a printer-approved PDF.

## 4. Save and recover

- Save a test book with its original photos and a caption. Go to page 7 and save, then close and reopen the browser at the same local origin. Confirm it opens on page 7 and that the photos, page order and caption reappear. Switch to a different disposable draft, then reopen the first from the editor's draft list and check it remembers its own place.
- On a disposable browser profile only, simulate an interrupted or inaccessible draft load. Check that a failed restore cannot overwrite the previous draft and that a failed save does not silently abandon the book when switching. Do not change any real local customer records.

## 5. Check a large book before optimizing

- Compare a 20-page control book and a 100-page photo book. Use the same trim and sample image set. In the large book, place images and captions near the beginning, middle and end so every jump exercises rendering. Use only test books.
- On each available device, record the build, browser, viewport, and whether the cache was warm or cold. Time from navigation until the active page and its controls respond; take three comparable runs rather than reporting the fastest one. Keep dev-server measurements separate from production-build measurements.
- Jump between the middle and last pages, scroll thumbnails, and open and turn the first spread in **Preview**. Repeat the jumps with thumbnails hidden. Note noticeably delayed controls, blank frames, or stalls. Only recommend a thumbnail or reader optimization if this isolates the slowdown. This is not a pass until measured on an ordinary phone or laptop.

Report each failure with preconditions, steps, expected and actual behavior, device/browser and viewport, and a screenshot or short recording if useful. Keep independent findings separate from implementation smoke checks.
