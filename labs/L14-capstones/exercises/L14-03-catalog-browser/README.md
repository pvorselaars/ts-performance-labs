# L14-03: Catalog browser

*Pick of the Week*

## Symptom
A shop's catalog page shows 500 product cards in a grid four to a row, with a running summary above it ("500 products, N on sale") and a wish button on each card. Opening it in headless Chrome takes about 570 ms before the page has settled, on a machine with nothing else running. The page registers 500 click handlers and runs 1,000 lookups over the whole document while it builds. Cards on one row are meant to be equally tall.

There are no pointers beyond this: use what you have learned in Lab 10 and Lab 14.

## Goal
Keep the exact same page and wish list (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time (plain ms in the page) | 30 |
| `listeners` (exact) | 10 |
| `queries` (exact) | 10 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- This runs in headless Chrome, so it needs Chrome or Chromium on the `PATH` (or `CHROME_BIN`). Times are plain ms measured inside the page and are not scaled.
- Run it with
```
npm run lab -- run L14-03
npm run lab -- run L14-03 --page
```
- Keep a lab log. Solution: `../../solutions/L14-03-catalog-browser`, only after you pass.
