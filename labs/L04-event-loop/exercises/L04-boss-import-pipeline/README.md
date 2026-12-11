# L04 Boss: import pipeline

*Friday Import*

## Symptom
The nightly import takes about 0.7 seconds for 120,000 rows. Most of that time the process is idle, and a CPU profile
is 88% `(idle)`, yet the same process also answers health checks for the load balancer, and those time out in the middle of every import. 
The pipeline is written entirely with `async` and `await`, and the team's reaction when the health checks failed was
"it's all asynchronous, so it can't be blocking anything". The account service the pipeline calls says it handles eight
requests at a time.

**More than one thing is wrong**, and the two budgets below do not point at the same place.

## Goal
Keep the exact same results (same checksum), keep calling the account service within its limit, and pass:

| Budget | Value |
|---|---|
| Median time | 400 ref-ms |
| Median allocated | 150 MB |
| Longest event-loop stall | 12 ref-ms |

## Note
- Edit `workload.ts`, but not `fetchAccount` (the stand-in account service). Don't edit `spec.ts`.
- **There are no per-defect hints.** `HINTS.md` has only general advice.
- Run it with
```
npm run lab -- run L04-boss
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)). Use more than one mode, and the harness's *loop stall* row.
```
npm run lab -- profile L04-boss --cpu-prof
```
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)). When you pass, write the post-mortem ([template](../../../../templates/POSTMORTEM.md)) **before** you open the solution.
- Solution: `../../solutions/L04-boss-import-pipeline`, only after you pass and have written the post-mortem.
