# Goodness Bindery: independent acceptance check

Use the local preview on the Windows development PC: http://127.0.0.1:8091/. Work on branch `redesign/goodness-bindery-homepage`. This handoff does not authorize publication, payments, changes to live data, or network uploads. Use a fresh browser profile and the photographs in `public/samples`, not a real customer's book.

## 1. See the product

- Open the homepage. At a wide desktop size, the book is the visual focus, with size/binding and next actions beside it. At a small phone width, supporting content stacks below it and the page does not scroll sideways.
- Open the sample from the hero. Turn both ways, including from a cover into a spread. The whole turning leaf and soft shadow should remain visible, not be cut at the inset stage. Page turn sound starts off and the tour is opt-in.
- Open a product detail and a theme's **Flip through** dialog. Confirm artwork stays legible, previous/next buttons are reachable, and choosing the theme is visually distinct from reading tools.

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

- Save a test book with its original photos, reopen the browser at the same local origin, and confirm the book, original images, page order, and captions reappear. Open it again from **My books**.
- On a disposable browser profile only, simulate an interrupted or inaccessible draft load. Check that a failed restore cannot overwrite the previous draft and that a failed save does not silently abandon the book when switching. Do not change any real local customer records.
- Try a larger sample book on an ordinary phone or laptop. Record time to open the editor and responsiveness while changing spreads. Keep device results separate from automated checks.

Report each failure with preconditions, steps, expected and actual behavior, device/browser and viewport, and a screenshot or short recording if useful. Keep independent findings separate from implementation smoke checks.
