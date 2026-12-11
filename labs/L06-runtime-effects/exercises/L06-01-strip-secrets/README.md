# L06-01 - Strip secrets

*Cleaning Up*

## Symptom
A service loads 200,000 accounts, removes the fields that must never leave the service (the password and some internal notes),
and then runs a ranking pass over the public accounts 20 times. The removal is two lines and looks harmless. But the
ranking loop is about ten times slower than the same loop over equivalent objects built another way, and the loop itself is
three property reads and some arithmetic. Allocation is also about twice what the data needs.

## Goal
Keep the same ranking totals (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 70 ref-ms |
| Median allocated | 90 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L06-01
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L06-01 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L06-01-strip-secrets`, only after you pass.
