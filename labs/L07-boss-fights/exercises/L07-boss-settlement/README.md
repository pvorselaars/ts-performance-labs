# L07 Boss: settlement

*The Nightly Job*

## Symptom
The nightly settlement job takes a little under a second for a night's feed of 12,000 transactions, up from a few dozen
milliseconds when the business was smaller. It allocates close to two gigabytes to produce a few hundred totals, the garbage
collector is busy for much of the run, and the process's memory after each night is higher than after the last one. Support
says the audit lookups work fine. Finance says the totals are right and must stay exactly as they are.

Nobody can say which of these three observations (slow, allocation-heavy, growing) is the "real" problem. **More than one thing is wrong.**

## Goal
Keep the exact same result (same checksum: the same unique transactions, the same duplicate count, and the same totals in the same order), keep the audit trail working, and pass:

| Budget | Value |
|---|---|
| Median time | 35 ref-ms |
| Median allocated | 100 MB |
| Median still reachable after a full GC | 3 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- **There are no per-defect hints.** `HINTS.md` has only general advice.
- Run it with
```
npm run lab -- run L07-boss-settlement
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)). Use more than one mode.
```
npm run lab -- profile L07-boss-settlement --cpu-prof
npm run lab -- profile L07-boss-settlement --heap-prof
```
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)) as you go. When you pass, write the post-mortem ([template](../../../../templates/POSTMORTEM.md)) **before** you open the solution.
- Solution: `../../solutions/L07-boss-settlement`, only after you pass and have written the post-mortem.
