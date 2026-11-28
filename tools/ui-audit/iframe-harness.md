# Phone and tablet checks with an iframe

The browser window cannot be resized from the tools. Instead render the page inside a fixed-width iframe on the same origin. Same origin means the audit can reach into the frame.

Widths: phone 390, tablet 820. The frame reports its own viewport (a 390 frame shows `innerWidth` 386 because of the 2 px border). Never use an iframe at 1280: the top window already is that wide.

## Rules

1. One frame at a time. Two heavy iframes (/create, /themes, /sample-book) freeze the renderer. Remove the frame before adding the next one.
2. Work in your own tab, on a light page of the site (for example /faq or /pricing), not on /create.
3. Heavy pages inside a frame: wait for the content (the editor shows "Loading your draft" for up to 16 s), and skip the focus check (`window.__nmbFocus = false` in the frame, or use the small function below).
4. Remove the frame when done: `document.getElementById('nmb-frame').remove()`.

## Open a frame and read basic facts (tested)

```js
document.getElementById('nmb-frame')?.remove();
const f = document.createElement('iframe');
f.id = 'nmb-frame'; f.src = '/faq';            // change the path
f.style.cssText = 'position:fixed;top:0;left:0;width:390px;height:660px;border:2px solid red;background:#fff;z-index:99999';
document.body.appendChild(f);
await new Promise(r => f.onload = r);
await new Promise(r => setTimeout(r, 2500));   // let the app render; use 8000+ for heavy pages
const d = f.contentDocument;
JSON.stringify({ vw: f.contentWindow.innerWidth, scrollW: d.documentElement.scrollWidth,
  overflow: d.documentElement.scrollWidth > d.documentElement.clientWidth,
  h1: d.querySelector('h1')?.textContent });
```

For tablet use `width:820px`. A screenshot of the top window then shows the frame in the corner.

## Run the audit inside the frame

The audit snippet defines `window.__nmbRun` in the top window. Run it inside the frame by evaluating its source there (tested with a small function; the same call works for `__nmbRun` once the snippet has been pasted in the top window):

```js
const f = document.getElementById('nmb-frame');
f.contentWindow.eval('(' + window.__nmbRun.toString() + ')()');   // returns the same short summary
// details: f.contentWindow.__nmbAuditLast.targets and so on
```

Then remove the frame. Things to read at phone width: `hOverflow` (must be false), `below44` (touch targets), `smallText`, and by eye (screenshot, scale 0.5) that nothing is cut off.

## Limits

- Media queries answer to the frame width, which is what you want. `@media (pointer: coarse)` still answers for the real mouse, so the 44 px touch rules from DisplayMenu and similar do not switch on. Judge touch sizes from the audit numbers.
- The frame has no soft keyboard and no real touch scrolling.
- Pages that refuse framing would show blank. This site does not set frame blocking on localhost.
