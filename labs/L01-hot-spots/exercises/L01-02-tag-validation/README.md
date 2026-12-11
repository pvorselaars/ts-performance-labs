# L01-02 - Tag validation

*Tag Check*

## Symptom
A bulk tag upload validates 3,000 tags. Almost all of them are short and clean, yet the whole batch takes more than half a second.
The batch is not slow *per tag*: if you time the tags one at a time, nearly every one is instant, and a small handful are the
reason the total is so high. The validator has not changed in a year, and last week's upload (without the pasted-in tags) was quick.

## Goal
Keep the exact same verdict for every tag (lowercase letters and digits, groups separated by single hyphens, a trailing hyphen tolerated) and pass:

| Budget | Value |
|---|---|
| Median time | 3 ref-ms |
| Median allocated | 2 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L01-02
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L01-02 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L01-02-tag-validation`, only after you pass.
