# L02-03 - Record validation

*Validate Everything*

## Symptom
An import checks 300,000 records against five simple rules, three times over (once per pipeline stage). The rules themselves are
trivial comparisons, and the result is a small number. The run allocates close to half a gigabyte, the garbage collector
shows up in the profile, and there is no single hot line, just a lot of small things.

## Goal
Keep the same result (how many rules each record fails) and pass:

| Budget | Value |
|---|---|
| Median time | 150 ref-ms |
| Median allocated | 150 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L02-03
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L02-03 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L02-03-record-validation`, only after you pass.
