# Large-book review: reproducible device benchmark

This is a test protocol, not performance or printer certification. Run on an isolated demo, not a customer draft.

## Fixtures

- Small: 8 interior pages, 16 synthetic photos.
- Large: 60 interior pages, 120 synthetic photos, or the supported maximum, recorded in the run. Each page gets two distinct photos, not repeated image references; include one concentrated full-spread section, and keep a mix of portrait and landscape source images.
- Use owned or generated images only. For repeatable load use the same file set (roughly 12 MP JPEG originals; record bytes and dimensions), trim, crop, caption, cover width and front/back choices between revisions. Store outside Git if bulky. Use the Image Tools below to generate images locally in the browser; do not upload them to a public service.
- Proof spot checks: original 2400 × 1800 placed in an 8 × 6 inch frame at 1× gives 300 effective ppi, before bleed. At 2× crop zoom the same placement gives 150 ppi. Test both without touching page edges. Add a caption near the trim and a separate image with missing original metadata. The on-screen warning is advisory until actual printer profiles are confirmed.

## Runs

Use a real midrange phone (touch) and an everyday laptop (keyboard + pointer) on the same demo revision and network. Record units, device, OS, browser, memory if known, network, revision, fixture page/photo counts and image bytes. On each device run each fixture three cold (fresh profile or cleared resource cache, preserving/importing the test draft) and three warm times. If sharing an existing device profile, do not clear storage containing real drafts.

1. Open a saved draft. Record time to the first editable spread; confirm the correct page, crop and caption reopen.
2. Turn or swipe through 20 pages (or the fixture length), then jump near the end using the page tray. Capture input-to-next-paint timings where available, plus blank frames or delayed photo loads.
3. Drag a crop, apply, Undo, reapply, save, close and reopen. Record visible response time and save-to-ack time separately; correctness is required.
4. Toggle Proof and jump to the last flagged spread. Record whether review opens without loading every page image at once.
5. Repeat close/reopen three times. Note post-idle memory trend, crashes, unexpected reloads, and large input stalls. Trace one representative slow run using the Chrome Performance panel where available; record image transfer totals in the Network panel and distinguish browser cache from new transfers.

## Local image fixture helper

Paste into the console of an isolated local test page you own, only after inspecting it; this generates and downloads one JPEG per invocation. Repeat with other indices; populate the editor manually or with an existing safe import. No network requests or customer files are involved.

```js
async function fixtureImage(index) {
  const portrait = index % 2 === 0;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = portrait ? [3000, 4000] : [4000, 3000];
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  const hue = (index * 37) % 360;
  gradient.addColorStop(0, `hsl(${hue} 70% 60%)`);
  gradient.addColorStop(1, `hsl(${(hue + 90) % 360} 65% 25%)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 280px sans-serif";
  ctx.fillText(`Fixture ${index}`, 140, 320);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
  if (!blob) throw new Error("JPEG could not be generated");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = `fixture-${String(index).padStart(3, "0")}.jpg`;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
```

Synthetic gradients are reproducible but usually compress more than photographs. Record and report the actual file sizes; optionally repeat with owned high-detail photographs if decoding or transfer is a concern.

Report each raw run plus medians; use larger samples for meaningful percentiles. No lost edits, wrong spreads or crashes are allowed. Flag any measured interaction over 200 ms for diagnosis, not as proof of field INP. Then compare cold/warm results against the first baseline on each device and agree on absolute budgets before optimizing. Prioritize actual bottlenecks: current and near-neighbor spread decode, smaller thumbnail derivatives, then deferred offscreen work. Keep originals intact for print.

References: [Chrome Performance tools](https://developer.chrome.com/docs/devtools/performance/reference), [Google's field INP guidance](https://web.dev/articles/optimize-inp), [Adobe on effective image resolution](https://helpx.adobe.com/indesign/desktop/troubleshoot/file-and-output-issues/pixelated-graphics.html).
