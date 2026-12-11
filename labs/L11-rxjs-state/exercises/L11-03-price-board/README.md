# L11-03: Price board

*Trading Floor*

## Symptom
The price panel is shown in three places on the page (header, cart, checkout). It is built from a price store with a net amount, a VAT amount and an exchange rate, each its own selector. 1,500 new quotes arrive, and the shop's formatting function runs **13,503 times**: nine times per quote instead of the three the page needs. Worse, the screen is sometimes built from a mix of two quotes: 8,907 of those runs formatted a net amount of one quote with a VAT amount of another.

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 20 ref-ms |
| Median allocated | 20 MB |
| `formatCalls` (exact) | 2,000 |
| `glitches` (exact) | 0 |

`glitches` counts renders built from values that do not belong to one quote.

## Note
- Edit `workload.ts`. Don't edit `spec.ts`. `formatPanel` is the shop's own code.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L11-03
```
- Keep a lab log. Solution: `../../solutions/L11-03-price-board`, only after you pass.
