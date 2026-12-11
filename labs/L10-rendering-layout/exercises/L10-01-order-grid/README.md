# L10-01: Order grid

*Ten Thousand Rows*

## Symptom
The orders screen is one table with 10,000 rows (id, customer, amount, status). The user scrolls down in eight steps and reads the twenty rows that are on screen after each step. Rendering the screen creates about 50,000 DOM elements, takes about 2.2 seconds in this test and allocates over 170 MB, although only 20 rows are ever visible. In a browser the page would also take a while to lay out and every later update walks the whole table.

## Goal
Keep what the user sees the same (same checksum: the text of the rows inside the viewport after every step) and pass:

| Budget | Value |
|---|---|
| Median time | 60 ref-ms |
| Median allocated | 15 MB |
| `rowsRendered` (exact) | 1,500 |
| `domNodes` (exact) | 500 |

`rowsRendered` counts how many times a row's amount was formatted; `domNodes` is the number of elements in the document at the end.

## Note
- Edit `workload.ts`. Don't edit `spec.ts`. Each row is 32 px high and 20 rows are visible; `visibleText` reads only the rows that are in the DOM.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L10-01
```
- Keep a lab log. Solution: `../../solutions/L10-01-order-grid`, only after you pass.
