# L02 Boss: pricing engine

*Quote Season*

## Symptom
The pricing engine values 100,000 order lines from six order feeds: the revenue per SKU, plus "what would the whole order book
be worth on each of four customer tiers?" for the sales team. A run takes about 0.4 seconds, allocates well over a gigabyte
(about thirty times the size of the data it works on), and the garbage collector is busy for a visible part of it. The engine
is a few dozen lines, and each function is short and reads clearly. After the last release the run got slower, but the release
only added two optional fields to the order feeds.

**More than one thing is wrong**, and they hide behind each other.

## Goal
Keep the exact same numbers (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 150 ref-ms |
| Median allocated | 100 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- **There are no per-defect hints.** `HINTS.md` has only general advice.
- Run it with
```
npm run lab -- run L02-boss
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)). Use more than one mode.
```
npm run lab -- profile L02-boss --cpu-prof
npm run lab -- profile L02-boss --heap-prof
```
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)). When you pass, write the post-mortem ([template](../../../../templates/POSTMORTEM.md)) **before** you open the solution.
- Solution: `../../solutions/L02-boss-pricing-engine`, only after you pass and have written the post-mortem.
