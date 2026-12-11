# L04-01 - Report upload

*Upload Day*

## Symptom
A service accepts report uploads of about 14 MB (150,000 rows, one JSON object per line) and also answers health checks, small API calls and WebSocket pings from the same process. Uploads complete in about 50 ms and nobody complains about their speed. But while an upload is being parsed, every other request in the process stalls: health checks time out, and the load balancer has started taking instances out of rotation under upload traffic. CPU use on the box is low on average.

The harness measures this with a new row: **loop stall**, the longest time the event loop went without getting a turn while the workload ran.

## Goal
Keep the same parsed rows (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 150 ref-ms |
| Median allocated | 150 MB |
| Longest event-loop stall | 12 ref-ms |

Only the last budget is currently failing. The upload is *not* meant to get faster; the rest of the process is meant to stop waiting for it.

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L04-01
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L04-01 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L04-01-report-upload`, only after you pass.
