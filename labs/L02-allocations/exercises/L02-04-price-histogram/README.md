# L02-04 - Price histogram

*Price Bins*

## Symptom
A report counts 100,000 sales into price buckets of ten cents each (so up to 50,000 buckets) and does this ten times, once per
region. The code that fills the counts is a few lines long and does one array write per sale, yet the ten passes take about 30 ms
in total, many times what the same number of writes into a pre-made array would cost. Memory use is also higher than the
final array of 50,000 numbers needs.

## Goal
Keep the same counts (bucket 0 first, every bucket present) and pass:

| Budget | Value |
|---|---|
| Median time | 12 ref-ms |
| Median allocated | 12 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L02-04
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L02-04 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L02-04-price-histogram`, only after you pass.
