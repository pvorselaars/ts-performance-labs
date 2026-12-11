# L06 Boss: telemetry ingest

*A Thousand Cuts*

## Symptom
The telemetry intake scrubs personal data from 80,000 events, formats a line per event, and hands them on in arrival order. It takes about a second, allocates over 100 MB for what is a few MB of data, and the first 10,000 events go through quickly while the later ones go through at a crawl. The code has no loops inside loops and no obviously heavy call; each of the three steps is a few lines. Every optimisation the team has tried (a faster hash, fewer log calls) changed the time by a few percent.

**More than one thing is wrong**, and they interact: the time you save by fixing one is not the time it costs.

## Goal
Keep the exact same result (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 40 ref-ms |
| Median allocated | 60 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- **There are no per-defect hints.** `HINTS.md` has only general advice.
- Run it with
```
npm run lab -- run L06-boss
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)). Use more than one mode.
```
npm run lab -- profile L06-boss --cpu-prof
npm run lab -- profile L06-boss --heap-prof
```
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)). When you pass, write the post-mortem ([template](../../../../templates/POSTMORTEM.md)) **before** you open the solution.
- Solution: `../../solutions/L06-boss-telemetry-ingest`, only after you pass and have written the post-mortem.
