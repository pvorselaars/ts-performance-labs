# L07 Boss: gateway

*Monday Morning Summary*

## Symptom
Every Monday the notification gateway builds a personalised summary mail for each user and hands it to the mailer. For 120 users
it takes over half a second. During that time other endpoints on the same process answer late: health checks that normally return
in a millisecond are delayed by tens of milliseconds, and the process allocates tens of megabytes to build messages that are
mostly identical to one shared template. The preference service the gateway calls was added recently; its owner says
"it handles ten at a time, please don't hammer it".

**More than one thing is wrong**, and the three budgets below do not all point at the same place.

## Goal
Keep the exact same messages (same checksum), keep calling the preference service within its limit, and pass:

| Budget | Value |
|---|---|
| Median time | 150 ref-ms |
| Median allocated | 10 MB |
| Longest event-loop stall | 8 ref-ms |

## Note
- Edit `workload.ts`, but not `fetchPref` (the stand-in preference service). Don't edit `spec.ts`.
- **There are no per-defect hints.** `HINTS.md` has only general advice.
- Run it with
```
npm run lab -- run L07-boss-gateway
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)). Use more than one mode.
```
npm run lab -- profile L07-boss-gateway --cpu-prof
```
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)) as you go. When you pass, write the post-mortem ([template](../../../../templates/POSTMORTEM.md)) **before** you open the solution.
- Solution: `../../solutions/L07-boss-gateway`, only after you pass and have written the post-mortem.
