# S-LH-boss-product-page: Final boss: Product page

*Alder & Ash*

## Symptom
A furniture shop's product page is slow to appear and then jumps. Lighthouse lists several findings at once: more than 5 MB downloaded for a few small pictures, six render-blocking resources, hundreds of KB of JavaScript that never runs, and a layout shift when the pictures and a delivery notice arrive. Fix what the budgets ask; the hints don't say what is wrong.

## Goal
The page has to keep saying the same thing (same checksum: the text a visitor reads once the scripts have run) and pass:

| Budget | Value |
|---|---|
| `kilobytes` | 250 |
| `renderBlocking` | 1 |
| `unusedJsKB` | 20 |
| `layoutShift` | 0.02 |

Lighthouse's own performance score is not a budget: it changes from run to run on the same page. The numbers above are values it reports that do not.

## Note
- Edit the files under `site/`. Don't edit `spec.ts`.
- Assets with a `/gen/` path are made by the runner: `/gen/img/<name>-<W>x<H>.png` is a PNG of that size (more pixels, more bytes; it arrives after a 150 ms delay, like a real image), and `/gen/lib/<name>-<KB>.js` is a script of about that many KB.
- Setup: Chrome or Chromium, and `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run S-LH-boss-product-page
```
  Add `--page` to keep the page served so that you can open it in Chrome and run Lighthouse yourself from DevTools.
- Keep a lab log. Solution: `../../solutions/S-LH-boss-product-page`, only after you pass.
