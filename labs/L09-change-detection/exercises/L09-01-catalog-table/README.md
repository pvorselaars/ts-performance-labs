# L09-01: Catalog table

*Warehouse Clock*

## Symptom
A product page shows 400 rows (name, price with VAT, stock label, reserved value) and a small line at the top, "Last refresh: Ns ago", updated by a timer once a second. Nothing about the page is heavy, and the product data never changes while it is open. But after 25 seconds on screen the app has formatted prices and stock labels about 32,400 times for 400 products, and a render takes around 400 ms where it should take a few tens. In the browser the page feels sluggish while the clock ticks. A CPU profile is flat.

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 100 ref-ms |
| Median allocated | 12 MB |
| `formatCalls` (exact) | 3,000 |

`formatCalls` counts how many times the shop's price and stock formatters ran during the 25 seconds.

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- The shop's formatting helpers (`money`, `stockText`) are not yours to speed up: reduce how often they are called.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L09-01
```
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)).
- Solution: `../../solutions/L09-01-catalog-table`, only after you pass.
