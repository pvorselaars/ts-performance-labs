# L01 Boss: invoice run

*Month End*

## Symptom
The month-end invoice run produces 20,000 bills for 16,000 customers. Two years ago, with a tenth of the data, it took a few
milliseconds and nobody thought about it. Now it takes about a third of a second, allocates nearly twice what the data itself
needs, and the finance team starts it first thing every morning because it is "slow". Nobody can point at a function that
looks wrong: the code reads like a straightforward description of the job.

The ledger rules (rounding each line the way the old system did, smallest invoices first, VAT per customer) must stay exactly as they are.
**More than one thing is wrong.**

## Goal
Keep the exact same bills in the same order (same checksum), keep the caller's invoices unmodified, and pass:

| Budget | Value |
|---|---|
| Median time | 125 ref-ms |
| Median allocated | 60 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- **There are no per-defect hints.** `HINTS.md` has only general advice.
- Run it with
```
npm run lab -- run L01-boss
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L01-boss --cpu-prof
```
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)). When you pass, write the post-mortem ([template](../../../../templates/POSTMORTEM.md)) **before** you open the solution.
- Solution: `../../solutions/L01-boss-invoice-run`, only after you pass and have written the post-mortem.
