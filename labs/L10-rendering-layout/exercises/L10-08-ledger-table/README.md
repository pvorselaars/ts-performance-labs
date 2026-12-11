# L10-08: Ledger table

*Month End*

## Symptom
The ledger page shows 800 bank entries in a table, four cells each. It is opened by clerks at month end and it takes about 660 ms before the table is on screen in headless Chrome. The page never scrolls or animates while it is building, and there is no network request. A clerk clicks a cell to pick an entry, and the page has registered 3,200 click handlers for that.

## Goal
Keep the exact same table and the same picked entries (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time (plain ms in the page) | 40 |
| `listeners` (exact) | 10 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- This runs in headless Chrome, so it needs Chrome or Chromium on the `PATH` (or `CHROME_BIN`). Times are plain ms measured inside the page and are not scaled.
- Run it with
```
npm run lab -- run L10-08
npm run lab -- run L10-08 --page
```
  (`--page` writes the page to `.lab/browser/` so you can open it in Chrome and use the Performance panel.)
- Keep a lab log. Solution: `../../solutions/L10-08-ledger-table`, only after you pass.
