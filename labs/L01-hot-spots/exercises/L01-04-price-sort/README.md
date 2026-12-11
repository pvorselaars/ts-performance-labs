# L01-04 - Price sort

*Sorted By Price*

## Symptom
A catalogue page lists 20,000 products cheapest first, by what the customer will actually pay (discounted price plus shipping).
Sorting takes over a tenth of a second. Loading the products and reading them back out of the sorted list is quick, and no
single product's cost is expensive to work out. Last quarter's catalogue had a tenth as many products and nobody noticed.

## Goal
Keep the exact same order (cheapest landed cost first, ties by name, then by id) and pass:

| Budget | Value |
|---|---|
| Median time | 30 ref-ms |
| Median allocated | 8 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L01-04
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L01-04 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L01-04-price-sort`, only after you pass.
