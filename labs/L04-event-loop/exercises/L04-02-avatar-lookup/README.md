# L04-02 - Avatar lookup

*Avatars*

## Symptom
A page shows 120 avatars. Each one comes from an internal avatar service that answers in about 5 ms, so the page should be ready
in a moment, but it takes over half a second. Server CPU is close to zero while it waits, and a CPU profile of the process
is almost empty. A colleague already tried "just fire them all at once" and the avatar service answered with errors.

## Goal
Keep the same avatars in the same order (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 250 ms (plain ms: the run is mostly waiting, so it is not scaled to your machine) |
| Median allocated | 10 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there). The service (`fetchAvatar`) is not yours to change.
- Run it with
```
npm run lab -- run L04-02
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L04-02 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L04-02-avatar-lookup`, only after you pass.
