# L03-01 - Request memo

*Memory Lane*

## Symptom
A service handles traffic in batches of 20,000 requests. After each batch the requests are done with: nothing reads them again.
Time and allocation per batch are steady and unremarkable. But the process's memory *after* each batch (once the garbage
collector has run) is higher than after the last one, by about the same amount every time. A long-running instance
eventually runs out of memory. Restarting the process fixes it for a few hours.

## Goal
Keep the same results (the work done per request, and the shared summary for the logger and the handler) and pass:

| Budget | Value |
|---|---|
| Median time | 40 ref-ms |
| Median allocated | 100 MB |
| Median still reachable after a full GC | 3 MB |

The last row is the new one: the harness runs a full garbage collection after each measured run and reports what is still alive.

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L03-01
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L03-01 --heap-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L03-01-request-memo`, only after you pass.
