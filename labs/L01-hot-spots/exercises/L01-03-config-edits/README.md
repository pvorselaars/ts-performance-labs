# L01-03 - Config edits

*Edit Session*

## Symptom
A settings editor applies a batch of 300 edits to a configuration of 400 sections. Every edit must leave the previous
configuration untouched (the editor keeps it for undo) and must report whether it actually changed anything. The batch takes
over a tenth of a second, and a few hundred MB pass through the allocator, to change a few numbers. Each individual edit
touches exactly one value.

## Goal
Keep the exact same behaviour (the input is never modified, and `changed` is `true` only when a value differs) and pass:

| Budget | Value |
|---|---|
| Median time | 1 ref-ms |
| Median allocated | 3 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L01-03
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L01-03 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L01-03-config-edits`, only after you pass.
