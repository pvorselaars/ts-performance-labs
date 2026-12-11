# L03 Boss: session gateway

*It Is Always Higher In The Morning*

## Symptom
The session gateway opens a session for each incoming request (1,500 in a batch), uses it, and closes it at the end of
the batch. After a batch the requests and sessions are not needed any more, and the support menu keeps only a short label per
session. Time and allocation per batch are steady and unremarkable. But the memory still in use *after a full garbage
collection* is about 38 MB higher after every batch, and the gateway is restarted every night to keep it up. The team has
already tried two fixes, "switch the cache to something weak" and "make sure sessions are closed", and the number barely moved after either.

**More than one thing is wrong**, and they are holding on to each other.

## Goal
Keep the same behaviour (same checksum, the support labels, the session API) and pass:

| Budget | Value |
|---|---|
| Median time | 100 ref-ms |
| Median allocated | 120 MB |
| Median still reachable after a full GC | 3 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- **There are no per-defect hints.** `HINTS.md` has only general advice.
- Run it with
```
npm run lab -- run L03-boss
```
- Diagnose with heap snapshots (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)): `v8.writeHeapSnapshot()` from a scratch script after two or three `workload()` calls, opened in Chrome DevTools > Memory.
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)). When you pass, write the post-mortem ([template](../../../../templates/POSTMORTEM.md)) **before** you open the solution.
- Solution: `../../solutions/L03-boss-session-gateway`, only after you pass and have written the post-mortem.
