# S-LH-01: Landing page - Solution

## What the measurements show
Measured with Lighthouse 13.8.0 in headless Chrome, throttling off, 1280x800 (`npm run lab -- run S-LH-01`); each version audited once, and the counts matched across repeated runs, apart from about 0.5 KB in the byte total:

| Version | `kilobytes` | `renderBlocking` |
|---|---|---|
| Exercise | 3746.4 | 5 |
| Only the images fixed | 261.0 | 5 |
| Only the render-blocking resources fixed | 3745.9 | 1 |
| Solution (both) | 260.5 | 1 |

Each fix moves exactly one budget, so neither one alone passes.

## Root cause
Two separate things, and Lighthouse reports them as separate insights:
- The images are 4 times as wide and 4 times as tall as the boxes they are drawn in, so they carry 16 times the pixels. The hero alone is 960x540 for a 240x135 box.
- The `<head>` has three stylesheets and two scripts without `defer`. Each one stops the first paint until it has been downloaded (and, for the scripts, run).

## The fix
- Request images at the size they are drawn (`hero-240x135`, `huila-150x100`, ...). A real site would also offer a 2x version through `srcset` for dense screens; this page is audited at 1x.
- Merge the three small stylesheets into one: one request, one blocking resource. Put `defer` on both scripts: they only need the page to exist, and the footer script already waits for `DOMContentLoaded`.

## Take-aways
1. **Compare what is downloaded with what is shown.** Bytes for pixels nobody sees are the cheapest thing to remove.
2. **Count render-blocking resources, not only bytes.** A page of 2 KB can still paint late if it waits on five files.
3. **`defer` is free** when a script only needs the document.

## Go further
- Add `<link rel="preload">` for the hero. What does `renderBlocking` do, and what does it do to the hero's arrival?
- Inline the 600 bytes of CSS instead of linking it. What is the trade-off once the CSS grows to 50 KB?
- Serve the images as `loading="lazy"` for the cards. Does the byte total of the first view change in this audit?

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).
